"""Checkout, shipping, Mondial Relay, orders, and payments (Stripe test + PayPal demo)."""
import os
import uuid
import random
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Request, Depends

from database import products, orders, payment_transactions, fx_rates, customers, promo_codes
from config_data import COUNTRIES, DEFAULT_FX_RATES, ALCOHOL_RESTRICTED_COUNTRIES
from commerce import (available_carriers, shipping_fee_for, compute_vat, convert_price,
                      get_relay_points, alcohol_blocked, validate_vat_number)
from models import (QuoteRequest, RelayRequest, CreateOrderRequest, PaymentSessionRequest,
                    PayPalCaptureRequest)
from auth_utils import get_optional_customer

logger = logging.getLogger("checkout")
router = APIRouter(prefix="/api")

STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY", "sk_test_emergent")


async def _get_fx():
    doc = await fx_rates.find_one({"_id": "current"})
    return doc["rates"] if doc else DEFAULT_FX_RATES


async def _price_items(items):
    """Resolve cart items against DB; returns (line_items, subtotal_eur, weight_g, has_alcohol)."""
    line_items = []
    subtotal = 0.0
    weight = 0
    has_alcohol = False
    for it in items:
        p = await products.find_one({"slug": it.slug},
                                    {"_id": 0, "slug": 1, "name": 1, "price_eur": 1,
                                     "image": 1, "weight_g": 1, "is_alcohol": 1, "stock": 1,
                                     "category_slug": 1})
        if not p:
            continue
        qty = max(1, min(int(it.qty), p.get("stock", 99)))
        line_total = round(p["price_eur"] * qty, 2)
        subtotal += line_total
        weight += p.get("weight_g", 500) * qty
        if p.get("is_alcohol"):
            has_alcohol = True
        line_items.append({
            "slug": p["slug"], "name": p["name"], "price_eur": p["price_eur"],
            "qty": qty, "line_total_eur": line_total, "image": p.get("image", ""),
            "is_alcohol": p.get("is_alcohol", False),
        })
    return line_items, round(subtotal, 2), weight, has_alcohol


async def _eval_promo(code, subtotal):
    """Validate a promo code against the cart subtotal. Returns a result dict (never raises)."""
    if not code or not str(code).strip():
        return None
    promo = await promo_codes.find_one({"code": str(code).strip().upper()}, {"_id": 0})
    if not promo:
        return {"applied": False, "code": code, "reason": "invalid"}
    if not promo.get("active", True):
        return {"applied": False, "code": promo["code"], "reason": "inactive"}
    now = datetime.now(timezone.utc).isoformat()
    if promo.get("starts_at") and now < promo["starts_at"]:
        return {"applied": False, "code": promo["code"], "reason": "not_started"}
    if promo.get("ends_at") and now > promo["ends_at"]:
        return {"applied": False, "code": promo["code"], "reason": "expired"}
    if promo.get("usage_limit", 0) and promo.get("used_count", 0) >= promo["usage_limit"]:
        return {"applied": False, "code": promo["code"], "reason": "limit_reached"}
    if subtotal < float(promo.get("min_subtotal_eur", 0) or 0):
        return {"applied": False, "code": promo["code"], "reason": "min_subtotal",
                "min_subtotal_eur": float(promo.get("min_subtotal_eur", 0))}
    ptype = promo.get("type", "percent")
    val = float(promo.get("value", 0) or 0)
    discount = 0.0
    free_shipping = False
    if ptype == "percent":
        discount = round(subtotal * val / 100.0, 2)
    elif ptype == "fixed":
        discount = round(min(val, subtotal), 2)
    elif ptype == "free_shipping":
        free_shipping = True
    return {"applied": True, "id": promo.get("id"), "code": promo["code"], "type": ptype,
            "value": val, "discount_eur": discount, "free_shipping": free_shipping}


