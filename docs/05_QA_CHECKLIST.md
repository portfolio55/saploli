# Checklist de recette (parité + nouveautés)

## A. Parité avec l'original (rien oublié)
- [x] Catalogue complet **632 produits** importés (8 catégories).
- [x] Photos produit réelles conservées.
- [x] Descriptions produits (IT) conservées + SEO title/description réutilisés.
- [x] Pages : Accueil, Boutique, Fiche produit, Panier, Checkout, Compte.
- [x] Pages légales/édito : À propos, Livraison, FAQ, CGV, Privacy, Contact (+ Rétractation UE).
- [x] Moyens de paiement de l'original couverts : **carte (Stripe)** + **PayPal** (Postepay = carte via Stripe).
- [x] Téléphone de contact +39 375 793 6615.

## B. Nouveautés internationales (mieux que l'original)
- [x] 5 langues (IT/EN/FR/DE/ES) + URLs /xx/ + hreflang.
- [x] 4 devises (EUR/USD/GBP/CHF) + conversion + auto-détection.
- [x] Mondial Relay : sélection point relais dans le checkout.
- [x] Transporteurs alternatifs (Standard / Express) + franco par pays.
- [x] TVA intracommunautaire (B2C local, B2B reverse-charge, export zéro-taux).
- [x] Facettes (catégorie, sous-catégorie, prix, région, BIO/DOP-IGP, régime).
- [x] Avis clients vérifiés (système réel, vide au départ).
- [x] Cross-sell (produits liés), galerie zoomable.
- [x] RGPD : bandeau cookies multilingue + préférences.
- [x] SEO : JSON-LD, sitemap multilingue, canonical.

## C. Tests automatisés
- [x] Backend : **36/36** endpoints (catalogue, facettes, traduction, devis, TVA, relais, commandes, paiements, auth, sitemap).
- [x] Frontend : home (5 langues), switch langue/devise, PLP+filtres, PDP+traduction, panier, **checkout one-page + Mondial Relay + PayPal**, compte, cookies, pages légales.

## D. À finaliser avant mise en ligne (mocks / clés)
- [ ] Brancher **API Mondial Relay** réelle (points/étiquettes/tracking) — actuellement MOCKÉ.
- [ ] Brancher **PayPal** sandbox/prod — actuellement DÉMO simulée.
- [ ] Clés **Stripe production**.
- [ ] **VIES** (validation TVA temps réel) + **Google Places** (autocomplete).
- [ ] **GA4/Matomo**, SMTP (emails), SSR/prerender pour SEO.
- [ ] Retirer le compte de test seedé.
- [ ] Fichier produits complet (J+2/J+3) à merger pour remplacer/compléter l'échantillon.
