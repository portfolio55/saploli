# Architecture technique — Sapori del Belìce International (V1)

## 1. Choix de la stack & justification
Le brief demandait d'argumenter le choix (WooCommerce international vs Shopify Plus vs Medusa vs sur-mesure).

**Décision : application sur-mesure FARM (FastAPI + React + MongoDB).**

| Option | Avantages | Pourquoi écartée pour ce besoin |
|---|---|---|
| Rester WooCommerce + plugins i18n (WPML, Aelia) | Familier | Empilement de plugins payants, perfs et maintenance lourdes, contrôle limité du tunnel/relais |
| Shopify Plus | Hébergé, robuste | Coût élevé, checkout & TVA intra-UE/relais contraints par la plateforme, lock-in |
| Medusa.js | Headless open-source | Pertinent, mais courbe d'intégration plus longue pour cette V1 |
| **Sur-mesure FARM** | **Contrôle total i18n/devises/TVA/relais/checkout, perfs, pas de lock-in** | — |

## 2. Vue d'ensemble
```
React 19 (SPA, Tailwind + shadcn/ui)  ──HTTPS /api──>  FastAPI (Python)  ──>  MongoDB
        │  i18n (5 langues, URL /xx/)                   │  moteur TVA / shipping / FX
        │  multi-devise (FX client)                      │  traduction LLM (cache)
        └─ Stripe (redirect) / PayPal (demo)             └─ Stripe (emergentintegrations)
```

## 3. Backend (modules)
- `server.py` — app FastAPI, CORS, montage des routers, seeding au démarrage.
- `config_data.py` — langues, devises, **8 catégories** (+ noms traduits), pays (TVA, zone, franco, devise), pays Mondial Relay, restrictions alcool, UE.
- `commerce.py` — estimation poids, inférence attributs (BIO/DOP-IGP/régime/région/alcool) à partir du **texte produit réel**, conversion FX, **moteur TVA**, devis transport multi-transporteurs, **points relais Mondial Relay (mockés)**, validation n° TVA (format VIES à brancher).
- `translation_service.py` — traduction IT→EN/FR/DE/ES via clé LLM Emergent (gpt-4o-mini), **cache MongoDB** (upsert idempotent).
- `seed_catalog.py` — import idempotent du CSV (632 produits) → Mongo, + catégories + FX + compte test.
- `routes_catalog.py` — /config, /categories, /products (facettes), /products/{slug} (desc. traduite), reviews.
- `routes_checkout.py` — /checkout/quote, /relay-points, /vat/validate, /orders, paiements **Stripe (test réel)** + **PayPal (demo)** + webhook.
- `routes_auth.py` — register/login (JWT bcrypt), /auth/me, /account/orders, adresses CRUD.
- `routes_meta.py` — /geo/detect, /newsletter, /fx/refresh, /sitemap.xml, /robots.txt.

### Collections MongoDB
`products, categories, orders, customers, reviews, translations, fx_rates, payment_transactions, newsletter`.

## 4. Frontend
- **Routing multilingue par sous-répertoires** : `/` (IT), `/en`, `/fr`, `/de`, `/es` (composant `LangRoutes`).
- Contexts : `ConfigProvider` (config globale), `CurrencyProvider` (FX + Intl), `I18nProvider` (dictionnaires 5 langues + helpers `LangLink`/`useLangNavigate`/`useSwitchLanguage`), `AuthProvider` (JWT), `CartProvider` (localStorage).
- Design system : tokens HSL sicilien (terracotta/olive/citrus/mer), polices **Gloock** (titres) + **Figtree** (texte), composants shadcn/ui.
- SEO client : composant `Meta` (title/description/canonical/**hreflang**/JSON-LD Product & Organization).

## 5. Recommandation de mise en production (SEO/perf)
- Pour un SEO maximal (rendu côté serveur des balises/hreflang), prévoir une migration **Next.js (SSR/SSG)** ou un **prerender** ; la V1 gère les balises côté client + `/api/sitemap.xml`.
- Domaine : `saporidelbelice.com` avec sous-répertoires `/en/ /fr/ /de/ /es/` (recommandé vs sous-domaines : meilleure consolidation de l'autorité de domaine, gestion hreflang simple).
- Images : servies via CDN, formats WebP, `loading="lazy"` (déjà en place côté front).

## 6. Sécurité & conformité
- JWT (HS256) + bcrypt. Montants **recalculés côté serveur** (jamais le client).
- Paiements : Stripe redirection (PCI déléguée), conformité DSP2/3DS via Stripe ; PayPal à brancher.
- RGPD : bandeau cookies multilingue + gestion des préférences (technique/analytique/marketing).
