"""Seed the catalog from the Shopify CSV into MongoDB on startup (idempotent).
Also seeds categories, FX rates and a test customer.
"""
import csv
import re
import html
import uuid
import logging
from pathlib import Path
from datetime import datetime, timezone

from database import products, categories, fx_rates, customers, promo_codes
from config_data import CATEGORIES, TYPE_TO_SLUG, DEFAULT_FX_RATES
from commerce import estimate_weight_g, infer_attributes, infer_subcategory
from auth_utils import hash_password

logger = logging.getLogger("seed")
csv.field_size_limit(10_000_000)

CSV_PATH = Path(__file__).parent / "data" / "catalog.csv"


def _strip_html(raw: str) -> str:
    if not raw:
        return ""
    text = re.sub(r"<[^>]+>", " ", raw)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def _parse_products():
    rows = []
    with open(CSV_PATH, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            rows.append(r)
    out = []
    seen = set()
    featured_per_cat = {}
    for r in rows:
        handle = r["Handle"].strip()
        title = r["Title"].strip()
        if not handle or not title or handle in seen:
            continue
        seen.add(handle)
        it_type = r["Type"].strip()
        slug_cat = TYPE_TO_SLUG.get(it_type, "gastronomia")
        try:
            price = round(float(r["Variant Price"].strip() or 0), 2)
        except ValueError:
            price = 0.0
        try:
            qty = int(r["Variant Inventory Qty"].strip() or 0)
        except ValueError:
            qty = 0
        compare = None
        if r.get("Variant Compare At Price", "").strip():
            try:
                compare = round(float(r["Variant Compare At Price"]), 2)
            except ValueError:
                compare = None
        body_html = r["Body (HTML)"]
        desc_text = _strip_html(body_html)
        tags = [t.strip() for t in r["Tags"].split(",") if t.strip()]
        attrs = infer_attributes(title, desc_text, tags)
        subcat = infer_subcategory(title, slug_cat)
        weight = estimate_weight_g(title, slug_cat)
        image = r["Image Src"].strip()

        n = featured_per_cat.get(slug_cat, 0)
        featured = n < 3 and bool(image)
        if featured:
            featured_per_cat[slug_cat] = n + 1

        out.append({
            "slug": handle,
            "name": title,
            "category_slug": slug_cat,
            "category_it": it_type,
            "subcategory": subcat,
            "tags": tags,
            "price_eur": price,
            "compare_at_eur": compare,
            "stock": qty,
            "sku": r["Variant SKU"].strip() or handle[:18].upper(),
            "image": image,
            "images": [image] if image else [],
            "description_html_it": body_html,
            "description_text_it": desc_text,
            "seo_title": r["SEO Title"].strip() or title,
            "seo_description": r["SEO Description"].strip() or desc_text[:160],
            "certifications": attrs["certifications"],
            "dietary": attrs["dietary"],
            "region": attrs["region"],
            "is_alcohol": attrs["is_alcohol"],
            "weight_g": weight,
            "rating_avg": 0.0,
            "rating_count": 0,
            "featured": featured,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    return out


async def seed_categories():
    if await categories.count_documents({}) >= len(CATEGORIES):
        return
    await categories.delete_many({})
    docs = []
    for i, c in enumerate(CATEGORIES):
        docs.append({**c, "order": i})
    if docs:
        await categories.insert_many(docs)
    logger.info(f"seeded {len(docs)} categories")


async def seed_fx():
    if await fx_rates.count_documents({}) == 0:
        await fx_rates.insert_one({
            "_id": "current", "base": "EUR", "rates": DEFAULT_FX_RATES,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("seeded fx rates")


async def seed_test_customer():
    existing = await customers.find_one({"email": "test@saporidelbelice.com"})
    if not existing:
        await customers.insert_one({
            "id": "test-customer-0001",
            "email": "test@saporidelbelice.com",
            "password": hash_password("Test1234!"),
            "first_name": "Marco",
            "last_name": "Rossi",
            "role": "customer",
            "addresses": [],
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("seeded test customer")


async def seed_admin():
    """Seed (or upgrade) the administrator account."""
    email = "admin@saporidelbelice.com"
    existing = await customers.find_one({"email": email})
    if not existing:
        await customers.insert_one({
            "id": "admin-0001",
            "email": email,
            "password": hash_password("christ"),
            "first_name": "Admin",
            "last_name": "Sapori del Bel\u00ece",
            "role": "admin",
            "addresses": [],
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("seeded admin account")
    elif existing.get("role") != "admin":
        await customers.update_one({"email": email}, {"$set": {"role": "admin"}})
        logger.info("upgraded existing account to admin")


async def seed_promos():
    """Seed a couple of demonstration promo codes (idempotent)."""
    demos = [
        {"code": "WELCOME10", "type": "percent", "value": 10.0, "min_subtotal_eur": 0.0,
         "active": True, "usage_limit": 0},
        {"code": "FREESHIP", "type": "free_shipping", "value": 0.0, "min_subtotal_eur": 49.0,
         "active": True, "usage_limit": 0},
    ]
    created = 0
    for d in demos:
        if not await promo_codes.find_one({"code": d["code"]}):
            await promo_codes.insert_one({
                **d, "id": str(uuid.uuid4()), "used_count": 0,
                "starts_at": None, "ends_at": None,
                "created_at": datetime.now(timezone.utc).isoformat(),
            })
            created += 1
    if created:
        logger.info(f"seeded {created} demo promo codes")


async def seed_catalog(force: bool = False):
    """Idempotent: only imports products if collection is empty (or force)."""
    await seed_categories()
    await seed_fx()
    await seed_test_customer()
    await seed_admin()
    await seed_promos()
    from settings_service import seed_settings
    await seed_settings()
    count = await products.count_documents({})
    if count > 0 and not force:
        logger.info(f"catalog already seeded ({count} products)")
        return count
    if force:
        await products.delete_many({})
    docs = _parse_products()
    if docs:
        # create index for search
        await products.insert_many(docs)
        try:
            await products.create_index("slug", unique=True)
            await products.create_index("category_slug")
            await products.create_index([("name", "text"), ("description_text_it", "text")])
        except Exception as e:
            logger.warning(f"index creation: {e}")
    logger.info(f"seeded {len(docs)} products")
    return len(docs)
