"""Commerce engine: weight estimation, attribute/region inference, FX conversion,
VAT calculation, shipping quotes, Mondial Relay relay points (mocked), VAT-number checks.
"""
import re
from config_data import (COUNTRIES, EU_COUNTRIES, SELLER_COUNTRY, MONDIAL_RELAY_COUNTRIES,
                         ALCOHOL_RESTRICTED_COUNTRIES, DEFAULT_FX_RATES)

# ---------------------------------------------------------------------------
# Product enrichment (derived from REAL product text - not mocked)
# ---------------------------------------------------------------------------
CATEGORY_DEFAULT_WEIGHT = {
    "vini-birre-liquori": 1300, "olio-di-oliva": 700, "gastronomia": 450,
    "dolci-e-marmellate": 400, "forno-pasta-e-farine": 600, "formaggi-e-salumi": 500,
    "artigianato-locale": 250, "confezioni-regalo": 2200,
}


def estimate_weight_g(title: str, category_slug: str) -> int:
    """Parse weight/volume from the product title, fallback to category default + packaging."""
    t = title.lower()
    grams = 0
    m = re.search(r"(\d+[\.,]?\d*)\s*(kg|g|gr|ml|cl|l|lt)\b", t)
    if m:
        val = float(m.group(1).replace(",", "."))
        unit = m.group(2)
        if unit == "kg":
            grams = int(val * 1000)
        elif unit in ("g", "gr"):
            grams = int(val)
        elif unit == "ml":
            grams = int(val)
        elif unit == "cl":
            grams = int(val * 10)
        elif unit in ("l", "lt"):
            grams = int(val * 1000)
    if grams <= 0:
        return CATEGORY_DEFAULT_WEIGHT.get(category_slug, 500)
    # add packaging
    packaging = 300 if category_slug == "vini-birre-liquori" else 120
    return grams + packaging


REGION_KEYWORDS = {
    "Etna": ["etna"], "Marsala": ["marsala"], "Pantelleria": ["pantelleria", "passito"],
    "Modica": ["modica"], "Belìce": ["bel\u00ece", "belice"], "Noto": ["noto"],
    "Menfi": ["menfi"], "Bronte": ["bronte", "pistacchio di bronte"],
}


def infer_attributes(title: str, description: str, tags):
    """Infer certifications, dietary flags, region and alcohol from real product text."""
    text = f"{title} {description} {' '.join(tags or [])}".lower()
    certs = []
    if re.search(r"\bbio\b|biologic", text):
        certs.append("bio")
    if re.search(r"\b(dop|igp|doc|docg|igt)\b", text):
        certs.append("dop_igp")
    dietary = []
    if re.search(r"senza glutine|gluten\s?free|gluten-free", text):
        dietary.append("gluten_free")
    if re.search(r"\bvegan", text):
        dietary.append("vegan")
    if re.search(r"senza lattosio|lactose\s?free", text):
        dietary.append("lactose_free")
    region = "Sicilia"
    for reg, kws in REGION_KEYWORDS.items():
        if any(k in text for k in kws):
            region = reg
            break
    is_alcohol = bool(re.search(r"\bvino|vini|birra|birre|grappa|amaro|liquore|liquori|"
                                r"spumante|prosecco|passito|marsala|distillat|rum|gin\b", text))
    return {"certifications": certs, "dietary": dietary, "region": region, "is_alcohol": is_alcohol}


