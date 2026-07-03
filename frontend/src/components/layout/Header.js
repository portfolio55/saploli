import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag, Search, User, Menu, ChevronDown, Truck, Globe, Wine, Droplet, UtensilsCrossed, Cookie, Wheat, Beef, Palette, Gift, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { motion, AnimatePresence } from "framer-motion";
import { LangLink, useI18n, useSwitchLanguage, useLangNavigate } from "@/i18n/I18nProvider";
import { useConfig } from "@/context/ConfigProvider";
import { useCurrency } from "@/context/CurrencyProvider";
import { useCart } from "@/context/CartProvider";
import { useAuth } from "@/context/AuthProvider";

const ICONS = { Wine, Droplet, UtensilsCrossed, Cookie, Wheat, Beef, Palette, Gift };

function Logo() {
  return (
    <LangLink to="/" className="flex items-center gap-2" aria-label="Sapori del Belìce home">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-white font-display text-lg">S</span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg text-[hsl(var(--brand-charcoal))]">Sapori del Belìce</span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--brand-olive))]">Sicilian Gourmet</span>
      </span>
    </LangLink>
  );
}

function LanguageSwitcher() {
  const { config } = useConfig();
  const { lang } = useI18n();
  const switchLang = useSwitchLanguage();
  const langs = config?.languages || [];
  const current = langs.find((l) => l.code === lang);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button data-testid="header-language-switcher" className="flex items-center gap-1 text-xs font-medium text-white/90 hover:text-white transition-colors">
          <Globe width={14} height={14} /> {current ? `${current.flag} ${current.code.toUpperCase()}` : lang.toUpperCase()}
          <ChevronDown width={12} height={12} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[160px]">
        {langs.map((l) => (
          <DropdownMenuItem key={l.code} onClick={() => switchLang(l.code)} data-testid={`lang-option-${l.code}`} className="cursor-pointer gap-2">
            <span>{l.flag}</span> {l.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CurrencySwitcher() {
  const { config } = useConfig();
  const { currency, setCurrency } = useCurrency();
  const currencies = config?.currencies || [];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button data-testid="header-currency-switcher" className="flex items-center gap-1 text-xs font-medium text-white/90 hover:text-white transition-colors">
          {currency} <ChevronDown width={12} height={12} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[120px]">
        {currencies.map((c) => (
          <DropdownMenuItem key={c.code} onClick={() => setCurrency(c.code)} data-testid={`currency-option-${c.code}`} className="cursor-pointer gap-2">
            <span className="w-6">{c.symbol}</span> {c.code}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MegaMenu() {
  const { config } = useConfig();
  const { lang, localized } = useI18n();
  const [open, setOpen] = useState(null);
  const cats = config?.categories || [];
  const timer = useRef(null);
  const enter = (slug) => { clearTimeout(timer.current); setOpen(slug); };
  const leave = () => { timer.current = setTimeout(() => setOpen(null), 120); };
  return (
    <nav className="hidden lg:flex items-center gap-1" onMouseLeave={leave}>
      {cats.map((c) => {
        const Icon = ICONS[c.icon] || Wine;
        const isOpen = open === c.slug;
        return (
          <div key={c.slug} className="static" onMouseEnter={() => enter(c.slug)}>
            <LangLink to={`/shop/${c.slug}`} data-testid="header-mega-menu-trigger"
              className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-[hsl(var(--brand-charcoal))] hover:bg-[hsl(var(--accent))] transition-colors">
              {c.names[lang] || c.names.it}
            </LangLink>
            <AnimatePresence>
              {isOpen && c.subcategories?.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.18 }}
                  className="absolute left-0 right-0 top-full z-50 border-t bg-card shadow-[var(--shadow-float)]">
                  <div className="container-max px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-4 gap-6">
                    <div className="col-span-3 grid grid-cols-3 gap-x-6 gap-y-2">
                      <div className="col-span-3 flex items-center gap-2 mb-1">
                        <Icon width={18} height={18} className="text-[hsl(var(--primary))]" />
                        <span className="font-display text-lg">{c.names[lang] || c.names.it}</span>
                      </div>
                      {c.subcategories.map((sub) => (
                        <a key={sub} href={localized(`/shop/${c.slug}?subcategory=${encodeURIComponent(sub)}`)}
                          className="rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:text-[hsl(var(--primary))] hover:bg-[hsl(var(--accent))]/50 transition-colors">{sub}</a>
                      ))}
                    </div>
                    <div className="col-span-1 rounded-xl bg-[hsl(var(--brand-sand))] p-4 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-[hsl(var(--brand-olive))]">Made in Sicily</p>
                        <p className="font-display text-base mt-1">{c.names[lang] || c.names.it}</p>
                      </div>
                      <LangLink to={`/shop/${c.slug}`} className="mt-3 inline-flex text-sm font-medium text-[hsl(var(--primary))] hover:underline">{config ? "\u2192" : ""} {c.names[lang]}</LangLink>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </nav>
  );
}

function SearchBar({ onDone }) {
  const { t } = useI18n();
  const navigate = useLangNavigate();
  const [q, setQ] = useState("");
  const submit = (e) => { e.preventDefault(); if (q.trim()) { navigate(`/shop?q=${encodeURIComponent(q.trim())}`); onDone && onDone(); } };
  return (
    <form onSubmit={submit} className="relative flex-1">
      <Search width={16} height={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <Input data-testid="header-search-input" value={q} onChange={(e) => setQ(e.target.value)}
        placeholder={t("nav.searchPlaceholder")} className="pl-9 bg-[hsl(var(--brand-paper))]" />
    </form>
  );
}

export function Header() {
  const { t, lang, localized } = useI18n();
  const { config } = useConfig();
  const { count, setDrawerOpen } = useCart();
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const cats = config?.categories || [];

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* announcement bar (configurable from admin) */}
      {config?.site?.announcement?.enabled && (config.site.announcement.text?.[lang] || config.site.announcement.text?.it) && (
        <div className="bg-[hsl(var(--primary))] text-white" data-testid="announcement-bar">
          <div className="container-max px-4 sm:px-6 lg:px-8 flex min-h-8 py-1.5 items-center justify-center text-center text-xs font-medium">
            {config.site.announcement.link ? (
              <a href={config.site.announcement.link} className="hover:underline">{config.site.announcement.text[lang] || config.site.announcement.text.it}</a>
            ) : (
              <span>{config.site.announcement.text[lang] || config.site.announcement.text.it}</span>
            )}
          </div>
        </div>
      )}
      {/* utility bar */}
      <div className="bg-[hsl(var(--brand-charcoal))] text-white">
        <div className="container-max px-4 sm:px-6 lg:px-8 flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-2"><Truck width={14} height={14} /> <span className="hidden sm:inline">{t("home.valueShippingDesc")}</span><span className="sm:hidden">{t("home.madeInSicily")}</span></div>
          <div className="flex items-center gap-4"><LanguageSwitcher /><span className="h-3 w-px bg-white/20" /><CurrencySwitcher /></div>
        </div>
      </div>
      {/* main bar */}
      <div className="border-b bg-card/95 backdrop-blur">
        <div className="container-max px-4 sm:px-6 lg:px-8 flex h-16 items-center gap-4">
          <div className="flex items-center gap-2 lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="header-mobile-menu-button" aria-label="Menu"><Menu /></Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto">
                <SheetHeader><SheetTitle className="font-display text-left">{t("nav.categories")}</SheetTitle></SheetHeader>
                <div className="mt-4"><SearchBar onDone={() => setMobileOpen(false)} /></div>
                <Accordion type="single" collapsible className="mt-4">
                  {cats.map((c) => (
                    <AccordionItem key={c.slug} value={c.slug}>
                      <AccordionTrigger className="text-sm">{c.names[lang] || c.names.it}</AccordionTrigger>
                      <AccordionContent>
                        <div className="flex flex-col gap-1">
                          <a href={localized(`/shop/${c.slug}`)} className="py-1 text-sm font-medium text-[hsl(var(--primary))]">{t("common.viewAll")}</a>
                          {c.subcategories.map((s) => (
                            <a key={s} href={localized(`/shop/${c.slug}?subcategory=${encodeURIComponent(s)}`)} className="py-1 text-sm text-muted-foreground">{s}</a>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </SheetContent>
            </Sheet>
          </div>
          <Logo />
          <div className="hidden md:flex flex-1 max-w-md mx-auto"><SearchBar /></div>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon" data-testid="header-account-button" aria-label={t("nav.account")}
              onClick={() => navigate(localized(isAuthenticated ? "/account" : "/login"))}><User /></Button>
            <Button variant="ghost" size="icon" className="relative" data-testid="header-cart-button" aria-label={t("nav.cart")}
              onClick={() => setDrawerOpen(true)}>
              <ShoppingBag />
              {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[hsl(var(--primary))] px-1 text-[11px] font-semibold text-white" data-testid="header-cart-count">{count}</span>}
            </Button>
          </div>
        </div>
        <div className="hidden lg:block border-t">
          <div className="container-max px-4 sm:px-6 lg:px-8 relative"><MegaMenu /></div>
        </div>
      </div>
    </header>
  );
}
