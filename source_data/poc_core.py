#!/usr/bin/env python3
"""
COMBINED CORE POC for Sapori del Belice International rebuild.
Validates the 4 riskiest pieces in isolation BEFORE building the full app:
  POC-A: Import the 632-product Shopify CSV into MongoDB (data integrity)
  POC-B: On-demand LLM translation (IT -> EN/FR/DE/ES) with Mongo caching
  POC-C: Currency engine (EUR base + USD/GBP/CHF conversion)
  POC-D: Checkout quote (VAT + shipping) + mocked Mondial Relay points + Stripe test session
Run:  python poc_core.py
"""
import os
import re
import csv
import sys
import html
import asyncio
import hashlib
from pathlib import Path
from datetime import datetime, timezone

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

ROOT = Path(__file__).parent
BACKEND_ENV = ROOT.parent / "backend" / ".env"
load_dotenv(BACKEND_ENV)

CSV_PATH = ROOT / "sapori_shopify_import.csv"
MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ.get("DB_NAME", "test_database")
EMERGENT_LLM_KEY = os.environ["EMERGENT_LLM_KEY"]
STRIPE_API_KEY = os.environ["STRIPE_API_KEY"]

csv.field_size_limit(10_000_000)

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

PASS = "\033[92mPASS\033[0m"
FAIL = "\033[91mFAIL\033[0m"

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def slugify(s: str) -> str:
    s = s.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")

def strip_html(raw: str) -> str:
    if not raw:
        return ""
    text = re.sub(r"<[^>]+>", " ", raw)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()