def infer_subcategory(title: str, category_slug: str):
    t = title.lower()
    if category_slug == "vini-birre-liquori":
        if "magnum" in t:
            return "Bottiglie Magnum"
        if "spumante" in t or "prosecco" in t or "brut" in t:
            return "Vini Spumanti"
        if "rosato" in t or "ros\u00e9" in t:
            return "Vini Rosati"
        if "rosso" in t or "nero d" in t or "nerello" in t:
            return "Vini Rossi"
        if "bianco" in t or "grillo" in t or "catarratto" in t or "zibibbo" in t:
            return "Vini Bianchi"
        if "grappa" in t:
            return "Grappe"
        if "amaro" in t:
            return "Amari"
        if "birra" in t:
            return "Birre Siciliane"
        if "liquore" in t or "rosolio" in t or "limoncello" in t:
            return "Liquori e Rosoli"
        if "passito" in t or "moscato" in t or "dolce" in t or "marsala" in t:
            return "Vini Dolci e Liquorosi"
        return "Vini"
    if category_slug == "gastronomia":
        if "oliv" in t:
            return "Olive"
        if "pesto" in t or "pat\u00e8" in t or "pate" in t:
            return "Pesti e Pat\u00e8"
        if "sugo" in t or "salsa" in t or "pomodor" in t:
            return "Sughi Pronti e Condimenti"
        if "acet" in t:
            return "Aceti"
        if "sale" in t or "spezi" in t:
            return "Sale e Spezie"
        if "tonno" in t or "sgombro" in t or "alici" in t or "bottarga" in t:
            return "Prodotti Ittici"
        return "Conserve e Sott'Olio"
    if category_slug == "dolci-e-marmellate":
        if "cioccolat" in t or "modica" in t:
            return "Cioccolato di Modica"
        if "miele" in t:
            return "Miele Siciliano"
        if "crema" in t or "spalmabil" in t:
            return "Creme Spalmabili"
        return "Confetture e Marmellate"
    if category_slug == "forno-pasta-e-farine":
        if "farina" in t or "semola" in t:
            return "Farine"
        if "pasta" in t or "spaghett" in t or "busiat" in t or "maccheron" in t:
            return "Pasta di Semola"
        if "biscott" in t or "mandorla" in t:
            return "Dolci e Biscotti"
        return "Forno"
    if category_slug == "formaggi-e-salumi":
        if "salame" in t or "salume" in t or "salsiccia" in t or "prosciutto" in t:
            return "Salumi e Insaccati"
        return "Formaggi Siciliani"
    return None


# ---------------------------------------------------------------------------
# FX
# ---------------------------------------------------------------------------
def convert_price(amount_eur: float, currency: str, rates: dict) -> float:
    rate = (rates or DEFAULT_FX_RATES).get(currency, 1.0)
    return round(amount_eur * rate, 2)


# ---------------------------------------------------------------------------
# VAT
# ---------------------------------------------------------------------------
VAT_NUMBER_RE = re.compile(r"^[A-Z]{2}[0-9A-Z]{8,12}$")


def validate_vat_number(vat_number: str):
    """Format-level validation (country prefix + body). VIES real-time check wired later."""
    if not vat_number:
        return {"valid": False, "reason": "empty"}
    v = vat_number.replace(" ", "").upper()
    if not VAT_NUMBER_RE.match(v):
        return {"valid": False, "reason": "format"}
    country = v[:2]
    if country not in EU_COUNTRIES:
        return {"valid": False, "reason": "not_eu"}
    return {"valid": True, "country": country, "normalized": v}


def compute_vat(subtotal_eur: float, shipping_eur: float, country: str, vat_number: str = None):
    """Destination-based EU VAT with B2B reverse charge for valid cross-border intra-EU VAT numbers.
    Non-EU destinations are zero-rated (export); import duties handled at destination."""
    country = (country or SELLER_COUNTRY).upper()
    cfg = COUNTRIES.get(country, {"vat": 0.0})
    reverse_charge = False
    vat_valid = None
    if vat_number:
        vat_valid = validate_vat_number(vat_number)
        if vat_valid["valid"] and country in EU_COUNTRIES and country != SELLER_COUNTRY:
            reverse_charge = True
    if country not in EU_COUNTRIES:
        vat_rate = 0.0
    elif reverse_charge:
        vat_rate = 0.0
    else:
        vat_rate = cfg.get("vat", 0.0)
    taxable = subtotal_eur + shipping_eur
    vat = round(taxable * vat_rate, 2)
    return {
        "vat_rate": vat_rate,
        "vat_amount_eur": vat,
        "reverse_charge": reverse_charge,
        "vat_number_valid": (vat_valid or {}).get("valid") if vat_number else None,
        "export_zero_rated": country not in EU_COUNTRIES,
    }


# ---------------------------------------------------------------------------
# Shipping
# ---------------------------------------------------------------------------
ZONE_BASE = {
    "domestic": 4.90, "eu_relay": 6.90, "eu_std": 9.90, "uk": 14.90, "ch": 16.90, "world": 29.90,
}


