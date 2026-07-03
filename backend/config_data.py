"""Static configuration: languages, currencies, categories, countries, VAT, shipping zones.
This is the single source of truth for i18n/commerce configuration.
"""

LANGUAGES = [
    {"code": "it", "label": "Italiano", "flag": "\U0001F1EE\U0001F1F9"},
    {"code": "en", "label": "English", "flag": "\U0001F1EC\U0001F1E7"},
    {"code": "fr", "label": "Fran\u00e7ais", "flag": "\U0001F1EB\U0001F1F7"},
    {"code": "de", "label": "Deutsch", "flag": "\U0001F1E9\U0001F1EA"},
    {"code": "es", "label": "Espa\u00f1ol", "flag": "\U0001F1EA\U0001F1F8"},
]
LANG_CODES = [l["code"] for l in LANGUAGES]
DEFAULT_LANG = "it"

CURRENCIES = [
    {"code": "EUR", "symbol": "\u20ac", "position": "before"},
    {"code": "USD", "symbol": "$", "position": "before"},
    {"code": "GBP", "symbol": "\u00a3", "position": "before"},
    {"code": "CHF", "symbol": "CHF", "position": "before"},
]
CURRENCY_CODES = [c["code"] for c in CURRENCIES]
DEFAULT_CURRENCY = "EUR"

# Default FX rates (EUR base). Seeded into Mongo, refreshable later via real FX API.
DEFAULT_FX_RATES = {"EUR": 1.0, "USD": 1.08, "GBP": 0.85, "CHF": 0.96}

# 8 main categories (Italian Type from CSV) -> slug + translated display names
CATEGORIES = [
    {
        "slug": "vini-birre-liquori", "it_type": "Vini, Birre e Liquori",
        "icon": "Wine",
        "names": {"it": "Vini, Birre e Liquori", "en": "Wines, Beers & Spirits",
                   "fr": "Vins, Bi\u00e8res & Spiritueux", "de": "Weine, Biere & Spirituosen",
                   "es": "Vinos, Cervezas y Licores"},
        "subcategories": ["Vini Bianchi", "Vini Rossi", "Vini Rosati", "Vini Spumanti",
                           "Vini Dolci e Liquorosi", "Bottiglie Magnum", "Grappe", "Amari",
                           "Liquori e Rosoli", "Birre Siciliane"],
    },
    {
        "slug": "olio-di-oliva", "it_type": "Olio di Oliva", "icon": "Droplet",
        "names": {"it": "Olio di Oliva", "en": "Olive Oil", "fr": "Huile d'Olive",
                   "de": "Oliven\u00f6l", "es": "Aceite de Oliva"},
        "subcategories": ["Olio EVO", "Olio Aromatizzato"],
    },
    {
        "slug": "gastronomia", "it_type": "Gastronomia", "icon": "UtensilsCrossed",
        "names": {"it": "Gastronomia", "en": "Gourmet & Deli", "fr": "\u00c9picerie Fine",
                   "de": "Feinkost", "es": "Gastronom\u00eda"},
        "subcategories": ["Olive", "Antipasti e Contorni", "Sale e Spezie",
                           "Conserve e Sott'Olio", "Prodotti Ittici", "Pesti e Pat\u00e8",
                           "Sughi Pronti e Condimenti", "Aceti"],
    },
    {
        "slug": "dolci-e-marmellate", "it_type": "Dolci e Marmellate", "icon": "Cookie",
        "names": {"it": "Dolci e Marmellate", "en": "Sweets & Jams", "fr": "Douceurs & Confitures",
                   "de": "S\u00fc\u00dfes & Marmeladen", "es": "Dulces y Mermeladas"},
        "subcategories": ["Cioccolato di Modica", "Confetture e Marmellate", "Creme Spalmabili",
                           "Miele Siciliano", "Gelatine e Composte"],
    },
    {
        "slug": "forno-pasta-e-farine", "it_type": "Forno Pasta e Farine", "icon": "Wheat",
        "names": {"it": "Forno, Pasta e Farine", "en": "Bakery, Pasta & Flours",
                   "fr": "Boulangerie, P\u00e2tes & Farines", "de": "Backwaren, Pasta & Mehl",
                   "es": "Horno, Pasta y Harinas"},
        "subcategories": ["Pasta di Semola", "Grani Antichi", "Farine", "Dolci e Biscotti",
                           "Paste di Mandorla", "Frutta Secca e Legumi"],
    },
    {
        "slug": "formaggi-e-salumi", "it_type": "Formaggi e Salumi", "icon": "Beef",
        "names": {"it": "Formaggi e Salumi", "en": "Cheese & Cured Meats",
                   "fr": "Fromages & Charcuterie", "de": "K\u00e4se & Wurstwaren",
                   "es": "Quesos y Embutidos"},
        "subcategories": ["Formaggi Siciliani", "Salumi e Insaccati"],
    },
    {
        "slug": "artigianato-locale", "it_type": "Artigianato Locale", "icon": "Palette",
        "names": {"it": "Artigianato Locale", "en": "Local Crafts", "fr": "Artisanat Local",
                   "de": "Lokales Handwerk", "es": "Artesan\u00eda Local"},
        "subcategories": ["Cosmetica Siciliana", "Ceramica"],
    },
    {
        "slug": "confezioni-regalo", "it_type": "Confezioni Regalo", "icon": "Gift",
        "names": {"it": "Confezioni Regalo", "en": "Gift Boxes", "fr": "Coffrets Cadeaux",
                   "de": "Geschenkboxen", "es": "Cajas Regalo"},
        "subcategories": ["Ceste Natalizie", "Box Degustazione"],
    },
]
TYPE_TO_SLUG = {c["it_type"]: c["slug"] for c in CATEGORIES}

