# Plan du site internationalisé (arborescence)

Langues via sous-répertoires : **IT = `/`** (défaut), EN = `/en`, FR = `/fr`, DE = `/de`, ES = `/es`.
Chaque URL ci-dessous existe dans les 5 langues (ex : `/fr/shop`, `/de/shop`, ...). hreflang généré automatiquement.

```
/                                  Accueil (hero, catégories, sélection, story, newsletter)
/shop                              Boutique — toutes catégories (facettes + tri + pagination)
/shop/:category                    PLP par catégorie (8 catégories)
    vini-birre-liquori
    olio-di-oliva
    gastronomia
    dolci-e-marmellate
    forno-pasta-e-farine
    formaggi-e-salumi
    artigianato-locale
    confezioni-regalo
/shop/:category?subcategory=...    PLP filtrée par sous-catégorie (méga-menu)
/shop?q=...                        Résultats de recherche
/product/:slug                     Fiche produit (galerie, desc traduite, avis, cross-sell)
/cart                              Panier
/checkout                          Tunnel one-page (adresse → transporteur/relais → paiement)
/order/success                     Confirmation de commande (n° + suivi)
/login  /register                  Authentification
/account                           Espace client (commandes, adresses)
/about                             L'Azienda
/shipping                          Spedizione e Consegna
/faq                               FAQ
/terms                             Termini e Condizioni / CGV
/privacy                           Privacy & cookies (RGPD)
/withdrawal                        Diritto di recesso (formulaire UE de rétractation)
/contact                           Contatti
/*                                 404

API / SEO
/api/sitemap.xml                   Sitemap multilingue (hreflang sur home, catégories, 632 produits, pages légales)
/api/robots.txt                    robots (+ lien sitemap)
```
