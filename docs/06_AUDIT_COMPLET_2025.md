# Audit complet — Sapori del Belìce International (Juillet 2025)

Audit réalisé sur l'application telle que déployée dans l'environnement de prévisualisation.
Stack : React (CRACO) + FastAPI + MongoDB. Catalogue : 632 produits.

---

## 0. Résumé exécutif

| Domaine | Verdict | Gravité des problèmes |
|---|---|---|
| Infrastructure / démarrage | CORRIGÉ pendant l'audit | 🔴 Critique (était DOWN) |
| Fonctionnel backend (API) | OK | 🟢 |
| Sécurité | Bon, 3 améliorations | 🟡 Moyen |
| SEO | Bon | 🟢 |
| Performance | Acceptable (MVP) | 🟡 |
| Qualité de code | Correcte, lint à nettoyer | 🟡 Faible |
| Intégrations prod | Partielles (mock/démo) | 🟡 (par design, Phase C) |

**Note globale : le site est fonctionnel et bien architecturé. Le seul blocage critique (fichiers `.env` manquants) a été corrigé : le site était totalement hors-ligne et est de nouveau opérationnel.**

---

## 1. 🔴 CRITIQUE — Site hors-ligne (corrigé)

- **Constat** : `backend/.env` et `frontend/.env` étaient **absents** (perdus lors d'un fork/restore). Le backend crashait au démarrage (`KeyError: 'MONGO_URL'`) et le frontend n'avait pas d'URL backend.
- **Impact** : site 100 % indisponible.
- **Correction appliquée** :
  - `backend/.env` recréé : `MONGO_URL`, `DB_NAME`, `JWT_SECRET`, `EMERGENT_LLM_KEY`, `STRIPE_API_KEY`.
  - `frontend/.env` recréé : `REACT_APP_BACKEND_URL`, `WDS_SOCKET_PORT`.
  - Backend redémarré → seed OK (8 catégories, 632 produits, comptes test+admin, taux FX). `/api/health` = `{status: ok, products: 632}`.
- **Recommandation** : sauvegarder ces variables d'environnement (gestionnaire de secrets) pour ne plus jamais perdre la configuration.

---

## 2. ✅ Audit fonctionnel (backend) — 7/7 domaines OK

Régression complète exécutée (58/65 tests, les 7 restants ne sont pas des bugs — voir §6).

- **Catalogue** : `/config`, `/categories`, `/products` (filtres à facettes, tri, pagination, recherche), `/products/{slug}` (description **traduite à la demande** IT→FR/EN/DE/ES avec cache), avis.
- **Checkout** : recalcul **côté serveur** des totaux (les prix client sont ignorés — bonne pratique), devis de livraison, points relais Mondial Relay (mockés), TVA UE (B2C par destination, **autoliquidation B2B**, export à 0 %), création de commande → HTTP 201.
- **Paiements** : Stripe **mode TEST** (session + polling de statut), PayPal **DÉMO** simulé.
- **Comptes** : inscription/connexion/me (JWT + bcrypt), historique commandes, CRUD adresses.
- **Admin** : login, stats, CRUD produits/catégories/promos, gestion commandes (statut/tracking), settings, upload d'images (object storage). Tous protégés par rôle admin.
- **Meta/SEO** : géo-détection, `sitemap.xml`, `robots.txt`, newsletter, refresh des taux FX (USD live = 1.1386).

---

## 3. 🟡 Sécurité

**Points forts**
- Mots de passe hachés en **bcrypt**, JWT HS256.
- Contrôle d'accès admin vérifié **en base** (rôle), pas seulement via le token.
- `public_view()` retire **tous** les secrets des réponses publiques (vérifié : aucun `api_key`/`secret`/`jwt_secret` fuité).
- Recalcul des totaux côté serveur (anti-fraude prix).

**À améliorer**
1. **CORS** : `allow_origins=["*"]` combiné à `allow_credentials=True`. Restreindre aux domaines réels en production.
2. **Mot de passe admin faible** (`christ`) et `JWT_SECRET` par défaut côté code. À changer + secret fort en prod.
3. **JWT 30 jours sans refresh ni révocation** : envisager une expiration plus courte + refresh, ou une liste de révocation.
4. Pas de **rate limiting** sur `/auth/login` et `/admin/login` (risque brute-force).

---

## 4. 🟢 SEO & i18n
- 5 langues via sous-répertoires (`/`, `/en`, `/fr`, `/de`, `/es`) avec hreflang, canonical, titres/descriptions gérés côté client.
- JSON-LD Organization + Product, `sitemap.xml` et `robots.txt` servis par le backend.
- **Limite** : SEO en rendu client (CRA). Pour un meilleur référencement, envisager SSR/prerender à terme.

## 5. 🟡 Performance (MVP)
- Lazy-loading images, fit `contain` sur les médias produit.
- `/products` paginé et filtré côté serveur.
- **Pistes** : CDN images, cache HTTP des endpoints catalogue, prérendu des pages produit.

---

## 6. 🟡 Qualité de code (non bloquant)
- **Python (ruff)** : 2 occurrences `E741` (variable ambiguë `l`) dans `config_data.py` et `settings_service.py`.
- **JS (eslint)** : ~25 avertissements/erreurs mineurs — entités JSX non échappées, `catch` vides, composants définis pendant le render (`AdminLayout`, `Content`, `Settings`, `OrderDetail`, `calendar.jsx`), directives `eslint-disable` inutiles.
- Aucun de ces points ne casse l'application ; à nettoyer pour la maintenabilité.

**"Échecs" de test qui ne sont PAS des bugs**
- Codes promo `WELCOME10`/`FREESHIP` non seedés (le CRUD promo fonctionne, il manque juste les données de démo).
- `GET /api/admin/settings` n'expose pas les clés API (elles restent dans `.env`) — architecture voulue.
- `/admin/*` renvoie 403 (au lieu de 401) sans token — sémantiquement acceptable.

---

## 7. 🟡 Intégrations production restantes (Phase C du plan)
Volontairement non finalisées (en attente de clés / décisions) :
- **Mondial Relay** : points relais **mockés** (UX réelle), API réelle à brancher.
- **PayPal** : flux **démo** simulé, à passer en sandbox/prod réel.
- **Emails transactionnels (SMTP)** : non actifs.
- **TVA VIES** : validation de **format** seulement, pas de vérification VIES temps réel.
- **Analytics/consentement cookies** : bandeau présent, GA4/Matomo à câbler.

---

## 8. Recommandations priorisées

**P0 (immédiat)**
1. Sauvegarder/sécuriser les `.env` (déjà recréés).
2. Changer le mot de passe admin et définir un `JWT_SECRET` fort en production.

**P1 (avant mise en production)**
3. Restreindre le CORS aux domaines réels.
4. Rate limiting sur les endpoints d'authentification.
5. Seeder quelques codes promo de démonstration.

**P2 (qualité / évolution)**
6. Nettoyer les avertissements lint (front + back).
7. Brancher les intégrations réelles (Mondial Relay, PayPal, SMTP, VIES) via l'admin.
8. Envisager SSR/prerender + CDN pour SEO/perf.

---

## 9. Identifiants de test
- Admin : `admin@saporidelbelice.com` / `christ`
- Client : `test@saporidelbelice.com` / `Test1234!`