def available_carriers(country: str, weight_g: int, subtotal_eur: float):
    """Return available carriers with computed fees (EUR) for a destination."""
    country = (country or SELLER_COUNTRY).upper()
    cfg = COUNTRIES.get(country, {"zone": "world", "free": 200})
    zone = cfg["zone"]
    free_threshold = cfg["free"]
    base = ZONE_BASE.get(zone, 24.90)
    weight_surcharge = 0.0
    if weight_g > 5000:
        weight_surcharge = 4.0 * ((weight_g - 5000) // 2000 + 1)
    qualifies_free = subtotal_eur >= free_threshold

    carriers = []
    # Mondial Relay (relay point) - eligible countries only
    if country in MONDIAL_RELAY_COUNTRIES:
        fee = max(0.0, base - 1.5) + weight_surcharge
        carriers.append({
            "id": "mondial_relay", "name": "Mondial Relay", "type": "relay",
            "eta_days": "3-5", "requires_relay_point": True,
            "price_eur": 0.0 if qualifies_free else round(fee, 2),
            "free": qualifies_free,
        })
    # Standard home delivery
    std_fee = base + weight_surcharge
    carriers.append({
        "id": "home_standard", "name": "Poste Italiane / Standard", "type": "home",
        "eta_days": "4-7", "requires_relay_point": False,
        "price_eur": 0.0 if qualifies_free else round(std_fee, 2),
        "free": qualifies_free,
    })
    # Express (UPS/DHL)
    exp_fee = base + 9.0 + weight_surcharge
    carriers.append({
        "id": "home_express", "name": "UPS / DHL Express", "type": "express",
        "eta_days": "1-3", "requires_relay_point": False,
        "price_eur": round(exp_fee, 2), "free": False,
    })
    return {"carriers": carriers, "free_threshold_eur": free_threshold,
            "qualifies_free": qualifies_free, "zone": zone}


def shipping_fee_for(country: str, carrier_id: str, weight_g: int, subtotal_eur: float) -> float:
    info = available_carriers(country, weight_g, subtotal_eur)
    for c in info["carriers"]:
        if c["id"] == carrier_id:
            return c["price_eur"]
    # default to standard
    for c in info["carriers"]:
        if c["id"] == "home_standard":
            return c["price_eur"]
    return 0.0


# ---------------------------------------------------------------------------
# Mondial Relay points (MOCKED data, realistic schema; real API wired later)
# ---------------------------------------------------------------------------
_RELAY_TEMPLATES = [
    ("Tabac Presse du Centre", "12 Rue de la R\u00e9publique", "Mon-Sat 7:30-19:30"),
    ("Superette Bella Vita", "45 Avenue Victor Hugo", "Mon-Sun 8:00-20:00"),
    ("Point Relais La Poste", "3 Place du March\u00e9", "Mon-Fri 9:00-18:00"),
    ("Pressing Express", "88 Boulevard Gambetta", "Mon-Sat 8:30-19:00"),
    ("Boulangerie Antico Forno", "7 Rue des Lilas", "Tue-Sun 6:30-13:30, 16:00-19:30"),
    ("Librairie Mediterran\u00e9e", "21 Cours Jean Jaur\u00e8s", "Mon-Sat 9:30-19:00"),
]
CITY_BY_COUNTRY = {"FR": "Paris", "BE": "Bruxelles", "LU": "Luxembourg", "ES": "Madrid",
                   "NL": "Amsterdam", "DE": "Berlin", "PT": "Lisboa", "IT": "Palermo"}


def get_relay_points(country: str, postcode: str):
    country = (country or "").upper()
    if country not in MONDIAL_RELAY_COUNTRIES:
        return []
    city = CITY_BY_COUNTRY.get(country, "")
    pc = (postcode or "00000").strip()
    points = []
    for i, (name, addr, hours) in enumerate(_RELAY_TEMPLATES):
        points.append({
            "id": f"{country}-{pc}-{1000 + i}",
            "name": name,
            "address": addr,
            "city": city,
            "postcode": pc,
            "country": country,
            "hours": hours,
            "distance_m": 180 + i * 220,
            "lat": 0.0, "lng": 0.0,
        })
    return points


def alcohol_blocked(country: str) -> bool:
    return (country or "").upper() in ALCOHOL_RESTRICTED_COUNTRIES
