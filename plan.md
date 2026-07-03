# plan.md — Sapori del Belìce International (FARM) Rebuild Plan (UPDATED — V1 COMPLETE + Admin/Production Roadmap)

## 1) Objectives
- Deliver a **V1 international e-commerce** (FastAPI + React + MongoDB) that is **better than the current WooCommerce site** in UX, performance baseline, and SEO fundamentals.
- Use the provided **Shopify CSV** as the **catalog source of truth** (currently **632 products**) and preserve Woo taxonomy (categories/subcategories).
- Implement V1 scope (DONE): **i18n (IT/EN/FR/DE/ES)**, **multi-currency (EUR/USD/GBP/CHF)**, **cart + one-page checkout**, **Mondial Relay relay-point selection (MOCKED data, real UX flow)**, **Stripe REAL test mode**, **PayPal DEMO simulated**, **EU VAT (B2C by destination + B2B reverse charge w/ VAT format validation + export zero-rated)**, **customer area (orders/addresses/tracking)**.
- Produce deliverable docs (DONE) in **/app/docs**: **01_AUDIT_REPORT.md, 02_ARCHITECTURE.md, 03_SITEMAP.md, 04_FUNCTIONAL_SPECS.md, 05_QA_CHECKLIST.md**.
- New primary objective (NOW): build a **portable, production-ready admin back-office** so the owner can manage **products, orders, promo codes, site content, and integration settings** from the UI. All configuration must be stored in **MongoDB** so deployments are **portable** (no hardcoded env-only config in the app).
- Clarify remaining work: 
  - **Phase A:** Admin Back-office (IN PROGRESS)
  - **Phase B:** Storefront conversion features (promo codes, free-shipping bar, cross-sell)
  - **Phase C:** Production wiring (Mondial Relay real, PayPal real, SMTP emails, VIES VAT) — credentials entered via Admin Settings
  - Catalog merge when the full product file arrives

---

## 2) Implementation Steps

### Phase 1 — Core POC (isolation-first; do not proceed until green) ✅ COMPLETED
**Goal:** prove the hardest integrations/logic end-to-end with minimal code.

1) **Web research / playbooks (best practices)** ✅
   - Stripe: emergentintegrations Stripe Checkout + status polling + webhook.
   - PayPal: planned sandbox flow; implemented DEMO simulated flow (waiting for creds).
   - Mondial Relay: relay selection UX; implemented mocked points with realistic schema.
   - EU VAT: destination-based VAT + reverse charge rules.

2) **POC-A: Catalog import + search-ready model (no UI)** ✅
   - Importer: Shopify CSV → Mongo.
   - Confirmed: slugs/handles, SEO fields, image URLs, HTML descriptions stored.
   - Result: **632 products**.

3) **POC-B: LLM translation (on-demand) with caching (no UI)** ✅
   - IT→EN/FR/DE/ES translations via Emergent LLM key.
   - Mongo cache with idempotent upsert.
   - Fixed: translation-cache race condition on concurrent requests.

4) **POC-C: Currency engine (no UI)** ✅
   - Seed FX rates (EUR base) + deterministic conversion/rounding.

5) **POC-D: Checkout core (mock shipping + payment flow in test)** ✅
   - Compute totals: items + shipping + VAT.
   - Mondial Relay points mocked but realistic (postcode search → list → select).
   - Stripe: **REAL test checkout session** creation + webhook endpoint.
   - PayPal: **DEMO simulated** create-order → capture marking order paid.

**Exit criteria (Phase 1):** one command runs each POC and prints PASS with sample outputs + persisted DB records. ✅ Achieved

User stories (Phase 1) ✅
1. Import the full 632-product catalog into Mongo without data loss.
2. View a product description translated to my language and cached.
3. See prices converted to my currency with correct rounding.
4. Choose a Mondial Relay pickup point and keep that selection.
5. Complete a test payment flow and reach order confirmation state.

---

### Phase 2 — V1 App Development (build around proven core) ✅ COMPLETED
**Goal:** deliver a working international storefront + checkout UX.

