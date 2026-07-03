"""Meta routes: geo detection, sitemap, robots, newsletter, FX refresh."""
import asyncio
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, Request, Response

from database import products, newsletter, fx_rates
from config_data import (COUNTRIES, LANG_CODES, CURRENCY_CODES, CATEGORIES, LANG_TO_CURRENCY,
                         DEFAULT_FX_RATES)
from models import NewsletterRequest

logger = logging.getLogger("meta")
router = APIRouter(prefix="/api")

CC_TO_LANG = {"IT": "it", "FR": "fr", "DE": "de", "AT": "de", "ES": "es",
              "GB": "en", "US": "en", "IE": "en", "BE": "fr", "LU": "fr",
              "CH": "de", "NL": "en", "PT": "en"}


def _lookup_ip(ip: str):
    import requests
    try:
        r = requests.get(f"http://ip-api.com/json/{ip}?fields=status,countryCode", timeout=2)
        data = r.json()
        if data.get("status") == "success":
            return data.get("countryCode")
    except Exception:
        return None
    return None


@router.get("/geo/detect")
async def geo_detect(request: Request):
    # 1) try IP geolocation (best-effort)
    fwd = request.headers.get("x-forwarded-for", "")
    ip = fwd.split(",")[0].strip() if fwd else (request.client.host if request.client else "")
    country = None
    if ip and not ip.startswith(("127.", "10.", "192.168.", "172.")):
        try:
            country = await asyncio.wait_for(asyncio.to_thread(_lookup_ip, ip), timeout=2.5)
        except Exception:
            country = None
    # 2) fallback to Accept-Language
    lang = None
    if country and country in CC_TO_LANG:
        lang = CC_TO_LANG[country]
    if not lang:
        al = request.headers.get("accept-language", "").lower()
        for code in LANG_CODES:
            if al.startswith(code):
                lang = code
                break
    lang = lang or "it"
    cur = COUNTRIES.get(country, {}).get("currency") if country else None
    cur = cur or LANG_TO_CURRENCY.get(lang, "EUR")
    if cur not in CURRENCY_CODES:
        cur = "EUR"
    return {"country": country, "language": lang, "currency": cur, "detected_ip": bool(country)}


@router.post("/newsletter")
async def subscribe(body: NewsletterRequest):
    await newsletter.update_one(
        {"email": body.email.lower()},
        {"$set": {"email": body.email.lower(), "lang": body.lang,
                  "subscribed_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True)
    return {"ok": True}


@router.post("/fx/refresh")
async def fx_refresh():
    """Best-effort refresh of FX rates from a free API; falls back to defaults."""
    import requests
    rates = dict(DEFAULT_FX_RATES)
    try:
        r = requests.get("https://open.er-api.com/v6/latest/EUR", timeout=4)
        data = r.json()
        if data.get("result") == "success":
            live = data.get("rates", {})
            for cur in ["USD", "GBP", "CHF"]:
                if cur in live:
                    rates[cur] = round(live[cur], 4)
    except Exception as e:
        logger.warning(f"fx refresh failed: {e}")
    await fx_rates.update_one({"_id": "current"}, {"$set": {
        "base": "EUR", "rates": rates, "updated_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True)
    return {"rates": rates}


@router.get("/robots.txt")
async def robots(request: Request):
    base = str(request.base_url).rstrip("/")
    content = f"User-agent: *\nAllow: /\nSitemap: {base}/api/sitemap.xml\n"
    return Response(content=content, media_type="text/plain")


@router.get("/sitemap.xml")
async def sitemap(request: Request):
    base = str(request.base_url).rstrip("/")
    langs = LANG_CODES

    def prefix(lang):
        return "" if lang == "it" else f"/{lang}"

    def url_block(path):
        loc_default = f"{base}{prefix('it')}{path}"
        alts = "".join(
            f'<xhtml:link rel="alternate" hreflang="{lg}" href="{base}{prefix(lg)}{path}"/>'
            for lg in langs)
        alts += f'<xhtml:link rel="alternate" hreflang="x-default" href="{base}{path}"/>'
        return f"<url><loc>{loc_default}</loc>{alts}</url>"

    paths = ["/", "/shop", "/about", "/shipping", "/faq", "/terms", "/privacy", "/contact"]
    for c in CATEGORIES:
        paths.append(f"/shop/{c['slug']}")
    slugs = await products.find({}, {"_id": 0, "slug": 1}).to_list(2000)
    for s in slugs:
        paths.append(f"/product/{s['slug']}")

    body = "".join(url_block(p) for p in paths)
    xml = ('<?xml version="1.0" encoding="UTF-8"?>'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
           'xmlns:xhtml="http://www.w3.org/1999/xhtml">' + body + "</urlset>")
    return Response(content=xml, media_type="application/xml")
