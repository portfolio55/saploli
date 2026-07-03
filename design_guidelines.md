{
  "project": {
    "name": "Sapori del Belìce — International Gourmet E‑commerce",
    "design_north_star": "Premium Sicilian épicerie: sun-warmed Mediterranean palette + editorial typography + modern ecommerce UX. Heritage cues (maiolica pattern, terracotta/olive/citrus) used as subtle accents; product photography stays hero.",
    "brand_attributes": [
      "Artisanal & authentic",
      "Premium/trustworthy (international buyers)",
      "Warm, appetizing, Mediterranean",
      "Clean/épurée, fast, mobile-first",
      "Accessible (WCAG 2.1 AA)"
    ],
    "success_actions": [
      "Find products fast (search + mega-menu + filters)",
      "Understand provenance/certifications quickly",
      "Add to cart with confidence (shipping/VAT clarity)",
      "Complete checkout with minimal friction (relay picker where applicable)",
      "Return for reorders via account area"
    ]
  },

  "visual_personality": {
    "style_fusion": [
      "Editorial minimalism (magazine-like type + whitespace)",
      "Mediterranean warmth (terracotta/olive/citrus)",
      "Sicilian maiolica micro-pattern (very low opacity texture)",
      "Bento + card layout for merchandising",
      "Soft-elevation (matte shadows, not glossy)"
    ],
    "do_not": [
      "No discount-store look (avoid loud reds, heavy badges, cramped grids)",
      "No purple gradients or saturated neon",
      "No text-heavy areas on gradients",
      "No overly decorative patterns behind product photos"
    ]
  },

  "typography": {
    "google_fonts": {
      "display_serif": {
        "family": "Gloock",
        "fallback": "ui-serif, Georgia, serif",
        "usage": "H1/H2, category titles, editorial quotes, key product headings",
        "weights": ["400"]
      },
      "body_sans": {
        "family": "Figtree",
        "fallback": "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
        "usage": "Body, UI labels, prices, forms, navigation",
        "weights": ["400", "500", "600", "700"]
      }
    },
    "tailwind_type_scale": {
      "h1": "text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight",
      "h2": "text-base md:text-lg font-medium text-muted-foreground",
      "section_title": "text-2xl md:text-3xl font-normal tracking-tight",
      "product_title": "text-base md:text-lg font-semibold leading-snug",
      "price": "text-base md:text-lg font-semibold tabular-nums",
      "body": "text-sm md:text-base leading-relaxed",
      "small": "text-xs md:text-sm text-muted-foreground"
    },
    "font_application_rules": [
      "Use serif only for headings and short phrases; never for long descriptions.",
      "Use tabular numbers for prices, totals, VAT lines.",
      "German/French strings can be long: prefer max-w + wrapping; avoid fixed widths on buttons.",
      "All-caps only for tiny labels (tracking-wide), never for paragraphs."
    ]
  },

  "color_system": {
    "notes": [
      "Warm neutrals dominate (60–70%).",
      "Terracotta is the primary action color; olive is secondary/navigation accent; citrus is highlight.",
      "Use charcoal (not pure black) for text for a softer premium feel.",
      "Gradients only as subtle section background accents (<20% viewport)."
    ],
    "palette_hex": {
      "sand": "#FBF6EA",
      "paper": "#FFFDF7",
      "stone": "#E9E1D3",
      "charcoal": "#2B2622",
      "ink": "#1F1B18",
      "terracotta": "#C65A3A",
      "terracotta_dark": "#A94A31",
      "olive": "#6E7B3A",
      "olive_dark": "#55612D",
      "citrus": "#D6A21A",
      "sea_teal": "#1F7A74",
      "wine": "#6B1F2A",
      "info": "#1E5A7A",
      "success": "#1F7A4A",
      "warning": "#B7791F",
      "danger": "#B42318"
    },
    "semantic_tokens_hsl_for_shadcn": {
      "light": {
        "--background": "42 56% 96%",
        "--foreground": "24 18% 14%",
        "--card": "0 0% 100%",
        "--card-foreground": "24 18% 14%",
        "--popover": "0 0% 100%",
        "--popover-foreground": "24 18% 14%",

        "--primary": "14 56% 50%",
        "--primary-foreground": "0 0% 100%",

        "--secondary": "38 33% 90%",
        "--secondary-foreground": "24 18% 14%",

        "--muted": "38 33% 92%",
        "--muted-foreground": "24 10% 40%",

        "--accent": "78 34% 86%",
        "--accent-foreground": "24 18% 14%",

        "--destructive": "4 74% 42%",
        "--destructive-foreground": "0 0% 100%",

        "--border": "34 22% 84%",
        "--input": "34 22% 84%",
        "--ring": "14 56% 50%",

        "--radius": "0.75rem"
      },
      "dark_optional": {
        "guidance": "If you add dark mode later, keep it ‘wine-cellar’ (ink + warm stone) not pure black. Avoid gradients."
      }
    },
    "allowed_gradients": {
      "hero_wash": "linear-gradient(135deg, rgba(198,90,58,0.10), rgba(214,162,26,0.10), rgba(31,122,116,0.08))",
      "section_warm": "linear-gradient(180deg, rgba(251,246,234,1), rgba(255,253,247,1))",
      "usage_rules": [
        "Only on section backgrounds or decorative overlays.",
        "Never behind dense text blocks.",
        "Never on small UI elements (<100px).",
        "Never exceed 20% viewport coverage."
      ]
    }
  },

  "design_tokens_css": {
    "add_to_index_css": {
      "notes": "Replace current neutral shadcn tokens with these (keep structure). Also set font families.",
      "css": ":root {\n  --background: 42 56% 96%;\n  --foreground: 24 18% 14%;\n  --card: 0 0% 100%;\n  --card-foreground: 24 18% 14%;\n  --popover: 0 0% 100%;\n  --popover-foreground: 24 18% 14%;\n\n  --primary: 14 56% 50%;\n  --primary-foreground: 0 0% 100%;\n\n  --secondary: 38 33% 90%;\n  --secondary-foreground: 24 18% 14%;\n\n  --muted: 38 33% 92%;\n  --muted-foreground: 24 10% 40%;\n\n  --accent: 78 34% 86%;\n  --accent-foreground: 24 18% 14%;\n\n  --destructive: 4 74% 42%;\n  --destructive-foreground: 0 0% 100%;\n\n  --border: 34 22% 84%;\n  --input: 34 22% 84%;\n  --ring: 14 56% 50%;\n\n  --radius: 0.75rem;\n\n  /* extra brand tokens */\n  --brand-sand: 42 56% 96%;\n  --brand-paper: 45 100% 98%;\n  --brand-stone: 36 24% 87%;\n  --brand-charcoal: 24 18% 14%;\n  --brand-terracotta: 14 56% 50%;\n  --brand-olive: 68 35% 36%;\n  --brand-citrus: 43 78% 47%;\n  --brand-sea: 176 58% 30%;\n  --brand-wine: 349 55% 27%;\n\n  --shadow-soft: 0 10px 30px rgba(31, 27, 24, 0.08);\n  --shadow-card: 0 8px 20px rgba(31, 27, 24, 0.06);\n  --shadow-float: 0 18px 50px rgba(31, 27, 24, 0.12);\n\n  --container-max: 1200px;\n}\n\nbody {\n  font-family: 'Figtree', ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;\n}\n\nh1, h2, h3, [data-font='display'] {\n  font-family: 'Gloock', ui-serif, Georgia, serif;\n}\n\n::selection {\n  background: rgba(198, 90, 58, 0.22);\n}\n\n/* subtle grain overlay utility */\n.bg-grain {\n  position: relative;\n}\n.bg-grain::before {\n  content: '';\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background-image: url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"160\" height=\"160\"><filter id=\"n\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.9\" numOctaves=\"3\" stitchTiles=\"stitch\"/></filter><rect width=\"160\" height=\"160\" filter=\"url(%23n)\" opacity=\"0.08\"/></svg>');\n  mix-blend-mode: multiply;\n  opacity: 0.35;\n}\n"
    },
    "spacing_system": {
      "principle": "Use 2–3x more whitespace than default ecommerce themes.",
      "container": "mx-auto max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8",
      "section_padding": "py-10 sm:py-14 lg:py-18",
      "card_padding": "p-4 sm:p-5",
      "gap": "gap-3 sm:gap-4 lg:gap-6"
    },
    "radius_shadow": {
      "radius": {
        "sm": "rounded-md",
        "md": "rounded-xl",
        "lg": "rounded-2xl"
      },
      "shadow": {
        "card": "shadow-[var(--shadow-card)]",
        "soft": "shadow-[var(--shadow-soft)]",
        "float": "shadow-[var(--shadow-float)]"
      }
    }
  },

  "layout_grid": {
    "global": {
      "desktop": "12-col mental model; content max 1200px",
      "homepage_sections": [
        "Hero (story + search + featured categories)",
        "Best sellers carousel",
        "Category bento grid",
        "Provenance strip (Made in Sicily, secure payments, shipping)",
        "Editorial story blocks (regions, producers)",
        "Newsletter + footer"
      ]
    },
    "plp": {
      "desktop": "Left sidebar filters (sticky) + right product grid",
      "mobile": "Top bar with Sort + Filters (Drawer) + grid",
      "grid": "2 cols mobile, 3 cols md, 4 cols xl; keep cards tall for bottles"
    },
    "pdp": {
      "desktop": "Two-column: gallery left (60%) + buy box right (40%) sticky",
      "mobile": "Gallery carousel top, buy box below, tabs/accordion for details"
    },
    "checkout": {
      "desktop": "Two-column: form left + sticky order summary right",
      "mobile": "Single column with sticky bottom CTA (Pay)"
    }
  },

  "components": {
    "component_path": {
      "shadcn_primary": [
        "/app/frontend/src/components/ui/button.jsx",
        "/app/frontend/src/components/ui/badge.jsx",
        "/app/frontend/src/components/ui/card.jsx",
        "/app/frontend/src/components/ui/input.jsx",
        "/app/frontend/src/components/ui/textarea.jsx",
        "/app/frontend/src/components/ui/select.jsx",
        "/app/frontend/src/components/ui/checkbox.jsx",
        "/app/frontend/src/components/ui/radio-group.jsx",
        "/app/frontend/src/components/ui/slider.jsx",
        "/app/frontend/src/components/ui/tabs.jsx",
        "/app/frontend/src/components/ui/accordion.jsx",
        "/app/frontend/src/components/ui/navigation-menu.jsx",
        "/app/frontend/src/components/ui/dropdown-menu.jsx",
        "/app/frontend/src/components/ui/dialog.jsx",
        "/app/frontend/src/components/ui/drawer.jsx",
        "/app/frontend/src/components/ui/sheet.jsx",
        "/app/frontend/src/components/ui/scroll-area.jsx",
        "/app/frontend/src/components/ui/tooltip.jsx",
        "/app/frontend/src/components/ui/breadcrumb.jsx",
        "/app/frontend/src/components/ui/pagination.jsx",
        "/app/frontend/src/components/ui/separator.jsx",
        "/app/frontend/src/components/ui/sonner.jsx"
      ],
      "notes": "Use these shadcn components instead of raw HTML dropdowns/calendars/toasts. All components are .jsx in this repo."
    },

    "header": {
      "structure": [
        "Top utility bar: announcement + language + currency",
        "Main header: logo + mega-menu + search + account + cart",
        "Mobile: hamburger opens Sheet with categories + language/currency + account"
      ],
      "mega_menu": {
        "use": "navigation-menu.jsx",
        "layout": "3-column mega panel: categories list + subcategories + featured editorial card",
        "featured_card": "Show seasonal collection (e.g., ‘Selezione del mese’) with image + CTA",
        "micro_interactions": [
          "Hover underline grows from left (transition-[width] duration-200)",
          "Mega panel fades/raises (framer-motion y: 8→0, opacity 0→1)",
          "Keyboard navigation fully supported (Radix)"
        ],
        "data_testids": {
          "language_switcher": "header-language-switcher",
          "currency_switcher": "header-currency-switcher",
          "search_input": "header-search-input",
          "cart_button": "header-cart-button",
          "account_button": "header-account-button",
          "mega_menu_trigger": "header-mega-menu-trigger"
        }
      }
    },

    "buttons": {
      "variants": {
        "primary": {
          "intent": "Add to cart / Checkout / Primary CTA",
          "classes": "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--primary))]/90 focus-visible:ring-[hsl(var(--ring))]",
          "shape": "rounded-xl",
          "motion": "transition-colors duration-200 active:scale-[0.98]"
        },
        "secondary": {
          "intent": "Secondary actions (Continue shopping, Apply filters)",
          "classes": "bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))] hover:bg-[hsl(var(--secondary))]/80",
          "shape": "rounded-xl",
          "motion": "transition-colors duration-200 active:scale-[0.98]"
        },
        "ghost": {
          "intent": "Icon buttons in header, subtle actions",
          "classes": "hover:bg-[hsl(var(--accent))]",
          "shape": "rounded-xl"
        }
      },
      "rules": [
        "Never use transition: all.",
        "Always include visible focus ring (focus-visible:ring-2 focus-visible:ring-offset-2).",
        "Primary CTA should be terracotta; avoid gradients on buttons."
      ],
      "data_testids_examples": [
        "data-testid=\"product-add-to-cart-button\"",
        "data-testid=\"checkout-submit-payment-button\"",
        "data-testid=\"plp-apply-filters-button\""
      ]
    },

    "badges_certifications": {
      "use": "badge.jsx",
      "badge_styles": {
        "bio": "bg-[hsl(var(--brand-olive))]/15 text-[hsl(var(--brand-olive))] border border-[hsl(var(--brand-olive))]/25",
        "dop_igp": "bg-[hsl(var(--brand-citrus))]/15 text-[hsl(var(--brand-charcoal))] border border-[hsl(var(--brand-citrus))]/25",
        "gluten_free": "bg-[hsl(var(--brand-sea))]/12 text-[hsl(var(--brand-sea))] border border-[hsl(var(--brand-sea))]/25",
        "limited": "bg-[hsl(var(--brand-wine))]/12 text-[hsl(var(--brand-wine))] border border-[hsl(var(--brand-wine))]/25"
      },
      "iconography": "Use lucide-react icons (Leaf, BadgeCheck, WheatOff, MapPin, ShieldCheck).",
      "data_testids": {
        "cert_badge": "product-certification-badge"
      }
    },

    "product_card": {
      "layout": [
        "Image area with AspectRatio (bottles: 3/4), subtle border",
        "Title (2 lines clamp), origin/producer line",
        "Rating + review count",
        "Price + unit info",
        "Quick add button (desktop hover)"
      ],
      "use_components": ["card.jsx", "aspect-ratio.jsx", "badge.jsx", "button.jsx", "tooltip.jsx"],
      "hover_behavior": [
        "Card lifts slightly: hover:shadow-[var(--shadow-soft)]",
        "Secondary image crossfade on hover (opacity transition)",
        "Quick add slides up (framer-motion y: 8→0)"
      ],
      "classes": {
        "card": "group rounded-2xl border bg-card shadow-[var(--shadow-card)] overflow-hidden",
        "image_wrap": "relative bg-[hsl(var(--brand-paper))]",
        "meta": "p-4 sm:p-5 space-y-2",
        "title": "font-semibold leading-snug line-clamp-2",
        "price_row": "flex items-baseline justify-between gap-3"
      },
      "data_testids": {
        "card": "product-card",
        "title": "product-card-title",
        "price": "product-card-price",
        "quick_add": "product-card-quick-add-button"
      }
    },

    "plp_filters": {
      "desktop": {
        "sidebar": "Card with Accordion sections (Price slider, Region, Dietary, Certifications, Rating)",
        "sticky": "top-24",
        "use_components": ["card.jsx", "accordion.jsx", "checkbox.jsx", "slider.jsx", "separator.jsx"]
      },
      "mobile": {
        "drawer": "Use drawer.jsx or sheet.jsx for Filters; keep Sort in dropdown-menu.jsx",
        "cta": "Apply filters button fixed at bottom inside drawer"
      },
      "data_testids": {
        "open_filters": "plp-open-filters-button",
        "filters_drawer": "plp-filters-drawer",
        "price_slider": "plp-price-slider",
        "apply": "plp-apply-filters-button",
        "sort": "plp-sort-dropdown"
      }
    },

    "pdp": {
      "gallery": {
        "use_components": ["carousel.jsx", "aspect-ratio.jsx", "dialog.jsx"],
        "zoom": "Click opens Dialog with full image + pinch/scroll zoom (use a lightweight zoom lib or CSS transform with wheel).",
        "data_testids": {
          "gallery": "pdp-gallery",
          "zoom_open": "pdp-zoom-open-button"
        }
      },
      "buy_box": {
        "elements": [
          "Product name (serif)",
          "Badges row (BIO/DOP/IGP/gluten-free)",
          "Price + currency",
          "Stock + delivery estimate",
          "Quantity stepper",
          "Add to cart",
          "PayPal express (optional)",
          "Trust bullets (secure payment, shipping, returns)"
        ],
        "use_components": ["button.jsx", "badge.jsx", "separator.jsx", "tabs.jsx", "accordion.jsx"],
        "data_testids": {
          "price": "pdp-price",
          "currency": "pdp-currency",
          "quantity": "pdp-quantity-input",
          "add_to_cart": "pdp-add-to-cart-button",
          "delivery": "pdp-delivery-estimate"
        }
      },
      "details": {
        "pattern": "Use Tabs on desktop, Accordion on mobile for: Description, Ingredients/Allergens, Nutrition, Shipping/Returns, Reviews",
        "reviews": "Use progress bars for rating distribution + list with verified badge"
      }
    },

    "cart": {
      "drawer": {
        "use": "sheet.jsx or drawer.jsx",
        "behavior": "Opens from right; shows items, subtotal, shipping note, CTA to checkout",
        "data_testids": {
          "drawer": "cart-drawer",
          "checkout": "cart-drawer-checkout-button"
        }
      },
      "page": {
        "layout": "Items list left + summary right (sticky)",
        "use_components": ["table.jsx", "card.jsx", "button.jsx", "input.jsx"]
      }
    },

    "checkout": {
      "form": {
        "use_components": ["form.jsx", "input.jsx", "select.jsx", "radio-group.jsx", "checkbox.jsx", "separator.jsx"],
        "pattern": "One-page checkout with anchored sections (Contact, Shipping, Delivery method, Payment)",
        "validation": "Inline errors under fields; summary at top on submit",
        "data_testids": {
          "email": "checkout-email-input",
          "country": "checkout-country-select",
          "address1": "checkout-address-line1-input",
          "carrier": "checkout-carrier-radio-group",
          "relay_open": "checkout-open-relay-picker-button",
          "pay": "checkout-submit-payment-button"
        }
      },
      "order_summary": {
        "style": "Card with warm background tint (secondary) and sticky on desktop",
        "lines": "Subtotal, Shipping, VAT, Total (tabular nums)",
        "data_testids": {
          "subtotal": "checkout-summary-subtotal",
          "shipping": "checkout-summary-shipping",
          "vat": "checkout-summary-vat",
          "total": "checkout-summary-total"
        }
      }
    },

    "mondial_relay_picker": {
      "ui": {
        "container": "Dialog (desktop) / Drawer (mobile)",
        "search": "Zip/postcode input + button",
        "results": "Scrollable list with cards; each shows name, address, hours, distance",
        "map_optional": "Optional small map preview (later)"
      },
      "use_components": ["dialog.jsx", "drawer.jsx", "input.jsx", "button.jsx", "scroll-area.jsx", "card.jsx", "radio-group.jsx"],
      "micro_interactions": [
        "Selecting a point highlights card border + subtle background",
        "Skeleton loading for results",
        "Persist selection summary in checkout section"
      ],
      "data_testids": {
        "modal": "relay-picker-modal",
        "postcode": "relay-picker-postcode-input",
        "search": "relay-picker-search-button",
        "list": "relay-picker-results-list",
        "select": "relay-picker-select-point-button",
        "confirm": "relay-picker-confirm-button"
      }
    },

    "cookie_consent": {
      "use": "dialog.jsx or alert-dialog.jsx",
      "style": "Bottom sheet-like banner with concise copy + Manage preferences",
      "data_testids": {
        "banner": "cookie-consent-banner",
        "accept": "cookie-consent-accept-button",
        "reject": "cookie-consent-reject-button",
        "manage": "cookie-consent-manage-button"
      }
    },

    "footer": {
      "layout": "4-column on desktop, accordion on mobile",
      "style": "Ink/charcoal background, warm paper text; subtle maiolica divider line",
      "data_testids": {
        "newsletter": "footer-newsletter-form",
        "newsletter_email": "footer-newsletter-email-input",
        "newsletter_submit": "footer-newsletter-submit-button"
      }
    }
  },

  "motion_microinteractions": {
    "library": "framer-motion (already in stack)",
    "principles": [
      "Motion should feel like ‘gentle lift’ not bouncy.",
      "Use 150–220ms for hover, 240–320ms for enter/exit.",
      "Respect prefers-reduced-motion: reduce."
    ],
    "recipes": {
      "page_enter": "initial={{opacity:0, y:8}} animate={{opacity:1, y:0}} transition={{duration:0.28, ease:[0.22,1,0.36,1]}}",
      "card_hover": "whileHover={{y:-2}} transition={{duration:0.18}}",
      "drawer_dialog": "Use Radix + motion wrapper for fade/slide; avoid heavy blur"
    },
    "scroll_effects": [
      "Hero background wash parallax (very subtle) using translateY 0→-12px",
      "Section reveal: stagger children 40ms"
    ]
  },

  "imagery": {
    "treatment": {
      "principles": [
        "Product photos are primary; keep backgrounds clean (paper) and avoid pattern behind images.",
        "Use warm color grading: slightly lifted shadows, gentle contrast, avoid oversaturation.",
        "Prefer consistent aspect ratios per category (bottles 3/4, jars 1/1)."
      ],
      "placeholders": "Use skeleton.jsx for image loading; show blurred dominant-color placeholder if available."
    },
    "image_urls": {
      "homepage_hero_editorial": [
        {
          "url": "https://images.unsplash.com/photo-1523071290596-8ad02685dcc0?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
          "description": "Mediterranean flat lay with olive oil/citrus vibe; use as subtle hero side image or background card (not full-bleed).",
          "category": "homepage"
        },
        {
          "url": "https://images.unsplash.com/photo-1565006112954-68d8515f4636?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
          "description": "Wine + leaves flat lay; use for ‘Selezione vini’ editorial tile.",
          "category": "homepage"
        }
      ],
      "pdp_wine_placeholder": [
        {
          "url": "https://images.unsplash.com/photo-1586370434639-0fe43b2d32e6?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
          "description": "Studio wine bottle shot; use only as placeholder/demo where real product images missing.",
          "category": "pdp"
        }
      ],
      "category_editorial": [
        {
          "url": "https://images.unsplash.com/photo-1516824711718-9c1e683412ac?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85",
          "description": "Cooking ingredients flat lay; use as category header background (low opacity overlay).",
          "category": "plp"
        }
      ]
    }
  },

  "seo_content_design": {
    "rules": [
      "Use real H1 per page (category name on PLP, product name on PDP).",
      "Add short editorial intro on PLP (2–3 lines) collapsible on mobile.",
      "Breadcrumb always visible above H1.",
      "Avoid hiding critical content behind tabs without proper semantics; use accessible tabs/accordion.",
      "Ensure language switch updates <html lang> and hreflang (implementation detail)."
    ]
  },

  "accessibility": {
    "wcag_targets": [
      "Color contrast AA for text and interactive controls",
      "Keyboard navigable mega-menu, dialogs, drawers",
      "Visible focus states",
      "Reduced motion support",
      "Form errors announced (aria-live)"
    ],
    "practices": [
      "Minimum 44px touch targets for mobile.",
      "Use aria-label for icon-only buttons.",
      "Don’t rely on color alone for certification meaning; include icon + text.",
      "Use semantic HTML headings and landmarks."
    ]
  },

  "libraries_optional": {
    "recommended": [
      {
        "name": "framer-motion",
        "purpose": "Micro-interactions, page transitions",
        "install": "Already in stack (per brief).",
        "usage_note": "Wrap mega-menu panels, product card quick add, section reveals."
      },
      {
        "name": "embla-carousel",
        "purpose": "If shadcn carousel uses Embla; ensure it’s installed for best-sellers and PDP gallery.",
        "install": "npm i embla-carousel-react",
        "usage_note": "Use for best-sellers carousel + PDP thumbnails."
      }
    ],
    "zoom_gallery": {
      "option_a": {
        "name": "react-medium-image-zoom",
        "install": "npm i react-medium-image-zoom",
        "note": "Simple, accessible zoom in Dialog; ensure styling matches."
      },
      "option_b": {
        "name": "Custom",
        "note": "Dialog + CSS transform zoom with wheel/pinch; keep performance in mind."
      }
    }
  },

  "instructions_to_main_agent": [
    "Remove CRA demo styles in App.css (App-header centering etc.).",
    "Update /app/frontend/src/index.css tokens to the provided Sicilian palette (HSL tokens) and set fonts.",
    "Implement header with top utility bar + mega-menu using navigation-menu.jsx; ensure language/currency switchers are dropdown-menu.jsx or select.jsx.",
    "Build PLP with responsive filters: sidebar on desktop, Drawer/Sheet on mobile; all filter controls must have data-testid.",
    "Build PDP with sticky buy box, certification badges, delivery estimate, and zoomable gallery (Dialog).",
    "Checkout: one-page, two-column on desktop; integrate Mondial Relay picker as Dialog/Drawer with searchable list.",
    "Use warm neutrals for surfaces; terracotta only for primary CTAs; keep gradients minimal and only as section wash.",
    "Every interactive and key informational element must include stable data-testid (kebab-case)."
  ],

  "general_ui_ux_design_guidelines_appendix": "<General UI UX Design Guidelines>  \n    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms\n    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text\n   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json\n\n **GRADIENT RESTRICTION RULE**\nNEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc\nNEVER use dark gradients for logo, testimonial, footer etc\nNEVER let gradients cover more than 20% of the viewport.\nNEVER apply gradients to text-heavy content or reading areas.\nNEVER use gradients on small UI elements (<100px width).\nNEVER stack multiple gradient layers in the same viewport.\n\n**ENFORCEMENT RULE:**\n    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors\n\n**How and where to use:**\n   • Section backgrounds (not content backgrounds)\n   • Hero section header content. Eg: dark to light to dark color\n   • Decorative overlays and accent elements only\n   • Hero section with 2-3 mild color\n   • Gradients creation can be done for any angle say horizontal, vertical or diagonal\n\n- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**\n\n</Font Guidelines>\n\n- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. \n   \n- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.\n\n- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.\n   \n- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly\n    Eg: - if it implies playful/energetic, choose a colorful scheme\n           - if it implies monochrome/minimal, choose a black–white/neutral scheme\n\n**Component Reuse:**\n\t- Prioritize using pre-existing components from src/components/ui when applicable\n\t- Create new components that match the style and conventions of existing components when needed\n\t- Examine existing components to understand the project's component patterns before creating new ones\n\n**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component\n\n**Best Practices:**\n\t- Use Shadcn/UI as the primary component library for consistency and accessibility\n\t- Import path: ./components/[component-name]\n\n**Export Conventions:**\n\t- Components MUST use named exports (export const ComponentName = ...)\n\t- Pages MUST use default exports (export default function PageName() {...})\n\n**Toasts:**\n  - Use `sonner` for toasts\"\n  - Sonner component are located in `/app/src/components/ui/sonner.tsx`\n\nUse 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.\n</General UI UX Design Guidelines>"
}
