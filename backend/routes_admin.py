"""Admin back-office routes (/api/admin/*) + public file serving (/api/files/*).

All admin endpoints require an authenticated user with role == "admin".
Configuration (content + integration secrets) is stored in MongoDB so the
platform stays portable across deployments.
"""
import re
import uuid
import asyncio
import logging
import unicodedata
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Query, Request
from fastapi.responses import Response

from database import (products, categories, orders, customers, reviews,
                      newsletter, promo_codes, files as files_col)
from models import (AdminLoginRequest, ChangePasswordIn, AdminProductIn, CategoryIn,
                    PromoCodeIn, OrderUpdateIn)
from auth_utils import (verify_password, hash_password, create_token, get_current_admin)
from rate_limit import admin_login_rate_limit
from settings_service import get_settings, update_settings, public_view
from storage_service import put_object, get_object, APP_NAME

logger = logging.getLogger("admin")

router = APIRouter(prefix="/api/admin")
public_router = APIRouter(prefix="/api")

LIST_PROJ = {"_id": 0, "description_html_it": 0}
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_UPLOAD_BYTES = 8 * 1024 * 1024


def _now():
    return datetime.now(timezone.utc).isoformat()


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text or "").encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return text or f"product-{uuid.uuid4().hex[:6]}"


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------
def _public_admin(c: dict):
    return {"id": c["id"], "email": c["email"], "role": "admin",
            "first_name": c.get("first_name", ""), "last_name": c.get("last_name", "")}


@router.post("/login")
async def admin_login(body: AdminLoginRequest, _rl=Depends(admin_login_rate_limit)):
    c = await customers.find_one({"email": body.email.lower()})
    if not c or not verify_password(body.password, c["password"]):
        raise HTTPException(401, "Invalid email or password")
    if c.get("role") != "admin":
        raise HTTPException(403, "This account is not an administrator")
    token = create_token(c["id"], c["email"], role="admin")
    return {"token": token, "admin": _public_admin(c)}


@router.get("/me")
async def admin_me(admin=Depends(get_current_admin)):
    return admin


@router.post("/change-password")
async def change_password(body: ChangePasswordIn, admin=Depends(get_current_admin)):
    c = await customers.find_one({"id": admin["id"]})
    if not c or not verify_password(body.current_password, c["password"]):
        raise HTTPException(400, "Current password is incorrect")
    if len(body.new_password) < 4:
        raise HTTPException(400, "New password is too short")
    await customers.update_one({"id": admin["id"]},
                               {"$set": {"password": hash_password(body.new_password)}})
    return {"ok": True}


