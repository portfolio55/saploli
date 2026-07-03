"""Catalog routes: config, categories, products (faceted), product detail, reviews, search."""
from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional, List
from datetime import datetime, timezone

from database import products, categories, fx_rates, reviews
from config_data import (LANGUAGES, CURRENCIES, CATEGORIES, COUNTRIES, DEFAULT_LANG,
                         DEFAULT_CURRENCY, MONDIAL_RELAY_COUNTRIES, EU_COUNTRIES,
                         ALCOHOL_RESTRICTED_COUNTRIES, LANG_TO_CURRENCY, DEFAULT_FX_RATES)
from translation_service import translate_description
from auth_utils import get_current_customer
from models import ReviewRequest

router = APIRouter(prefix="/api")

PROJ = {"_id": 0, "description_html_it": 0}


async def _get_fx():
    doc = await fx_rates.find_one({"_id": "current"})
    return doc["rates"] if doc else DEFAULT_FX_RATES


@router.get("/config")
async def get_config():
    rates = await _get_fx()
    db_cats = await categories.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    if db_cats:
        cat_list = [{"slug": c["slug"], "names": c.get("names", {}),
                     "icon": c.get("icon", "Package"),
                     "subcategories": c.get("subcategories", [])} for c in db_cats]
    else:
        cat_list = []
        for c in CATEGORIES:
            cat_list.append({"slug": c["slug"], "names": c["names"], "icon": c["icon"],
                              "subcategories": c["subcategories"]})
    countries = [{"code": k, "name": v["name"], "zone": v["zone"], "vat": v["vat"],
                  "free": v["free"], "currency": v["currency"],
                  "mondial_relay": k in MONDIAL_RELAY_COUNTRIES,
                  "eu": k in EU_COUNTRIES,
                  "alcohol_restricted": k in ALCOHOL_RESTRICTED_COUNTRIES}
                 for k, v in COUNTRIES.items()]
    try:
        from settings_service import get_settings, public_view
        site = public_view(await get_settings())
    except Exception:
        site = {}
    return {
        "languages": LANGUAGES,
        "currencies": CURRENCIES,
        "default_lang": DEFAULT_LANG,
        "default_currency": DEFAULT_CURRENCY,
        "fx_rates": rates,
        "categories": cat_list,
        "countries": countries,
        "lang_to_currency": LANG_TO_CURRENCY,
        "mondial_relay_countries": sorted(MONDIAL_RELAY_COUNTRIES),
        "site": site,
    }


@router.get("/categories")
async def list_categories():
    cats = await categories.find({}, {"_id": 0}).sort("order", 1).to_list(50)
    # add product counts
    for c in cats:
        c["count"] = await products.count_documents({"category_slug": c["slug"]})
    return cats


def _build_query(category, q, subcategory, min_price, max_price, certs, dietary, region, in_stock):
    query = {}
    if category:
        query["category_slug"] = category
    if subcategory:
        query["subcategory"] = subcategory
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"description_text_it": {"$regex": q, "$options": "i"}},
        ]
    price = {}
    if min_price is not None:
        price["$gte"] = min_price
    if max_price is not None:
        price["$lte"] = max_price
    if price:
        query["price_eur"] = price
    if certs:
        query["certifications"] = {"$all": certs}
    if dietary:
        query["dietary"] = {"$all": dietary}
    if region:
        query["region"] = region
    if in_stock:
        query["stock"] = {"$gt": 0}
    return query