1) **Backend (FastAPI) MVP** ✅
   - Seeding: categories, FX rates, test customer, products (632) from CSV.
   - Commerce engines:
     - Weight estimation (title parsing + category defaults)
     - Attribute inference (BIO/DOP-IGP, dietary flags, region, alcohol)
     - Shipping quotes with free thresholds per country/zone
     - Mondial Relay mocked relay points (ready to wire real API)
     - VAT (EU B2C destination VAT, B2B reverse charge via VAT format validation, export zero-rated)
   - APIs:
     - Catalog: /config, /categories, /products (facets), /products/{slug} (on-demand translated description), /reviews
     - Checkout: quote, relay points, VAT validate, create order
     - Payments: Stripe (test) create-session + status + webhook; PayPal demo create/capture
     - Auth/account: register/login/me, orders list, addresses CRUD
     - Meta: geo-detect, sitemap.xml, robots.txt, newsletter, fx refresh
   - Minor improvement: order creation now returns HTTP **201**.

2) **Frontend (React) MVP (Sicilian-inspired UI)** ✅
   - Design system implemented (Gloock + Figtree, Sicilian palette, maiolica accents).
   - Routing: language subdirectories: **IT** `/`, **EN** `/en`, **FR** `/fr`, **DE** `/de`, **ES** `/es`.
   - Global: mega-menu categories/subcategories, search, cart drawer, cookie consent, footer, currency/language switchers.
   - Pages:
     - Home (categories + featured + story)
     - Shop/PLP (facets, sort, pagination) — fixed infinite refetch loop
     - PDP (zoom, certifications badges, translated description, reviews, related)
     - Cart (page + drawer)
     - One-page Checkout (shipping, Mondial Relay picker, VAT + totals, Stripe/PayPal)
     - Order Success (Stripe status polling + PayPal demo)
     - Auth (login/register), Account (orders, addresses)
     - 7 localized legal pages + contact
   - i18n: professional UI dictionaries across 5 languages.
   - Fixed: i18n initialization from URL to avoid language race on first render.

3) **Checkout UX (V1 complete)** ✅
   - Country selector, carrier selection, Mondial Relay modal (search postcode → select point → confirm).
   - Server-side recomputation of totals (security: never trust client prices).
   - VAT breakdown: B2C VAT rate, B2B reverse charge messaging, export zero-rated note.

4) **SEO + performance baseline** ✅
   - Client-side SEO head management: title, description, canonical, hreflang.
   - JSON-LD: Organization + Product.
   - Sitemap + robots served from backend.
   - Image lazy-loading + contain-fit product media.

5) **End-to-end testing round #1** ✅
   - Testing agent: **backend 36/36 passed**, frontend flows pass.
   - Fixed issues found during testing:
     - Checkout CField definition issue
     - Shop infinite-loop refetch
     - Translation cache race

User stories (Phase 2) ✅
1. International visitor lands on right language/currency and can change them.
2. Shopper browses categories/subcategories and filters products quickly.
3. Product descriptions are translated while names remain Italian.
4. FR/BE/LU/ES (and other eligible) can choose Mondial Relay and select a pickup point.
5. Logged-in customer sees past orders, addresses, and tracking.

---

### Phase 3 — Audit deliverables + parity verification + hardening ✅ COMPLETED
**Goal:** ensure nothing from old site is missed; ship audit report + QA.

1) **Full crawl + audit doc** ✅
   - Delivered: `/app/docs/01_AUDIT_REPORT.md`

2) **Architecture + functional specs + sitemap** ✅
   - Delivered:
     - `/app/docs/02_ARCHITECTURE.md`
     - `/app/docs/03_SITEMAP.md`
     - `/app/docs/04_FUNCTIONAL_SPECS.md`

3) **QA & regression** ✅
   - Delivered: `/app/docs/05_QA_CHECKLIST.md`

User stories (Phase 3) ✅
1. Owner verifies every important page/feature from old site is accounted for.
2. Marketer validates hreflang/canonicals/sitemaps.
3. Support can troubleshoot order/payment states.
4. Compliance reviewer verifies GDPR/cookies/legal pages exist per language.
5. Ops can simulate shipping/VAT scenarios and confirm totals.

---

