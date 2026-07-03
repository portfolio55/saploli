// Localized legal & informational content (concise, professional).
// Structure: legal[lang][pageKey] = { title, intro, sections:[{h,p}], faq:[{q,a}], contact:{...} }

const build = (o) => o;

export const legal = {
  it: build({
    about: { title: "L'Azienda", intro: "Sapori del Belìce nasce nel cuore della Sicilia per portare in tutto il mondo le eccellenze gastronomiche del territorio.", sections: [
      { h: "La nostra missione", p: "Selezioniamo piccoli produttori artigianali della Valle del Belìce e di tutta la Sicilia, garantendo autenticità e qualità in ogni prodotto." },
      { h: "Tradizione e territorio", p: "Vini, oli extravergine, paste di grani antichi, conserve e dolci: ogni referenza racconta la storia della nostra terra." },
      { h: "Spedizioni nel mondo", p: "Consegniamo in tutta Europa e nel mondo con imballaggi sicuri e corrieri affidabili, tra cui Mondial Relay." },
    ] },
    shipping: { title: "Spedizione e consegna", intro: "Spediamo in tutta Europa e nel mondo con tracciamento completo.", sections: [
      { h: "Corrieri", p: "Mondial Relay (punti di ritiro in Francia, Belgio, Lussemburgo, Spagna e altri paesi UE), Poste Italiane e corrieri espresso UPS/DHL." },
      { h: "Tempi di consegna", p: "Italia 2-4 giorni, UE 3-7 giorni, resto del mondo 5-12 giorni lavorativi." },
      { h: "Spedizione gratuita", p: "Gratuita al superamento della soglia prevista per ogni paese (calcolata automaticamente al checkout)." },
      { h: "Prodotti alcolici", p: "Alcuni paesi vietano l'importazione di alcolici: eventuali restrizioni sono segnalate automaticamente al checkout." },
    ] },
    faq: { title: "Domande frequenti", faq: [
      { q: "In quali paesi spedite?", a: "Spediamo in tutta Europa e nei principali paesi del mondo. La disponibilità è verificata al checkout." },
      { q: "Posso scegliere un punto di ritiro?", a: "Sì, per i paesi coperti da Mondial Relay puoi selezionare un punto di ritiro durante il checkout." },
      { q: "Quali metodi di pagamento accettate?", a: "Carte di credito (Stripe), PayPal, Apple Pay e Google Pay. Tutti i pagamenti sono sicuri e conformi PSD2." },
      { q: "Come funziona l'IVA per le aziende?", a: "Le aziende UE con partita IVA valida beneficiano del reverse charge (IVA 0%)." },
    ] },
    terms: { title: "Termini e condizioni di vendita", intro: "Le presenti condizioni regolano gli acquisti effettuati su saporidelbelice.com.", sections: [
      { h: "Ordini", p: "L'ordine si intende concluso al momento della conferma di pagamento." },
      { h: "Prezzi", p: "I prezzi sono in euro e convertiti nella valuta selezionata; l'IVA è calcolata in base al paese di consegna." },
      { h: "Diritto di recesso", p: "Hai diritto di recedere entro 14 giorni dalla consegna, ad eccezione dei prodotti deperibili e sigillati per ragioni igieniche." },
      { h: "Garanzie", p: "Tutti i prodotti rispettano le normative europee in materia di sicurezza alimentare." },
    ] },
    privacy: { title: "Privacy e cookie", intro: "Tuteliamo i tuoi dati personali secondo il Regolamento UE 2016/679 (GDPR).", sections: [
      { h: "Titolare del trattamento", p: "Sapori del Belìce, Valle del Belìce, Sicilia, Italia." },
      { h: "Dati raccolti", p: "Raccogliamo i dati necessari per evadere gli ordini e migliorare l'esperienza d'acquisto." },
      { h: "Cookie", p: "Utilizziamo cookie tecnici, analitici e di marketing; puoi gestire le preferenze tramite il banner dedicato." },
      { h: "I tuoi diritti", p: "Puoi richiedere accesso, rettifica o cancellazione dei dati scrivendo a privacy@saporidelbelice.com." },
    ] },
    withdrawal: { title: "Diritto di recesso", intro: "Ai sensi della direttiva UE 2011/83, il consumatore può recedere entro 14 giorni.", sections: [
      { h: "Modulo di recesso", p: "Indirizzato a Sapori del Belìce — Io/Noi sottoscritto/i comunico/comunichiamo il recesso dal contratto di vendita dei seguenti beni: [prodotti], ordinati il [data], ricevuti il [data]. Nome, indirizzo, data e firma del consumatore." },
      { h: "Esclusioni", p: "Sono esclusi i prodotti deperibili e quelli sigillati non più restituibili per motivi igienici una volta aperti." },
    ] },
    contact: { title: "Contatti", intro: "Siamo a tua disposizione per qualsiasi domanda.", contact: { phone: "+39 375 793 6615", email: "info@saporidelbelice.com", address: "Valle del Belìce, Sicilia, Italia", hours: "Lun-Ven 9:00-18:00 CET" } },
  }),

  en: build({
    about: { title: "Our Story", intro: "Sapori del Belìce was born in the heart of Sicily to bring the region's gastronomic excellence to the world.", sections: [
      { h: "Our mission", p: "We select small artisan producers from the Belìce Valley and across Sicily, guaranteeing authenticity and quality in every product." },
      { h: "Tradition & terroir", p: "Wines, extra-virgin olive oils, ancient-grain pasta, preserves and sweets: each item tells the story of our land." },
      { h: "Worldwide shipping", p: "We deliver across Europe and worldwide with secure packaging and reliable carriers, including Mondial Relay." },
    ] },
    shipping: { title: "Shipping & delivery", intro: "We ship across Europe and worldwide with full tracking.", sections: [
      { h: "Carriers", p: "Mondial Relay (pickup points in France, Belgium, Luxembourg, Spain and other EU countries), national post and UPS/DHL express." },
      { h: "Delivery times", p: "Italy 2-4 days, EU 3-7 days, rest of the world 5-12 business days." },
      { h: "Free shipping", p: "Free above the per-country threshold, calculated automatically at checkout." },
      { h: "Alcoholic products", p: "Some countries restrict alcohol imports; any restrictions are flagged automatically at checkout." },
    ] },
    faq: { title: "Frequently asked questions", faq: [
      { q: "Which countries do you ship to?", a: "We ship across Europe and to major countries worldwide. Availability is verified at checkout." },
      { q: "Can I choose a pickup point?", a: "Yes, for countries covered by Mondial Relay you can select a pickup point during checkout." },
      { q: "Which payment methods do you accept?", a: "Credit cards (Stripe), PayPal, Apple Pay and Google Pay. All payments are secure and PSD2 compliant." },
      { q: "How does VAT work for businesses?", a: "EU businesses with a valid VAT number benefit from reverse charge (0% VAT)." },
    ] },
    terms: { title: "Terms & conditions of sale", intro: "These terms govern purchases made on saporidelbelice.com.", sections: [
      { h: "Orders", p: "An order is concluded upon payment confirmation." },
      { h: "Prices", p: "Prices are in euro and converted to the selected currency; VAT is calculated based on the delivery country." },
      { h: "Right of withdrawal", p: "You may withdraw within 14 days of delivery, except for perishable goods and items sealed for hygiene reasons." },
      { h: "Warranties", p: "All products comply with European food safety regulations." },
    ] },
    privacy: { title: "Privacy & cookies", intro: "We protect your personal data in accordance with EU Regulation 2016/679 (GDPR).", sections: [
      { h: "Data controller", p: "Sapori del Belìce, Belìce Valley, Sicily, Italy." },
      { h: "Data collected", p: "We collect the data necessary to fulfil orders and improve the shopping experience." },
      { h: "Cookies", p: "We use technical, analytics and marketing cookies; you can manage preferences via the dedicated banner." },
      { h: "Your rights", p: "You can request access, rectification or erasure of your data by writing to privacy@saporidelbelice.com." },
    ] },
    withdrawal: { title: "Right of withdrawal", intro: "Under EU Directive 2011/83, consumers may withdraw within 14 days.", sections: [
      { h: "Withdrawal form", p: "To Sapori del Belìce — I/We hereby give notice that I/we withdraw from the contract of sale of the following goods: [products], ordered on [date], received on [date]. Consumer's name, address, date and signature." },
      { h: "Exclusions", p: "Perishable goods and items sealed for hygiene reasons (once opened) are excluded." },
    ] },
    contact: { title: "Contact", intro: "We are here to help with any question.", contact: { phone: "+39 375 793 6615", email: "info@saporidelbelice.com", address: "Belìce Valley, Sicily, Italy", hours: "Mon-Fri 9:00-18:00 CET" } },
  }),

  fr: build({
    about: { title: "Notre histoire", intro: "Sapori del Belìce est né au cœur de la Sicile pour porter dans le monde entier les excellences gastronomiques du territoire.", sections: [
      { h: "Notre mission", p: "Nous sélectionnons de petits producteurs artisanaux de la vallée du Belìce et de toute la Sicile, garantissant authenticité et qualité." },
      { h: "Tradition et terroir", p: "Vins, huiles d'olive extra-vierges, pâtes de grains anciens, conserves et douceurs : chaque produit raconte l'histoire de notre terre." },
      { h: "Livraison mondiale", p: "Nous livrons dans toute l'Europe et dans le monde avec des emballages sûrs et des transporteurs fiables, dont Mondial Relay." },
    ] },
    shipping: { title: "Livraison", intro: "Nous expédions dans toute l'Europe et dans le monde avec un suivi complet.", sections: [
      { h: "Transporteurs", p: "Mondial Relay (points relais en France, Belgique, Luxembourg, Espagne et autres pays UE), poste nationale et express UPS/DHL." },
      { h: "Délais de livraison", p: "Italie 2-4 jours, UE 3-7 jours, reste du monde 5-12 jours ouvrés." },
      { h: "Livraison gratuite", p: "Gratuite au-delà du seuil propre à chaque pays, calculé automatiquement au paiement." },
      { h: "Produits alcoolisés", p: "Certains pays restreignent l'import d'alcool ; toute restriction est signalée automatiquement au paiement." },
    ] },
    faq: { title: "Questions fréquentes", faq: [
      { q: "Vers quels pays livrez-vous ?", a: "Nous livrons dans toute l'Europe et dans les principaux pays du monde. La disponibilité est vérifiée au paiement." },
      { q: "Puis-je choisir un point relais ?", a: "Oui, pour les pays couverts par Mondial Relay, vous pouvez sélectionner un point relais lors du paiement." },
      { q: "Quels moyens de paiement acceptez-vous ?", a: "Cartes bancaires (Stripe), PayPal, Apple Pay et Google Pay. Tous les paiements sont sécurisés et conformes DSP2." },
      { q: "Comment fonctionne la TVA pour les entreprises ?", a: "Les entreprises UE avec un numéro de TVA valide bénéficient de l'autoliquidation (TVA 0%)." },
    ] },
    terms: { title: "Conditions générales de vente", intro: "Ces conditions régissent les achats effectués sur saporidelbelice.com.", sections: [
      { h: "Commandes", p: "La commande est conclue dès la confirmation du paiement." },
      { h: "Prix", p: "Les prix sont en euros et convertis dans la devise sélectionnée ; la TVA est calculée selon le pays de livraison." },
      { h: "Droit de rétractation", p: "Vous disposez de 14 jours après la livraison pour vous rétracter, sauf produits périssables et scellés pour raisons d'hygiène." },
      { h: "Garanties", p: "Tous les produits respectent la réglementation européenne en matière de sécurité alimentaire." },
    ] },
    privacy: { title: "Confidentialité et cookies", intro: "Nous protégeons vos données personnelles conformément au Règlement UE 2016/679 (RGPD).", sections: [
      { h: "Responsable du traitement", p: "Sapori del Belìce, Vallée du Belìce, Sicile, Italie." },
      { h: "Données collectées", p: "Nous collectons les données nécessaires au traitement des commandes et à l'amélioration de l'expérience." },
      { h: "Cookies", p: "Nous utilisons des cookies techniques, analytiques et marketing ; gérez vos préférences via la bannière dédiée." },
      { h: "Vos droits", p: "Vous pouvez demander l'accès, la rectification ou l'effacement de vos données à privacy@saporidelbelice.com." },
    ] },
    withdrawal: { title: "Droit de rétractation", intro: "Conformément à la directive UE 2011/83, le consommateur peut se rétracter sous 14 jours.", sections: [
      { h: "Formulaire de rétractation", p: "À l'attention de Sapori del Belìce — Je/Nous vous notifie/notifions la rétractation du contrat de vente des biens suivants : [produits], commandés le [date], reçus le [date]. Nom, adresse, date et signature du consommateur." },
      { h: "Exclusions", p: "Sont exclus les produits périssables et les articles scellés non retournables pour raisons d'hygiène une fois ouverts." },
    ] },
    contact: { title: "Contact", intro: "Nous sommes à votre disposition pour toute question.", contact: { phone: "+39 375 793 6615", email: "info@saporidelbelice.com", address: "Vallée du Belìce, Sicile, Italie", hours: "Lun-Ven 9:00-18:00 CET" } },
  }),

  de: build({
    about: { title: "Über uns", intro: "Sapori del Belìce entstand im Herzen Siziliens, um die gastronomischen Spitzenprodukte der Region in die ganze Welt zu bringen.", sections: [
      { h: "Unsere Mission", p: "Wir wählen kleine handwerkliche Produzenten aus dem Belìce-Tal und ganz Sizilien aus und garantieren Authentizität und Qualität." },
      { h: "Tradition & Terroir", p: "Weine, native Olivenöle, Pasta aus alten Getreidesorten, Konserven und Süßes – jedes Produkt erzählt die Geschichte unseres Landes." },
      { h: "Weltweiter Versand", p: "Wir liefern in ganz Europa und weltweit mit sicherer Verpackung und zuverlässigen Versanddiensten, darunter Mondial Relay." },
    ] },
    shipping: { title: "Versand & Lieferung", intro: "Wir versenden in ganz Europa und weltweit mit vollständiger Sendungsverfolgung.", sections: [
      { h: "Versanddienste", p: "Mondial Relay (Paketshops in Frankreich, Belgien, Luxemburg, Spanien und weiteren EU-Ländern), nationale Post und UPS/DHL Express." },
      { h: "Lieferzeiten", p: "Italien 2-4 Tage, EU 3-7 Tage, restliche Welt 5-12 Werktage." },
      { h: "Kostenloser Versand", p: "Kostenlos ab dem länderspezifischen Schwellenwert, automatisch an der Kasse berechnet." },
      { h: "Alkoholische Produkte", p: "Einige Länder beschränken den Import von Alkohol; Einschränkungen werden an der Kasse automatisch angezeigt." },
    ] },
    faq: { title: "Häufige Fragen", faq: [
      { q: "In welche Länder liefern Sie?", a: "Wir liefern in ganz Europa und in die wichtigsten Länder weltweit. Die Verfügbarkeit wird an der Kasse geprüft." },
      { q: "Kann ich einen Paketshop wählen?", a: "Ja, für von Mondial Relay abgedeckte Länder können Sie an der Kasse einen Paketshop auswählen." },
      { q: "Welche Zahlungsarten akzeptieren Sie?", a: "Kreditkarten (Stripe), PayPal, Apple Pay und Google Pay. Alle Zahlungen sind sicher und PSD2-konform." },
      { q: "Wie funktioniert die MwSt. für Unternehmen?", a: "EU-Unternehmen mit gültiger USt-IdNr. profitieren vom Reverse-Charge-Verfahren (0% MwSt.)." },
    ] },
    terms: { title: "Allgemeine Geschäftsbedingungen", intro: "Diese Bedingungen regeln Käufe auf saporidelbelice.com.", sections: [
      { h: "Bestellungen", p: "Eine Bestellung kommt mit der Zahlungsbestätigung zustande." },
      { h: "Preise", p: "Preise sind in Euro und werden in die gewählte Währung umgerechnet; die MwSt. richtet sich nach dem Lieferland." },
      { h: "Widerrufsrecht", p: "Sie können innerhalb von 14 Tagen nach Lieferung widerrufen, ausgenommen verderbliche und aus Hygienegründen versiegelte Waren." },
      { h: "Garantien", p: "Alle Produkte entsprechen den europäischen Lebensmittelsicherheitsvorschriften." },
    ] },
    privacy: { title: "Datenschutz & Cookies", intro: "Wir schützen Ihre personenbezogenen Daten gemäß der EU-Verordnung 2016/679 (DSGVO).", sections: [
      { h: "Verantwortlicher", p: "Sapori del Belìce, Belìce-Tal, Sizilien, Italien." },
      { h: "Erhobene Daten", p: "Wir erheben die zur Auftragsabwicklung und zur Verbesserung des Einkaufserlebnisses erforderlichen Daten." },
      { h: "Cookies", p: "Wir verwenden technische, Analyse- und Marketing-Cookies; verwalten Sie Ihre Einstellungen über das Banner." },
      { h: "Ihre Rechte", p: "Sie können Auskunft, Berichtigung oder Löschung Ihrer Daten unter privacy@saporidelbelice.com verlangen." },
    ] },
    withdrawal: { title: "Widerrufsrecht", intro: "Gemäß EU-Richtlinie 2011/83 können Verbraucher innerhalb von 14 Tagen widerrufen.", sections: [
      { h: "Widerrufsformular", p: "An Sapori del Belìce — Hiermit widerrufe(n) ich/wir den Kaufvertrag über folgende Waren: [Produkte], bestellt am [Datum], erhalten am [Datum]. Name, Anschrift, Datum und Unterschrift des Verbrauchers." },
      { h: "Ausnahmen", p: "Ausgenommen sind verderbliche Waren und aus Hygienegründen versiegelte Artikel nach dem Öffnen." },
    ] },
    contact: { title: "Kontakt", intro: "Wir helfen Ihnen bei allen Fragen gerne weiter.", contact: { phone: "+39 375 793 6615", email: "info@saporidelbelice.com", address: "Belìce-Tal, Sizilien, Italien", hours: "Mo-Fr 9:00-18:00 MEZ" } },
  }),

  es: build({
    about: { title: "Nuestra historia", intro: "Sapori del Belìce nació en el corazón de Sicilia para llevar al mundo las excelencias gastronómicas del territorio.", sections: [
      { h: "Nuestra misión", p: "Seleccionamos a pequeños productores artesanales del valle del Belìce y de toda Sicilia, garantizando autenticidad y calidad." },
      { h: "Tradición y terruño", p: "Vinos, aceites de oliva virgen extra, pasta de granos antiguos, conservas y dulces: cada producto cuenta la historia de nuestra tierra." },
      { h: "Envío mundial", p: "Entregamos en toda Europa y en el mundo con embalajes seguros y transportistas fiables, incluido Mondial Relay." },
    ] },
    shipping: { title: "Envíos y entrega", intro: "Enviamos a toda Europa y al mundo con seguimiento completo.", sections: [
      { h: "Transportistas", p: "Mondial Relay (puntos de recogida en Francia, Bélgica, Luxemburgo, España y otros países UE), correo nacional y UPS/DHL exprés." },
      { h: "Plazos de entrega", p: "Italia 2-4 días, UE 3-7 días, resto del mundo 5-12 días hábiles." },
      { h: "Envío gratis", p: "Gratis al superar el umbral de cada país, calculado automáticamente en el pago." },
      { h: "Productos alcohólicos", p: "Algunos países restringen la importación de alcohol; cualquier restricción se indica automáticamente en el pago." },
    ] },
    faq: { title: "Preguntas frecuentes", faq: [
      { q: "¿A qué países envían?", a: "Enviamos a toda Europa y a los principales países del mundo. La disponibilidad se verifica en el pago." },
      { q: "¿Puedo elegir un punto de recogida?", a: "Sí, para los países cubiertos por Mondial Relay puedes seleccionar un punto de recogida durante el pago." },
      { q: "¿Qué métodos de pago aceptan?", a: "Tarjetas (Stripe), PayPal, Apple Pay y Google Pay. Todos los pagos son seguros y cumplen la PSD2." },
      { q: "¿Cómo funciona el IVA para empresas?", a: "Las empresas de la UE con número de IVA válido se benefician de la inversión del sujeto pasivo (IVA 0%)." },
    ] },
    terms: { title: "Términos y condiciones de venta", intro: "Estas condiciones rigen las compras realizadas en saporidelbelice.com.", sections: [
      { h: "Pedidos", p: "El pedido se concluye en el momento de la confirmación del pago." },
      { h: "Precios", p: "Los precios son en euros y se convierten a la moneda seleccionada; el IVA se calcula según el país de entrega." },
      { h: "Derecho de desistimiento", p: "Puedes desistir en un plazo de 14 días desde la entrega, salvo productos perecederos y precintados por higiene." },
      { h: "Garantías", p: "Todos los productos cumplen la normativa europea de seguridad alimentaria." },
    ] },
    privacy: { title: "Privacidad y cookies", intro: "Protegemos tus datos personales conforme al Reglamento UE 2016/679 (RGPD).", sections: [
      { h: "Responsable del tratamiento", p: "Sapori del Belìce, Valle del Belìce, Sicilia, Italia." },
      { h: "Datos recopilados", p: "Recopilamos los datos necesarios para tramitar los pedidos y mejorar la experiencia de compra." },
      { h: "Cookies", p: "Usamos cookies técnicas, analíticas y de marketing; gestiona tus preferencias mediante el banner." },
      { h: "Tus derechos", p: "Puedes solicitar acceso, rectificación o supresión de tus datos escribiendo a privacy@saporidelbelice.com." },
    ] },
    withdrawal: { title: "Derecho de desistimiento", intro: "Conforme a la Directiva UE 2011/83, el consumidor puede desistir en un plazo de 14 días.", sections: [
      { h: "Formulario de desistimiento", p: "A la atención de Sapori del Belìce — Por la presente le comunico/comunicamos el desistimiento del contrato de venta de los siguientes bienes: [productos], pedidos el [fecha], recibidos el [fecha]. Nombre, dirección, fecha y firma del consumidor." },
      { h: "Exclusiones", p: "Quedan excluidos los productos perecederos y los artículos precintados por motivos de higiene una vez abiertos." },
    ] },
    contact: { title: "Contacto", intro: "Estamos a tu disposición para cualquier consulta.", contact: { phone: "+39 375 793 6615", email: "info@saporidelbelice.com", address: "Valle del Belìce, Sicilia, Italia", hours: "Lun-Vie 9:00-18:00 CET" } },
  }),
};

export const STATIC_PAGES = ["about", "shipping", "faq", "terms", "privacy", "withdrawal", "contact"];