@router.get("/products")
async def list_products(
    category: Optional[str] = None,
    q: Optional[str] = None,
    subcategory: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    certs: Optional[str] = None,
    dietary: Optional[str] = None,
    region: Optional[str] = None,
    in_stock: bool = False,
    sort: str = "relevance",
    page: int = 1,
    page_size: int = 24,
):
    certs_l = [c for c in (certs.split(",") if certs else []) if c]
    diet_l = [d for d in (dietary.split(",") if dietary else []) if d]
    query = _build_query(category, q, subcategory, min_price, max_price, certs_l, diet_l, region, in_stock)

    sort_map = {
        "price_asc": [("price_eur", 1)],
        "price_desc": [("price_eur", -1)],
        "name_asc": [("name", 1)],
        "newest": [("created_at", -1)],
        "relevance": [("featured", -1), ("rating_count", -1), ("name", 1)],
    }
    sort_spec = sort_map.get(sort, sort_map["relevance"])

    total = await products.count_documents(query)
    page = max(1, page)
    cursor = products.find(query, PROJ).sort(sort_spec).skip((page - 1) * page_size).limit(page_size)
    items = await cursor.to_list(page_size)

    # Facets computed over the base scope (category + search + price), ignoring cert/dietary selection
    base_query = _build_query(category, q, subcategory, None, None, [], [], None, in_stock)
    facets = await _compute_facets(base_query)
    return {"items": items, "total": total, "page": page, "page_size": page_size,
            "pages": (total + page_size - 1) // page_size, "facets": facets}


async def _compute_facets(base_query):
    pipeline = [
        {"$match": base_query},
        {"$facet": {
            "certifications": [{"$unwind": "$certifications"},
                               {"$group": {"_id": "$certifications", "count": {"$sum": 1}}}],
            "dietary": [{"$unwind": "$dietary"},
                        {"$group": {"_id": "$dietary", "count": {"$sum": 1}}}],
            "region": [{"$group": {"_id": "$region", "count": {"$sum": 1}}}],
            "subcategory": [{"$group": {"_id": "$subcategory", "count": {"$sum": 1}}}],
            "price": [{"$group": {"_id": None, "min": {"$min": "$price_eur"},
                                  "max": {"$max": "$price_eur"}}}],
        }},
    ]
    res = await products.aggregate(pipeline).to_list(1)
    if not res:
        return {"certifications": [], "dietary": [], "region": [], "subcategory": [],
                "price": {"min": 0, "max": 0}}
    r = res[0]
    price = r["price"][0] if r["price"] else {"min": 0, "max": 0}
    return {
        "certifications": [{"value": x["_id"], "count": x["count"]} for x in r["certifications"]],
        "dietary": [{"value": x["_id"], "count": x["count"]} for x in r["dietary"]],
        "region": sorted([{"value": x["_id"], "count": x["count"]} for x in r["region"] if x["_id"]],
                          key=lambda z: -z["count"]),
        "subcategory": sorted([{"value": x["_id"], "count": x["count"]} for x in r["subcategory"] if x["_id"]],
                              key=lambda z: -z["count"]),
        "price": {"min": price.get("min", 0), "max": price.get("max", 0)},
    }


@router.get("/products/featured")
async def featured_products():
    items = await products.find({"featured": True}, PROJ).limit(16).to_list(16)
    return items


@router.get("/products/{slug}")
async def product_detail(slug: str, lang: str = DEFAULT_LANG):
    p = await products.find_one({"slug": slug}, {"_id": 0})
    if not p:
        raise HTTPException(404, "Product not found")
    # translate description on-demand (cached)
    description = await translate_description(p["description_text_it"], lang)
    p["description"] = description
    p["description_html"] = p.pop("description_html_it", "")
    # related (same category)
    related = await products.find(
        {"category_slug": p["category_slug"], "slug": {"$ne": slug}}, PROJ
    ).limit(8).to_list(8)
    p["related"] = related
    return p


@router.get("/products/{slug}/reviews")
async def product_reviews(slug: str):
    revs = await reviews.find({"product_slug": slug}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return revs


@router.post("/products/{slug}/reviews")
async def add_review(slug: str, body: ReviewRequest, customer=Depends(get_current_customer)):
    p = await products.find_one({"slug": slug}, {"_id": 0, "slug": 1})
    if not p:
        raise HTTPException(404, "Product not found")
    rating = max(1, min(5, body.rating))
    doc = {
        "product_slug": slug,
        "customer_id": customer["id"],
        "author_name": body.author_name or customer["email"].split("@")[0],
        "rating": rating,
        "title": body.title or "",
        "body": body.body or "",
        "verified": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await reviews.insert_one(doc)
    # recompute aggregate
    agg = await reviews.aggregate([
        {"$match": {"product_slug": slug}},
        {"$group": {"_id": None, "avg": {"$avg": "$rating"}, "count": {"$sum": 1}}},
    ]).to_list(1)
    if agg:
        await products.update_one({"slug": slug}, {"$set": {
            "rating_avg": round(agg[0]["avg"], 2), "rating_count": agg[0]["count"]}})
    doc.pop("_id", None)
    return {"ok": True, "review": doc}
