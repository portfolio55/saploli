import React, { useEffect, useRef } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CookieConsent } from "./CookieConsent";
import { WhatsAppWidget } from "./WhatsAppWidget";
import { CartDrawer } from "@/components/commerce/CartDrawer";
import { Toaster } from "@/components/ui/sonner";
import { useI18n } from "@/i18n/I18nProvider";
import { useCurrency } from "@/context/CurrencyProvider";
import api from "@/lib/api";

// One-time geo detection: auto-set currency (and language only at root) on first visit.
function useGeoDetect() {
  const { setCurrency } = useCurrency();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const hasCurrency = localStorage.getItem("sdb_currency");
    const hasLang = localStorage.getItem("sdb_lang");
    if (hasCurrency && hasLang) return;
    api.get("/geo/detect").then((res) => {
      const { currency, language } = res.data || {};
      if (!hasCurrency && currency) setCurrency(currency);
      if (!hasLang && language && language !== "it" && window.location.pathname === "/") {
        localStorage.setItem("sdb_lang", language);
        window.location.replace(`/${language}`);
      } else if (!hasLang && language) {
        localStorage.setItem("sdb_lang", language);
      }
    }).catch(() => {});
  }, [setCurrency]);
}

export function Layout({ children }) {
  useGeoDetect();
  const { lang } = useI18n();
  return (
    <div className="flex min-h-screen flex-col bg-[hsl(var(--background))]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <WhatsAppWidget lang={lang} />
      <CookieConsent />
      <Toaster position="top-right" richColors />
    </div>
  );
}