async def _build_quote(items, country, carrier_id, vat_number, currency, promo_code=None):
    fx = await _get_fx()
    line_items, subtotal, weight, has_alcohol = await _price_items(items)
    country = (country or "IT").upper()
    carriers_info = available_carriers(country, weight, subtotal)
    # pick carrier
    chosen = carrier_id
    valid_ids = [c["id"] for c in carriers_info["carriers"]]
    if chosen not in valid_ids:
        chosen = valid_ids[0] if valid_ids else "home_standard"
    shipping = shipping_fee_for(country, chosen, weight, subtotal)

    # promo code
    promo = await _eval_promo(promo_code, subtotal)
    product_discount = 0.0
    shipping_after = shipping
    if promo and promo.get("applied"):
        if promo.get("free_shipping"):
            shipping_after = 0.0
        else:
            product_discount = min(promo.get("discount_eur", 0.0), subtotal)
    discounted_subtotal = round(subtotal - product_discount, 2)

    vat = compute_vat(discounted_subtotal, shipping_after, country, vat_number)
    total_eur = round(discounted_subtotal + shipping_after + vat["vat_amount_eur"], 2)

    rate = fx.get(currency, 1.0)
    def disp(v):
        return round(v * rate, 2)

    warnings = []
    if has_alcohol and alcohol_blocked(country):
        warnings.append({"code": "alcohol_restricted",
                          "message": f"Alcoholic products cannot be shipped to {COUNTRIES.get(country, {}).get('name', country)}."})

    return {
        "line_items": line_items,
        "country": country,
        "currency": currency,
        "fx_rate": rate,
        "carriers": carriers_info["carriers"],
        "chosen_carrier": chosen,
        "free_threshold_eur": carriers_info["free_threshold_eur"],
        "qualifies_free": carriers_info["qualifies_free"],
        "subtotal_eur": subtotal,
        "shipping_eur": shipping_after,
        "discount_eur": product_discount,
        "promo": promo,
        "vat_rate": vat["vat_rate"],
        "vat_eur": vat["vat_amount_eur"],
        "reverse_charge": vat["reverse_charge"],
        "vat_number_valid": vat["vat_number_valid"],
        "export_zero_rated": vat["export_zero_rated"],
        "total_eur": total_eur,
        "weight_g": weight,
        "has_alcohol": has_alcohol,
        "warnings": warnings,
        # display currency values
        "subtotal_display": disp(subtotal),
        "shipping_display": disp(shipping_after),
        "discount_display": disp(product_discount),
        "vat_display": disp(vat["vat_amount_eur"]),
        "total_display": disp(total_eur),
    }


@router.post("/checkout/quote")
async def checkout_quote(body: QuoteRequest):
    return await _build_quote(body.items, body.country, body.carrier_id, body.vat_number,
                              body.currency, body.promo_code)


@router.post("/checkout/validate-promo")
async def validate_promo(payload: dict):
    """Validate a promo code against a subtotal (EUR). Used by the cart/checkout UI."""
    code = payload.get("code", "")
    subtotal = float(payload.get("subtotal_eur", 0) or 0)
    result = await _eval_promo(code, subtotal)
    if not result:
        return {"applied": False, "reason": "empty"}
    return result


@router.post("/relay-points")
async def relay_points(body: RelayRequest):
    pts = get_relay_points(body.country, body.postcode)
    return {"country": body.country.upper(), "postcode": body.postcode, "points": pts,
            "mocked": True}


@router.post("/vat/validate")
async def vat_validate(payload: dict):
    return validate_vat_number(payload.get("vat_number", ""))


def _order_number():
    return "SDB-" + datetime.now().strftime("%y%m%d") + "-" + str(random.randint(1000, 9999))


