"""Site settings service. Single MongoDB document holds all editable configuration
(content + integration secrets) so the platform is portable across deployments.

Public APIs must only ever expose `public_view(settings)` (no secrets).
"""
import copy
from datetime import datetime, timezone
from database import settings as settings_col

LANGS = ["it", "en", "fr", "de", "es"]


def _ml(default_it=""):
    return {l: (default_it if l == "it" else "") for l in LANGS}


DEFAULT_SETTINGS = {
    "_id": "site",
    "announcement": {
        "enabled": True,
        "text": {
            "it": "Spedizione gratuita in tutta Europa da 79\u20ac d'acquisto \u00b7 Consegna in tutto il mondo",
            "en": "Free shipping across Europe from \u20ac79 \u00b7 Worldwide delivery",
            "fr": "Livraison offerte en Europe d\u00e8s 79\u20ac d'achat \u00b7 Exp\u00e9dition dans le monde entier",
            "de": "Kostenloser Versand in Europa ab 79\u20ac \u00b7 Weltweite Lieferung",
            "es": "Env\u00edo gratis en Europa desde 79\u20ac \u00b7 Entrega en todo el mundo",
        },
        "link": "",
    },
    "free_shipping_threshold_eur": 79,
    "hero": {
        "title": _ml(""),
        "subtitle": _ml(""),
        "image_url": "",
        "cta_text": _ml(""),
        "cta_link": "/shop",
    },
    "story": {
        "enabled": True,
        "title": _ml(""),
        "body": _ml(""),
        "image_url": "",
    },
    "social": {"instagram": "", "facebook": "", "whatsapp": ""},
    "contact": {"email": "", "phone": "", "address": ""},
    "trust_badges_enabled": True,
    "integrations": {
        "stripe": {"enabled": True, "api_key": "", "mode": "test"},
        "paypal": {"enabled": False, "client_id": "", "secret": "", "mode": "sandbox"},
        "mondial_relay": {"enabled": False, "enseigne": "", "private_key": "",
                          "brand_id": "", "api": "soap"},
        "smtp": {"enabled": False, "host": "", "port": 587, "user": "", "password": "",
                 "from_email": "", "from_name": "Sapori del Bel\u00ece", "secure": "tls"},
        "vies": {"enabled": False},
    },
}


def _deep_merge(default, override):
    out = copy.deepcopy(default)
    for k, v in (override or {}).items():
        if k == "_id":
            continue
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = _deep_merge(out[k], v)
        else:
            out[k] = v
    return out


async def get_settings():
    """Return full settings (with secrets) merged over defaults. Admin-only callers."""
    doc = await settings_col.find_one({"_id": "site"})
    merged = _deep_merge(DEFAULT_SETTINGS, doc or {})
    merged["_id"] = "site"
    return merged


async def update_settings(payload: dict):
    current = await get_settings()
    merged = _deep_merge(current, payload or {})
    merged["_id"] = "site"
    merged["updated_at"] = datetime.now(timezone.utc).isoformat()
    await settings_col.update_one({"_id": "site"}, {"$set": merged}, upsert=True)
    return merged


def public_view(s: dict) -> dict:
    """Strip all secrets; expose only what the storefront needs."""
    integ = s.get("integrations", {})
    return {
        "announcement": s.get("announcement", {}),
        "free_shipping_threshold_eur": s.get("free_shipping_threshold_eur", 79),
        "hero": s.get("hero", {}),
        "story": s.get("story", {}),
        "social": s.get("social", {}),
        "contact": s.get("contact", {}),
        "trust_badges_enabled": s.get("trust_badges_enabled", True),
        "payments": {
            "stripe": bool(integ.get("stripe", {}).get("enabled")),
            "paypal": bool(integ.get("paypal", {}).get("enabled")),
        },
    }


async def seed_settings():
    existing = await settings_col.find_one({"_id": "site"})
    if not existing:
        doc = copy.deepcopy(DEFAULT_SETTINGS)
        doc["updated_at"] = datetime.now(timezone.utc).isoformat()
        await settings_col.insert_one(doc)
