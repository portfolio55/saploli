# Spécifications fonctionnelles — V1

## 1. Internationalisation
- 5 langues (IT défaut, EN/FR/DE/ES). UI traduite via dictionnaires (`/app/frontend/src/i18n/translations.js`).
- Noms de catégories traduits (config backend). **Noms produits = italien**. **Descriptions = traduites à la volée** (LLM gpt-4o-mini via clé Emergent), mises en cache dans Mongo (`translations`).
- Détection auto (IP via ip-api + repli Accept-Language) → langue + devise ; **switch manuel** dans la barre utilitaire (persisté en `localStorage`).

## 2. Multi-devises
- Base **EUR** ; taux dans Mongo (`fx_rates`, seedés, rafraîchissables via `POST /api/fx/refresh` → open.er-api.com).
- Conversion + formatage côté client via `Intl.NumberFormat` (EUR/USD/GBP/CHF).

## 3. Catalogue & recherche
- `GET /api/products` : filtres `category, subcategory, q, min_price, max_price, certs, dietary, region, in_stock, sort, page`.
- Facettes calculées (certifications, régime, sous-catégorie, région, min/max prix).
- Attributs **dérivés du texte produit réel** : BIO, DOP/IGP, sans gluten, vegan, sans lactose, région (Etna, Marsala, Pantelleria, Modica, Belìce…), is_alcohol, poids estimé.

## 4. Transport & Mondial Relay
- `GET /api/config` → liste pays (zone, franco, éligibilité Mondial Relay, devise).
- `POST /api/checkout/quote` → transporteurs disponibles + tarifs : **Mondial Relay (point relais)**, Standard (Poste), Express (UPS/DHL). Franco de port par pays.
- `POST /api/relay-points {country, postcode}` → liste de points relais (**MOCKÉS**, schéma réaliste : id, nom, adresse, horaires, distance). **Brancher l'API Mondial Relay réelle** : remplacer `commerce.get_relay_points` + ajouter clé enseigne/marque dans `.env`.
- Restrictions : alcool bloqué vers pays restreints (ex. US) → message dynamique au checkout.

## 5. TVA (intracommunautaire)
- B2C : TVA du **pays de destination** (UE). Hors-UE (GB/CH/US) : **zéro-taux export** (mention droits de douane).
- B2B : n° de TVA UE valide + livraison hors pays vendeur (IT) → **reverse charge (0%)**.
- Validation n° TVA : format (préfixe pays + corps). **À brancher** : VIES temps réel.

## 6. Paiements
| Méthode | Statut V1 | Détail |
|---|---|---|
| **Stripe** | RÉEL en mode TEST | `emergentintegrations` (clé `sk_test_emergent`). Session hébergée (redirection), montant **recalculé serveur**, statut via polling `GET /api/payments/stripe/status/{session_id}` + webhook `POST /api/webhook/stripe`. Carte test `4242 4242 4242 4242`. |
| **PayPal** | **DÉMO SIMULÉE** | `create-order` → `capture` marque la commande payée (sans PayPal réel). **À remplacer** par sandbox/prod (CLIENT_ID/SECRET) puis flow Orders v2. |
| Klarna/Scalapay | V2 | Affichage prévu pour pays éligibles. |

### Flux de commande
`POST /api/orders` (recalcul prix serveur, blocage si relais requis manquant ou alcool restreint) → `status=pending_payment` → paiement → `status=paid` + **n° de suivi** généré.

## 7. Compte client
- JWT (bcrypt). `register/login/me`, `account/orders`, adresses CRUD. Compte test seedé.

## 8. SEO / Analytics
- hreflang + canonical par page (composant `Meta`), JSON-LD Product/Organization, `/api/sitemap.xml` multilingue.
- **À brancher** : GA4/Matomo (ID dans `.env` front), Google Places (autocomplete adresse).

## 9. Points à brancher en production (récapitulatif)
1. Clés Stripe **prod** + PayPal **sandbox/prod**. 2. **API Mondial Relay** réelle (points + étiquettes + tracking). 3. **VIES** (validation TVA). 4. **Google Places** (autocomplete). 5. GA4/Matomo. 6. SMTP (emails transactionnels). 7. SSR/prerender pour SEO maximal.