@router.post("/orders", status_code=201)
async def create_order(body: CreateOrderRequest, customer=Depends(get_optional_customer)):
    # recompute pricing server-side (never trust client)
    from models import CartItemIn
    items = [CartItemIn(slug=i.slug, qty=i.qty) for i in body.items]
    quote = await _build_quote(items, body.shipping_address.country, body.carrier_id,
                               body.vat_number, body.currency, body.promo_code)
    if not quote["line_items"]:
        raise HTTPException(400, "Cart is empty or products unavailable")
    if quote["warnings"]:
        raise HTTPException(400, quote["warnings"][0]["message"])
    # relay requirement
    carrier = next((c for c in quote["carriers"] if c["id"] == body.carrier_id), None)
    if carrier and carrier.get("requires_relay_point") and not body.relay_point:
        raise HTTPException(400, "Please select a Mondial Relay pickup point")

    order_id = str(uuid.uuid4())
    order = {
        "id": order_id,
        "number": _order_number(),
        "email": body.email,
        "customer_id": customer["id"] if customer else None,
        "items": quote["line_items"],
        "shipping_address": body.shipping_address.model_dump(),
        "billing_address": (body.billing_address.model_dump() if body.billing_address else None),
        "carrier_id": body.carrier_id,
        "carrier_name": carrier["name"] if carrier else body.carrier_id,
        "relay_point": body.relay_point.model_dump() if body.relay_point else None,
        "vat_number": body.vat_number,
        "currency": body.currency,
        "fx_rate": quote["fx_rate"],
        "lang": body.lang,
        "note": body.note,
        "subtotal_eur": quote["subtotal_eur"],
        "shipping_eur": quote["shipping_eur"],
        "discount_eur": quote["discount_eur"],
        "promo_code": (quote["promo"]["code"] if quote.get("promo") and quote["promo"].get("applied") else None),
        "vat_eur": quote["vat_eur"],
        "vat_rate": quote["vat_rate"],
        "reverse_charge": quote["reverse_charge"],
        "total_eur": quote["total_eur"],
        "total_display": quote["total_display"],
        "status": "pending_payment",
        "payment_status": "unpaid",
        "payment_provider": None,
        "tracking_number": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await orders.insert_one(dict(order))
    order.pop("_id", None)
    # increment promo usage (best-effort)
    if quote.get("promo") and quote["promo"].get("applied"):
        try:
            await promo_codes.update_one({"code": quote["promo"]["code"]}, {"$inc": {"used_count": 1}})
        except Exception:
            pass
    return order


@router.get("/orders/{order_id}")
async def get_order(order_id: str):
    o = await orders.find_one({"id": order_id}, {"_id": 0})
    if not o:
        raise HTTPException(404, "Order not found")
    return o


# ---------------------------------------------------------------------------
# STRIPE (real TEST mode via emergentintegrations)
# ---------------------------------------------------------------------------
@router.post("/payments/stripe/create-session")
async def stripe_create_session(body: PaymentSessionRequest, request: Request):
    o = await orders.find_one({"id": body.order_id}, {"_id": 0})
    if not o:
        raise HTTPException(404, "Order not found")
    from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
    host_url = str(request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)

    origin = body.origin_url.rstrip("/")
    lang = o.get("lang", "it")
    prefix = "" if lang == "it" else f"/{lang}"
    success_url = f"{origin}{prefix}/order/success?order_id={o['id']}&session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin}{prefix}/checkout"

    amount = float(round(o["total_display"], 2))
    currency = o.get("currency", "EUR").lower()
    req = CheckoutSessionRequest(
        amount=amount, currency=currency, success_url=success_url, cancel_url=cancel_url,
        metadata={"order_id": o["id"], "order_number": o["number"], "source": "checkout"},
    )
    session = await stripe_checkout.create_checkout_session(req)
    await payment_transactions.insert_one({
        "id": str(uuid.uuid4()),
        "order_id": o["id"],
        "provider": "stripe",
        "session_id": session.session_id,
        "amount": amount,
        "currency": currency,
        "payment_status": "initiated",
        "status": "open",
        "metadata": {"order_number": o["number"]},
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    await orders.update_one({"id": o["id"]}, {"$set": {"payment_provider": "stripe"}})
    return {"url": session.url, "session_id": session.session_id}


async def _finalize_paid(order_id: str, provider: str):
    o = await orders.find_one({"id": order_id}, {"_id": 0, "status": 1, "number": 1})
    if not o:
        return
    if o.get("status") == "paid":
        return  # idempotent
    await orders.update_one({"id": order_id}, {"$set": {
        "status": "paid", "payment_status": "paid", "payment_provider": provider,
        "tracking_number": "MR" + str(random.randint(100000000, 999999999)),
        "paid_at": datetime.now(timezone.utc).isoformat(),
    }})


@router.get("/payments/stripe/status/{session_id}")
async def stripe_status(session_id: str, request: Request):
    txn = await payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not txn:
        raise HTTPException(404, "Transaction not found")
    from emergentintegrations.payments.stripe.checkout import StripeCheckout
    host_url = str(request.base_url)
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=f"{host_url}api/webhook/stripe")
    status = await stripe_checkout.get_checkout_status(session_id)
    await payment_transactions.update_one(
        {"session_id": session_id},
        {"$set": {"payment_status": status.payment_status, "status": status.status}})
    if status.payment_status == "paid":
        await _finalize_paid(txn["order_id"], "stripe")
    order = await orders.find_one({"id": txn["order_id"]}, {"_id": 0})
    return {"payment_status": status.payment_status, "status": status.status,
            "order_status": order.get("status") if order else None,
            "order": order}


@router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout
    body_bytes = await request.body()
    sig = request.headers.get("Stripe-Signature")
    host_url = str(request.base_url)
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=f"{host_url}api/webhook/stripe")
    try:
        resp = await stripe_checkout.handle_webhook(body_bytes, sig)
        if resp and resp.payment_status == "paid":
            order_id = (resp.metadata or {}).get("order_id")
            if order_id:
                await _finalize_paid(order_id, "stripe")
            await payment_transactions.update_one(
                {"session_id": resp.session_id},
                {"$set": {"payment_status": resp.payment_status}})
    except Exception as e:
        logger.warning(f"stripe webhook error: {e}")
    return {"received": True}


# ---------------------------------------------------------------------------
# PAYPAL (DEMO / SIMULATED - clearly marked; wire real sandbox creds later)
# ---------------------------------------------------------------------------
@router.post("/payments/paypal/create-order")
async def paypal_create_order(body: PayPalCaptureRequest):
    o = await orders.find_one({"id": body.order_id}, {"_id": 0})
    if not o:
        raise HTTPException(404, "Order not found")
    paypal_order_id = "PAYPAL-DEMO-" + str(uuid.uuid4())[:12].upper()
    await payment_transactions.insert_one({
        "id": str(uuid.uuid4()),
        "order_id": o["id"],
        "provider": "paypal",
        "session_id": paypal_order_id,
        "amount": float(o["total_display"]),
        "currency": o.get("currency", "EUR"),
        "payment_status": "initiated",
        "status": "open",
        "demo": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    await orders.update_one({"id": o["id"]}, {"$set": {"payment_provider": "paypal"}})
    return {"paypal_order_id": paypal_order_id, "demo": True}


@router.post("/payments/paypal/capture")
async def paypal_capture(body: PayPalCaptureRequest):
    o = await orders.find_one({"id": body.order_id}, {"_id": 0})
    if not o:
        raise HTTPException(404, "Order not found")
    await payment_transactions.update_one(
        {"order_id": o["id"], "provider": "paypal"},
        {"$set": {"payment_status": "paid", "status": "completed"}})
    await _finalize_paid(o["id"], "paypal")
    order = await orders.find_one({"id": o["id"]}, {"_id": 0})
    return {"ok": True, "demo": True, "order": order}