# EU member states (for intra-community VAT logic). Seller country = IT.
SELLER_COUNTRY = "IT"
EU_COUNTRIES = {"AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
                "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
                "SI", "ES", "SE"}

# Mondial Relay eligible countries (primary network)
MONDIAL_RELAY_COUNTRIES = {"FR", "BE", "LU", "ES", "NL", "DE", "PT", "IT"}

# Alcohol shipping restrictions (cannot ship wine/spirits to these countries here)
ALCOHOL_RESTRICTED_COUNTRIES = {"US"}

# Country catalogue: name, standard VAT rate (decimal), shipping zone, free-shipping threshold (EUR), suggested currency
COUNTRIES = {
    "IT": {"name": "Italia", "vat": 0.22, "zone": "domestic", "free": 59, "currency": "EUR"},
    "FR": {"name": "France", "vat": 0.20, "zone": "eu_relay", "free": 79, "currency": "EUR"},
    "BE": {"name": "Belgique", "vat": 0.21, "zone": "eu_relay", "free": 79, "currency": "EUR"},
    "LU": {"name": "Luxembourg", "vat": 0.17, "zone": "eu_relay", "free": 79, "currency": "EUR"},
    "ES": {"name": "Espa\u00f1a", "vat": 0.21, "zone": "eu_relay", "free": 89, "currency": "EUR"},
    "NL": {"name": "Nederland", "vat": 0.21, "zone": "eu_relay", "free": 89, "currency": "EUR"},
    "DE": {"name": "Deutschland", "vat": 0.19, "zone": "eu_relay", "free": 89, "currency": "EUR"},
    "PT": {"name": "Portugal", "vat": 0.23, "zone": "eu_relay", "free": 89, "currency": "EUR"},
    "AT": {"name": "\u00d6sterreich", "vat": 0.20, "zone": "eu_std", "free": 99, "currency": "EUR"},
    "IE": {"name": "Ireland", "vat": 0.23, "zone": "eu_std", "free": 99, "currency": "EUR"},
    "GB": {"name": "United Kingdom", "vat": 0.0, "zone": "uk", "free": 120, "currency": "GBP"},
    "CH": {"name": "Schweiz", "vat": 0.0, "zone": "ch", "free": 120, "currency": "CHF"},
    "US": {"name": "United States", "vat": 0.0, "zone": "world", "free": 200, "currency": "USD"},
}
DEFAULT_COUNTRY = "IT"

# Currency suggestion by language (used for auto-detection fallback)
LANG_TO_CURRENCY = {"it": "EUR", "fr": "EUR", "de": "EUR", "es": "EUR", "en": "GBP"}