### Hotfix — React crash with browser auto-translate (Chrome/Google Translate) ✅ COMPLETED
**Symptom:** On Checkout, selecting a country or a Mondial Relay point crashed the app with
`NotFoundError: Failed to execute 'removeChild' on 'Node'`. Root cause: Google Translate wraps
text nodes in `<font>` tags, desyncing React's virtual DOM from the real DOM.
**Fix:** Patched `Node.prototype.removeChild` and `Node.prototype.insertBefore` in
`/app/frontend/src/index.js` to no-op gracefully when the node is not a child of the parent
(canonical React issue #11538 workaround). Normal DOM ops preserved. Verified via Playwright and
`testing_agent_v3` regression run.

### Hotfix — Remove “Made with Emergent” badge ✅ COMPLETED
- Removed the `#emergent-badge` anchor from `/app/frontend/public/index.html` and restarted frontend.

---

### Phase A — Admin Back-office (portable, DB-driven) 🟡 IN PROGRESS
**Goal:** Provide a complete admin area to manage products/content/settings and to make the platform portable across deployments.

**Admin credentials (seeded):** `admin@saporidelbelice.com` / `christ` (to be changed later from admin UI).

#### A1) Backend — Admin foundation
- **Add role-based auth**
  - Extend customer schema to include `role` (e.g. `customer`, `admin`).
  - Ensure admin-only endpoints require admin role.
  - Add seeding of the admin account on startup.
- **New collections**
  - `settings` (single doc or keyed docs): site content + public configs + integration secrets (stored, but never exposed publicly)
  - `promo_codes`
  - `files` (uploaded file metadata with `storage_path`, `content_type`, `size`, `is_deleted`)
- **Storage service for uploads**
  - `storage_service.py` using Emergent Object Storage (init/put/get) keyed by `EMERGENT_LLM_KEY`.
  - Enforce file size + content-type validation (jpg/png/webp).
- **File serving**
  - Add `GET /api/files/{path:path}` to stream stored images.
  - Images for storefront are public; optionally protect admin-only assets later.

#### A2) Backend — Admin API (`routes_admin.py` with `/api/admin/*`)
- Admin Auth
  - `POST /api/admin/login` (separate token or reuse JWT with admin claim)
  - Optional: `GET /api/admin/me`
- Dashboard stats
  - Orders counts, revenue (EUR), pending payment, paid, top products.
- Products CRUD
  - Create/edit/delete products, stock, pricing, categories/subcategories, certifications/dietary/region, alcohol flag.
  - Image management: upload + reorder + set primary.
- Categories CRUD
  - Manage categories & subcategories ordering and names.
- Orders management
  - View orders, change status (paid/fulfilled/shipped), update tracking number, update relay info.
- Promo codes CRUD
  - Percent / fixed / free shipping, validity window, min cart, usage limits.
- Site content management
  - Announcement bar, homepage hero blocks, “Notre histoire”, trust badges content.
- Settings (integrations)
  - Forms to store credentials and config for: Stripe, PayPal, Mondial Relay, SMTP, VIES.
  - Ensure secrets are stored in `settings` and never returned by public APIs.

#### A3) Backend — Public site config sourced from DB
- Extend `GET /api/config` or add `GET /api/site`
  - Provide **public** settings only (announcement bar text, free-shipping threshold, homepage content) 
  - Never include secret keys.
- Seed default settings doc
  - Default free-shipping threshold
  - Default announcement bar off
  - Default story content

#### A4) Frontend — Admin module (`src/admin/*`), route `/admin/*`
- **Routing**
  - Add `/admin/*` routes **outside language routes** in `App.js`.
- **Auth**
  - `AdminAuthProvider` + `adminApi` (token stored as `sdb_admin_token`).
- **Admin UI**
  - AdminLayout: sidebar navigation; brand-consistent UI (terracotta/sand palette, Gloock+Figtree).
  - Pages:
    - Admin Login
    - Dashboard
    - Products list + editor (image upload)
    - Orders list + order detail
    - Categories
    - Promo codes
    - Content (announcement/hero/story)
    - Settings (Mondial Relay/PayPal/SMTP/Stripe/VIES + free shipping threshold)

**Exit criteria (Phase A):**
- Admin can log in and perform CRUD on products/categories/promo codes/content/settings.
- Images can be uploaded and displayed in storefront.
- All editable config persists in MongoDB and survives redeploy to another host.

---

### Phase B — Storefront conversion features 🟡 PENDING (after Phase A)
**Goal:** Increase conversion and average basket with admin-driven controls.

1) **Promo codes in checkout**
- Backend: apply promo code in `/checkout/quote` and persist applied code in `/orders`.
- Support: `percent`, `fixed_amount`, `free_shipping`.
- Constraints: validity dates, minimum subtotal, usage limit.