# ---------------------------------------------------------------------------
# POC-A: Catalog import
# ---------------------------------------------------------------------------
async def poc_a_import():
    print("\n=== POC-A: Catalog import (CSV -> Mongo) ===")
    rows = []
    with open(CSV_PATH, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            rows.append(r)

    products = []
    seen = set()
    for r in rows:
        handle = r["Handle"].strip()
        title = r["Title"].strip()
        if not handle or not title or handle in seen:
            continue
        seen.add(handle)
        try:
            price = round(float(r["Variant Price"].strip() or 0), 2)
        except ValueError:
            price = 0.0
        try:
            qty = int(r["Variant Inventory Qty"].strip() or 0)
        except ValueError:
            qty = 0
        body_html = r["Body (HTML)"]
        products.append({
            "slug": handle,
            "name": title,                       # stays Italian
            "category": r["Type"].strip(),
            "tags": [t.strip() for t in r["Tags"].split(",") if t.strip()],
            "price_eur": price,
            "compare_at_eur": float(r["Variant Compare At Price"]) if r["Variant Compare At Price"].strip() else None,
            "stock": qty,
            "sku": r["Variant SKU"].strip(),
            "image": r["Image Src"].strip(),
            "description_html_it": body_html,
            "description_text_it": strip_html(body_html),
            "seo_title": r["SEO Title"].strip(),
            "seo_description": r["SEO Description"].strip(),
        })

    await db.poc_products.delete_many({})
    if products:
        await db.poc_products.insert_many(products)
    count = await db.poc_products.count_documents({})
    cats = await db.poc_products.distinct("category")
    with_img = await db.poc_products.count_documents({"image": {"$ne": ""}})

    print(f"  parsed products: {len(products)}")
    print(f"  inserted in Mongo: {count}")
    print(f"  distinct categories: {len(cats)} -> {cats}")
    print(f"  products with image: {with_img}")
    ok = count >= 600 and len(cats) >= 7 and with_img >= 600
    print(f"  POC-A: {PASS if ok else FAIL}")
    return ok

# ---------------------------------------------------------------------------
# POC-B: LLM translation with caching
# ---------------------------------------------------------------------------
LANG_NAMES = {"en": "English", "fr": "French", "de": "German", "es": "Spanish"}

async def translate_text(text: str, target_lang: str, product_name: str = "") -> str:
    """Translate Italian product description to target language, cached in Mongo."""
    from emergentintegrations.llm.chat import LlmChat, UserMessage

    cache_key = hashlib.sha256(f"{target_lang}:{text}".encode()).hexdigest()
    cached = await db.poc_translations.find_one({"_id": cache_key})
    if cached:
        return cached["translation"], True

    lang = LANG_NAMES[target_lang]
    system = (
        "You are a professional culinary e-commerce translator for a Sicilian gourmet food shop. "
        f"Translate the product description from Italian to {lang}. "
        "Keep Italian product/brand names, place names (e.g. Sicilia, Modica) and protected "
        "denominations (DOP, IGP, DOC) untranslated. Preserve tone, be natural and appetizing. "
        "Return ONLY the translated text, no preamble."
    )
    chat = LlmChat(api_key=EMERGENT_LLM_KEY, session_id=f"trans-{cache_key[:12]}",
                   system_message=system).with_model("openai", "gpt-4o-mini")
    resp = await chat.send_message(UserMessage(text=text[:4000]))
    translation = resp.strip()
    await db.poc_translations.insert_one({
        "_id": cache_key, "lang": target_lang, "source": text[:200],
        "translation": translation, "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return translation, False

async def poc_b_translation():
    print("\n=== POC-B: LLM translation + caching ===")
    sample = await db.poc_products.find_one({"description_text_it": {"$ne": ""}})
    if not sample:
        print(f"  no sample product. POC-B: {FAIL}")
        return False
    src = sample["description_text_it"][:600]
    print(f"  product: {sample['name']}")
    print(f"  IT source: {src[:160]}...")
    ok = True
    for lang in ["en", "fr", "de", "es"]:
        try:
            t1, cached1 = await translate_text(src, lang, sample["name"])
            t2, cached2 = await translate_text(src, lang, sample["name"])  # should hit cache
            print(f"  [{lang}] {t1[:120]}...  (1st cached={cached1}, 2nd cached={cached2})")
            if not t1 or cached1 is True or cached2 is not True:
                ok = False
        except Exception as e:
            print(f"  [{lang}] ERROR: {e}")
            ok = False
    print(f"  POC-B: {PASS if ok else FAIL}")
    return ok

# ---------------------------------------------------------------------------
# POC-C: Currency engine
# ---------------------------------------------------------------------------
FX_RATES = {"EUR": 1.0, "USD": 1.08, "GBP": 0.85, "CHF": 0.96}
CURRENCY_FMT = {
    "EUR": ("€", "{symbol}{value}"),
    "USD": ("$", "{symbol}{value}"),
    "GBP": ("£", "{symbol}{value}"),
    "CHF": ("CHF ", "{symbol}{value}"),
}

def convert_price(amount_eur: float, currency: str) -> float:
    rate = FX_RATES.get(currency, 1.0)
    return round(amount_eur * rate, 2)

def format_price(amount_eur: float, currency: str) -> str:
    val = convert_price(amount_eur, currency)
    symbol, fmt = CURRENCY_FMT.get(currency, ("€", "{symbol}{value}"))
    return fmt.format(symbol=symbol, value=f"{val:,.2f}")

async def poc_c_currency():
    print("\n=== POC-C: Currency engine ===")
    base = 19.90
    ok = True
    for cur in ["EUR", "USD", "GBP", "CHF"]:
        formatted = format_price(base, cur)
        conv = convert_price(base, cur)
        print(f"  {base} EUR -> {cur}: {conv}  display='{formatted}'")
        if conv <= 0:
            ok = False
    # deterministic rounding check
    if convert_price(19.90, "USD") != round(19.90 * 1.08, 2):
        ok = False
    print(f"  POC-C: {PASS if ok else FAIL}")
    return ok

# ---------------------------------------------------------------------------
# POC-D: Checkout quote + Mondial Relay + Stripe test session
# ---------------------------------------------------------------------------
# EU VAT (food reduced rates simplified for POC; refined in app)
VAT_RATES = {  # destination-based standard rates used for POC demonstration
    "IT": 0.22, "FR": 0.20, "DE": 0.19, "ES": 0.21, "BE": 0.21, "LU": 0.17,
    "GB": 0.20, "CH": 0.077, "US": 0.0,
}
MONDIAL_RELAY_COUNTRIES = {"FR", "BE", "LU", "ES"}

def mock_relay_points(country: str, zip_code: str):
    """Mocked Mondial Relay points (real API wired later). Realistic schema."""
    if country not in MONDIAL_RELAY_COUNTRIES:
        return []
    base = [
        ("FR-101010", "Tabac de la Gare", "12 Rue de la Gare", "Paris", "75010"),
        ("FR-202020", "Presse du Centre", "5 Avenue des Champs", "Paris", "75008"),
        ("FR-303030", "Superette Belmondo", "88 Bd Voltaire", "Paris", "75011"),
    ]
    return [{
        "id": pid, "name": name, "address": addr, "city": city,
        "zip": zip_code or zc, "country": country,
        "hours": "Mon-Sat 8:00-19:00", "distance_m": 250 + i * 180,
    } for i, (pid, name, addr, city, zc) in enumerate(base)]

def shipping_quote(country: str, weight_g: int, subtotal_eur: float, carrier: str):
    """Zone/weight based shipping with free-shipping thresholds."""
    zones = {
        "IT": {"free": 59, "base": 4.90}, "FR": {"free": 79, "base": 6.90},
        "BE": {"free": 79, "base": 6.90}, "LU": {"free": 79, "base": 6.90},
        "ES": {"free": 89, "base": 8.90}, "DE": {"free": 89, "base": 8.90},
        "GB": {"free": 120, "base": 14.90}, "CH": {"free": 120, "base": 16.90},
        "US": {"free": 200, "base": 29.90},
    }
    z = zones.get(country, {"free": 200, "base": 24.90})
    if subtotal_eur >= z["free"]:
        return 0.0
    fee = z["base"]
    if weight_g > 5000:
        fee += 5.0
    if carrier == "mondial_relay" and country in MONDIAL_RELAY_COUNTRIES:
        fee = max(0.0, fee - 1.5)  # relay cheaper
    return round(fee, 2)

def checkout_quote(items, country, carrier, vat_number=None):
    subtotal = round(sum(i["price_eur"] * i["qty"] for i in items), 2)
    weight = sum(i.get("weight_g", 500) * i["qty"] for i in items)
    shipping = shipping_quote(country, weight, subtotal, carrier)
    # B2B reverse charge: valid intra-EU VAT number + not domestic IT
    eu = {"IT","FR","DE","ES","BE","LU"}
    reverse_charge = bool(vat_number) and country in eu and country != "IT"
    vat_rate = 0.0 if reverse_charge else VAT_RATES.get(country, 0.0)
    taxable = subtotal + shipping
    vat = round(taxable * vat_rate, 2)
    total = round(taxable + vat, 2)
    return {
        "subtotal": subtotal, "shipping": shipping, "vat_rate": vat_rate,
        "vat": vat, "reverse_charge": reverse_charge, "total": total, "weight_g": weight,
    }

async def poc_d_checkout():
    print("\n=== POC-D: Checkout quote + Mondial Relay + Stripe test ===")
    ok = True
    prods = await db.poc_products.find().limit(3).to_list(3)
    items = [{"price_eur": p["price_eur"], "qty": 2, "weight_g": 750, "name": p["name"]} for p in prods]

    # B2C France via Mondial Relay
    q_fr = checkout_quote(items, "FR", "mondial_relay")
    print(f"  [FR B2C] {q_fr}")
    # B2B France with VAT number (reverse charge)
    q_b2b = checkout_quote(items, "FR", "mondial_relay", vat_number="FR12345678901")
    print(f"  [FR B2B] reverse_charge={q_b2b['reverse_charge']} vat={q_b2b['vat']}")
    # US (no VAT, standard carrier)
    q_us = checkout_quote(items, "US", "ups")
    print(f"  [US] {q_us}")
    if not (q_fr["total"] > 0 and q_b2b["reverse_charge"] and q_b2b["vat"] == 0.0 and q_us["vat_rate"] == 0.0):
        ok = False

    # Mondial Relay points
    points = mock_relay_points("FR", "75010")
    print(f"  Mondial Relay points (FR): {len(points)} -> e.g. {points[0]['name']} @ {points[0]['address']}")
    if len(points) < 3:
        ok = False

    # Stripe test session
    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY,
                                         webhook_url="https://example.com/api/webhook/stripe")
        req = CheckoutSessionRequest(
            amount=float(q_fr["total"]), currency="eur",
            success_url="https://example.com/checkout/success?session_id={CHECKOUT_SESSION_ID}",
            cancel_url="https://example.com/cart",
            metadata={"poc": "true", "country": "FR"},
        )
        session = await stripe_checkout.create_checkout_session(req)
        print(f"  Stripe session id: {session.session_id}")
        print(f"  Stripe checkout url: {session.url[:80]}...")
        if not session.url.startswith("http") or not session.session_id:
            ok = False
    except Exception as e:
        print(f"  Stripe ERROR: {e}")
        ok = False

    print(f"  POC-D: {PASS if ok else FAIL}")
    return ok

# ---------------------------------------------------------------------------
async def main():
    results = {}
    results["POC-A"] = await poc_a_import()
    results["POC-B"] = await poc_b_translation()
    results["POC-C"] = await poc_c_currency()
    results["POC-D"] = await poc_d_checkout()
    print("\n========== SUMMARY ==========")
    for k, v in results.items():
        print(f"  {k}: {PASS if v else FAIL}")
    all_ok = all(results.values())
    print(f"\n  OVERALL: {PASS if all_ok else FAIL}")
    client.close()
    sys.exit(0 if all_ok else 1)

if __name__ == "__main__":
    asyncio.run(main())