# ---------------------------------------------------------------------------
# Dashboard
# ---------------------------------------------------------------------------
@router.get("/stats")
async def dashboard_stats(admin=Depends(get_current_admin)):
    total_products = await products.count_documents({})
    out_of_stock = await products.count_documents({"stock": {"$lte": 0}})
    low_stock = await products.count_documents({"stock": {"$gt": 0, "$lte": 5}})
    total_orders = await orders.count_documents({})
    paid_orders = await orders.count_documents({"status": "paid"})
    pending_orders = await orders.count_documents({"status": "pending_payment"})

    rev = await orders.aggregate([
        {"$match": {"status": "paid"}},
        {"$group": {"_id": None, "total": {"$sum": "$total_eur"}}},
    ]).to_list(1)
    revenue_eur = round(rev[0]["total"], 2) if rev else 0.0

    customers_count = await customers.count_documents({"role": {"$ne": "admin"}})
    newsletter_count = await newsletter.count_documents({})
    active_promos = await promo_codes.count_documents({"active": True})

    recent = await orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(8)
    low_stock_products = await products.find(
        {"stock": {"$lte": 5}}, {"_id": 0, "slug": 1, "name": 1, "stock": 1, "image": 1}
    ).sort("stock", 1).to_list(8)

    # top products by category breakdown
    by_cat = await products.aggregate([
        {"$group": {"_id": "$category_slug", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]).to_list(20)

    return {
        "total_products": total_products,
        "out_of_stock": out_of_stock,
        "low_stock": low_stock,
        "total_orders": total_orders,
        "paid_orders": paid_orders,
        "pending_orders": pending_orders,
        "revenue_eur": revenue_eur,
        "customers": customers_count,
        "newsletter": newsletter_count,
        "active_promos": active_promos,
        "recent_orders": recent,
        "low_stock_products": low_stock_products,
        "products_by_category": [{"category": x["_id"], "count": x["count"]} for x in by_cat],
    }


# ---------------------------------------------------------------------------
# Products
# ---------------------------------------------------------------------------
@router.get("/products")
async def admin_list_products(
    q: Optional[str] = None,
    category: Optional[str] = None,
    stock: Optional[str] = None,  # "out" | "low" | "in"
    sort: str = "newest",
    page: int = 1,
    page_size: int = 20,
    admin=Depends(get_current_admin),
):
    query = {}
    if q:
        query["$or"] = [
            {"name": {"$regex": re.escape(q), "$options": "i"}},
            {"sku": {"$regex": re.escape(q), "$options": "i"}},
            {"slug": {"$regex": re.escape(q), "$options": "i"}},
        ]
    if category:
        query["category_slug"] = category
    if stock == "out":
        query["stock"] = {"$lte": 0}
    elif stock == "low":
        query["stock"] = {"$gt": 0, "$lte": 5}
    elif stock == "in":
        query["stock"] = {"$gt": 0}

    sort_map = {
        "newest": [("created_at", -1)],
        "name_asc": [("name", 1)],
        "price_asc": [("price_eur", 1)],
        "price_desc": [("price_eur", -1)],
        "stock_asc": [("stock", 1)],
    }
    sort_spec = sort_map.get(sort, sort_map["newest"])
    page = max(1, page)
    total = await products.count_documents(query)
    items = await products.find(query, LIST_PROJ).sort(sort_spec)\
        .skip((page - 1) * page_size).limit(page_size).to_list(page_size)
    return {"items": items, "total": total, "page": page, "page_size": page_size,
            "pages": (total + page_size - 1) // page_size}


@router.get("/products/{slug}")
async def admin_get_product(slug: str, admin=Depends(get_current_admin)):
    p = await products.find_one({"slug": slug}, {"_id": 0})
    if not p:
        raise HTTPException(404, "Product not found")
    return p


@router.post("/products", status_code=201)
async def admin_create_product(body: AdminProductIn, admin=Depends(get_current_admin)):
    data = body.model_dump()
    slug = (data.get("slug") or slugify(data["name"])).strip()
    # ensure unique slug
    base = slug
    i = 1
    while await products.find_one({"slug": slug}, {"_id": 1}):
        slug = f"{base}-{i}"
        i += 1
    data["slug"] = slug
    if data.get("image") and (not data.get("images")):
        data["images"] = [data["image"]]
    if (not data.get("image")) and data.get("images"):
        data["image"] = data["images"][0]
    if not data.get("sku"):
        data["sku"] = slug[:18].upper()
    data["rating_avg"] = 0.0
    data["rating_count"] = 0
    data["created_at"] = _now()
    await products.insert_one(dict(data))
    data.pop("_id", None)
    return data


@router.put("/products/{slug}")
async def admin_update_product(slug: str, body: AdminProductIn, admin=Depends(get_current_admin)):
    existing = await products.find_one({"slug": slug})
    if not existing:
        raise HTTPException(404, "Product not found")
    data = body.model_dump()
    data.pop("slug", None)  # slug is immutable via update to keep URLs stable
    if data.get("image") and (not data.get("images")):
        data["images"] = [data["image"]]
    if (not data.get("image")) and data.get("images"):
        data["image"] = data["images"][0]
    data["updated_at"] = _now()
    await products.update_one({"slug": slug}, {"$set": data})
    p = await products.find_one({"slug": slug}, {"_id": 0})
    return p


@router.delete("/products/{slug}")
async def admin_delete_product(slug: str, admin=Depends(get_current_admin)):
    res = await products.delete_one({"slug": slug})
    if res.deleted_count == 0:
        raise HTTPException(404, "Product not found")
    return {"ok": True}


# ---------------------------------------------------------------------------
# Categories
# ---------------------------------------------------------------------------
@router.get("/categories")
async def admin_list_categories(admin=Depends(get_current_admin)):
    cats = await categories.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    for c in cats:
        c["count"] = await products.count_documents({"category_slug": c["slug"]})
    return cats


@router.post("/categories", status_code=201)
async def admin_create_category(body: CategoryIn, admin=Depends(get_current_admin)):
    data = body.model_dump()
    slug = (data.get("slug") or slugify((data.get("names") or {}).get("it", "category"))).strip()
    if await categories.find_one({"slug": slug}):
        raise HTTPException(400, "A category with this slug already exists")
    count = await categories.count_documents({})
    data["slug"] = slug
    data["order"] = count
    await categories.insert_one(dict(data))
    data.pop("_id", None)
    return data


@router.put("/categories/{slug}")
async def admin_update_category(slug: str, body: CategoryIn, admin=Depends(get_current_admin)):
    existing = await categories.find_one({"slug": slug})
    if not existing:
        raise HTTPException(404, "Category not found")
    data = body.model_dump()
    data.pop("slug", None)
    await categories.update_one({"slug": slug}, {"$set": data})
    c = await categories.find_one({"slug": slug}, {"_id": 0})
    return c


@router.delete("/categories/{slug}")
async def admin_delete_category(slug: str, admin=Depends(get_current_admin)):
    in_use = await products.count_documents({"category_slug": slug})
    if in_use > 0:
        raise HTTPException(400, f"Cannot delete: {in_use} products use this category")
    res = await categories.delete_one({"slug": slug})
    if res.deleted_count == 0:
        raise HTTPException(404, "Category not found")
    return {"ok": True}


# ---------------------------------------------------------------------------
# Orders
# ---------------------------------------------------------------------------
@router.get("/orders")
async def admin_list_orders(
    q: Optional[str] = None,
    status: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
    admin=Depends(get_current_admin),
):
    query = {}
    if status:
        query["status"] = status
    if q:
        query["$or"] = [
            {"number": {"$regex": re.escape(q), "$options": "i"}},
            {"email": {"$regex": re.escape(q), "$options": "i"}},
        ]
    page = max(1, page)
    total = await orders.count_documents(query)
    items = await orders.find(query, {"_id": 0}).sort("created_at", -1)\
        .skip((page - 1) * page_size).limit(page_size).to_list(page_size)
    return {"items": items, "total": total, "page": page, "page_size": page_size,
            "pages": (total + page_size - 1) // page_size}


@router.get("/orders/{order_id}")
async def admin_get_order(order_id: str, admin=Depends(get_current_admin)):
    o = await orders.find_one({"id": order_id}, {"_id": 0})
    if not o:
        raise HTTPException(404, "Order not found")
    return o


@router.put("/orders/{order_id}")
async def admin_update_order(order_id: str, body: OrderUpdateIn, admin=Depends(get_current_admin)):
    existing = await orders.find_one({"id": order_id})
    if not existing:
        raise HTTPException(404, "Order not found")
    update = {k: v for k, v in body.model_dump().items() if v is not None}
    if update:
        update["updated_at"] = _now()
        await orders.update_one({"id": order_id}, {"$set": update})
    o = await orders.find_one({"id": order_id}, {"_id": 0})
    return o


# ---------------------------------------------------------------------------
# Promo codes
# ---------------------------------------------------------------------------
@router.get("/promo-codes")
async def admin_list_promos(admin=Depends(get_current_admin)):
    return await promo_codes.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)


@router.post("/promo-codes", status_code=201)
async def admin_create_promo(body: PromoCodeIn, admin=Depends(get_current_admin)):
    code = body.code.strip().upper()
    if not code:
        raise HTTPException(400, "Code is required")
    if await promo_codes.find_one({"code": code}):
        raise HTTPException(400, "A promo code with this code already exists")
    doc = body.model_dump()
    doc["code"] = code
    doc["id"] = str(uuid.uuid4())
    doc["used_count"] = 0
    doc["created_at"] = _now()
    await promo_codes.insert_one(dict(doc))
    doc.pop("_id", None)
    return doc


@router.put("/promo-codes/{promo_id}")
async def admin_update_promo(promo_id: str, body: PromoCodeIn, admin=Depends(get_current_admin)):
    existing = await promo_codes.find_one({"id": promo_id})
    if not existing:
        raise HTTPException(404, "Promo code not found")
    data = body.model_dump()
    data["code"] = data["code"].strip().upper()
    # prevent duplicate code on rename
    dup = await promo_codes.find_one({"code": data["code"], "id": {"$ne": promo_id}})
    if dup:
        raise HTTPException(400, "Another promo code already uses this code")
    await promo_codes.update_one({"id": promo_id}, {"$set": data})
    p = await promo_codes.find_one({"id": promo_id}, {"_id": 0})
    return p


@router.delete("/promo-codes/{promo_id}")
async def admin_delete_promo(promo_id: str, admin=Depends(get_current_admin)):
    res = await promo_codes.delete_one({"id": promo_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Promo code not found")
    return {"ok": True}


# ---------------------------------------------------------------------------
# Settings
# ---------------------------------------------------------------------------
@router.get("/settings")
async def admin_get_settings(admin=Depends(get_current_admin)):
    return await get_settings()


@router.put("/settings")
async def admin_update_settings(payload: dict, admin=Depends(get_current_admin)):
    return await update_settings(payload)


# ---------------------------------------------------------------------------
# Image upload
# ---------------------------------------------------------------------------
@router.post("/upload")
async def admin_upload(file: UploadFile = File(...), admin=Depends(get_current_admin)):
    ct = (file.content_type or "").lower()
    if ct not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(400, "Only JPG, PNG, WEBP or GIF images are allowed")
    data = await file.read()
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(400, "Image is too large (max 8MB)")
    ext = (file.filename.rsplit(".", 1)[-1].lower() if file.filename and "." in file.filename
           else {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
                 "image/gif": "gif"}.get(ct, "bin"))
    path = f"{APP_NAME}/uploads/{uuid.uuid4().hex}.{ext}"
    try:
        result = await asyncio.to_thread(put_object, path, data, ct)
    except Exception as e:
        logger.error(f"upload failed: {e}")
        raise HTTPException(502, "Image storage is unavailable. Check storage settings.")
    stored = result.get("path", path)
    await files_col.insert_one({
        "id": str(uuid.uuid4()),
        "storage_path": stored,
        "original_filename": file.filename,
        "content_type": ct,
        "size": len(data),
        "is_deleted": False,
        "uploaded_by": admin["id"],
        "created_at": _now(),
    })
    # Relative URL -> same-origin via ingress, fully portable across deployments
    return {"path": stored, "url": f"/api/files/{stored}"}


# ---------------------------------------------------------------------------
# Public file serving (images are public)
# ---------------------------------------------------------------------------
@public_router.get("/files/{path:path}")
async def serve_file(path: str):
    try:
        data, ct = await asyncio.to_thread(get_object, path)
    except Exception:
        raise HTTPException(404, "File not found")
    return Response(content=data, media_type=ct,
                    headers={"Cache-Control": "public, max-age=86400"})