2) **Free-shipping announcement bar**
- Frontend: global announcement bar visible across site.
- Driven by DB `settings` (language-aware text) and threshold.

3) **Cross-sell / “Souvent achetés ensemble”**
- MVP rule-based: same category/subcategory or admin-defined associations.
- Surface on PDP + cart drawer.

4) **Consume public site content from DB settings**
- Homepage hero content, story blocks, trust badges shown on storefront.

**Exit criteria (Phase B):**
- Promo codes usable end-to-end.
- Free shipping bar editable via admin and visible on storefront.
- Cross-sell module visible and measurable.

---

### Phase C — Production wiring (real integrations via Admin Settings) 🟡 PENDING
**Goal:** Replace DEMO/MOCK integrations with real production flows; settings are managed in Admin.

1) **Mondial Relay real API (replace MOCK)**
- Replace `get_relay_points()` with real API call.
- Add label generation + tracking number storage.
- Surface tracking in account.

2) **PayPal sandbox/prod (replace DEMO)**
- Implement real Orders v2 approve/capture + webhooks.

3) **Transactional emails (SMTP)**
- Order confirmation, paid, shipped, delivered.
- SMTP credentials stored in `settings`.

4) **VAT validation (VIES)**
- Replace format-only with VIES validation.

5) **Analytics & compliance**
- GA4/Matomo + cookie-consent gating.

**Exit criteria (Phase C):**
- Real Mondial Relay + PayPal payments in sandbox then production.
- Emails reliably delivered.
- VIES checks active.

---

### Phase 4 — Catalog merge (awaiting user file) 🟡 PENDING
**Goal:** finalize catalog data quality.
- Replace/merge catalog with full file (SKU/stock/weights/variants/allergens/certifications).
- Idempotent importer update strategy (by `slug`/SKU), preserve translations cache when possible.

---

### Phase 5 — V2 backlog (deferred, but planned)
- Blog/recipes (multilingual) + product linking.
- Loyalty program per country.
- B2B/pro area (tier pricing, bulk orders, invoices).
- Back-in-stock notifications.

User stories (Phase 5)
1. Reader browses recipes in their language and adds ingredients to cart.
2. Loyal customer earns and redeems points per country rules.
3. B2B buyer sees negotiated prices and can order in bulk.
4. Shopper subscribes to back-in-stock alerts.
5. Admin manages content/promotions per language.

---

## 3) Next Actions (immediate)
1) **Phase A — Admin Back-office:** implement admin auth + settings + uploads + CRUD modules.
2) **Phase B — Conversion:** promo codes + free-shipping bar + cross-sell.
3) **Phase C — Real integrations:** once keys are entered in Admin Settings, wire Mondial Relay/PayPal/SMTP/VIES.
4) **Catalog merge:** import/merge when full product file arrives.
5) Prepare deploy checklist (domains, HTTPS, env vars, webhooks, backups, CDN).

---

## 4) Success Criteria
- **V1 UX success:** complete purchase flow works reliably on mobile and desktop. ✅
- **Internationalization:** 5 languages, URLs via subdirectories, hreflang present; product descriptions translated on-demand. ✅
- **Commerce correctness:** VAT + shipping totals consistent across countries; server-side total recomputation. ✅
- **Admin portability:** owner can manage products/content/settings from Admin; redeploy anywhere and keep configuration in DB. 🟡
- **Conversion features:** promo codes + free shipping bar + cross-sell shipped and measurable. 🟡
- **Production readiness:** real Mondial Relay + real PayPal + VIES + transactional emails + analytics. 🟡
- **Docs delivered:** all required markdown deliverables present in `/app/docs` and reflect the implementation. ✅
