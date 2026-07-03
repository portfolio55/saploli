# Rapport d'audit — saporidelbelice.com (existant)

> Audit réalisé sur la base d'un crawl du site live et du fichier produits fourni (export Shopify de 632 produits).
> Objectif : recenser l'existant, identifier forces/faiblesses, et servir de checklist de parité pour la reconstruction internationale.

## 1. Synthèse technique détectée
| Élément | Valeur détectée |
|---|---|
| CMS / techno | **WordPress 6.9.4 + WooCommerce 10.7.0** (images sous `/wp-content/uploads/`) |
| Langue | **Italien uniquement** |
| Devise | **EUR uniquement** |
| Zone de livraison | Mondiale (annoncée) |
| Moyens de paiement | **VISA, PayPal, Postepay** |
| SSL | Oui (HTTPS) |
| Contact | +39 375 793 6615 |

## 2. Arborescence & pages
- Accueil, Boutique (catégories WooCommerce), Fiche produit, Panier, Checkout, Compte.
- Pages éditoriales/légales : **L'Azienda** (à propos), **Spedizione e Consegna** (livraison), **FAQ**, **Termini e Condizioni**, **Blog/News**, **Contatti**.
- Taxonomie catégories (déduite du méga-menu live) : Vini (Bianchi/Rossi/Rosati/Spumanti/Dolci/Magnum), Liquori & Distillati (Grappe/Amari/Rosoli), Birre, Olio di Oliva, Gastronomia (Olive, Conserve & Sott'Olio, Sughi, Pesti & Patè, Prodotti Ittici, Sale & Spezie, Aceti), Dolci & Marmellate (Cioccolato di Modica, Miele, Confetture, Creme), Forno/Pasta/Farine (Pasta di Semola, Grani Antichi, Farine, Biscotti), Formaggi & Salumi, Artigianato Locale (Cosmetica, Ceramica), Confezioni Regalo.

## 3. Catalogue produits (croisé avec le fichier fourni)
| Catégorie (Type) | Nb produits |
|---|---|
| Vini, Birre e Liquori | 378 |
| Gastronomia | 91 |
| Forno Pasta e Farine | 91 |
| Dolci e Marmellate | 31 |
| Artigianato Locale | 16 |
| Confezioni Regalo | 12 |
| Formaggi e Salumi | 9 |
| Olio di Oliva | 4 |
| **TOTAL** | **632** |

- Attributs présents dans l'export : Handle, Title (IT), Body HTML (IT), Type, Tags, Variant Price (EUR), Inventory Qty (=100 par défaut), Variant SKU, Image Src, SEO Title, SEO Description.
- **Manques constatés dans la donnée source** : pas de variantes (taille/format), poids = 0 (non renseigné), pas de prix barrés/promos, pas de notes/avis, pas de valeurs nutritionnelles structurées, une seule image par produit.

## 4. Parcours client & UX (constats)
- Tunnel WooCommerce standard : panier → checkout (adresse + livraison + paiement) → confirmation.
- **Pas d'internationalisation** : un visiteur français/allemand/anglais doit lire l'italien et payer en EUR.
- **Pas de sélection de point relais** ni d'estimation de délai par pays.
- Recherche & filtres : basiques (WooCommerce par défaut), pas de facettes régime/certifications.

## 5. SEO & contenu
- Balises SEO Title/Description présentes par produit (réutilisées dans la refonte).
- **Pas de hreflang / pas de multilingue** → perte de trafic international.
- Schema.org limité (thème WooCommerce par défaut).

## 6. Forces / Faiblesses
**Forces** : catalogue riche et authentique (632 réf.), photos produit réelles, identité sicilienne forte, SEO de base par produit.

**Faiblesses (corrigées dans la refonte)** :
1. Mono-langue / mono-devise → marché limité.
2. Pas de point relais ni logistique internationale fine.
3. Pas de gestion TVA intracommunautaire (B2B reverse charge).
4. Filtres/recherche pauvres.
5. Pas de hreflang, structured data limité.
6. Performances WooCommerce (thème + plugins) perfectibles.

## 7. Recommandations → mises en œuvre dans la V1
- i18n 5 langues + 4 devises (auto-détection + switch manuel).
- Mondial Relay (point relais) + transporteurs alternatifs + seuils de franco par pays.
- Moteur TVA (B2C local, B2B reverse-charge, export hors-UE zéro-taux).
- Facettes (catégorie, sous-catégorie, prix, région, certifications BIO/DOP-IGP, régime).
- Descriptions produits traduites à la volée (LLM, mises en cache), noms en italien.
- SEO : hreflang, sitemap multilingue, JSON-LD Product/Organization, canonical.
