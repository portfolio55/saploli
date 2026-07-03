import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, Instagram, Facebook, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LangLink, useI18n } from "@/i18n/I18nProvider";
import { useConfig } from "@/context/ConfigProvider";
import api from "@/lib/api";
import { toast } from "sonner";

export function Footer() {
  const { t, lang } = useI18n();
  const { config } = useConfig();
  const [email, setEmail] = useState("");
  const cats = config?.categories || [];
  const site = config?.site || {};
  const contact = site.contact || {};
  const social = site.social || {};
  const phone = contact.phone || "+39 375 793 6615";
  const phoneHref = "tel:" + phone.replace(/[^0-9+]/g, "");
  const address = contact.address || "Valle del Belìce, Sicilia";

  const subscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    try { await api.post("/newsletter", { email, lang }); toast.success(t("home.subscribed")); setEmail(""); }
    catch (err) { toast.error(t("auth.error")); }
  };

  return (
    <footer className="mt-16 bg-[hsl(var(--brand-charcoal))] text-[hsl(var(--brand-sand))]">
      <div className="maiolica-divider" />
      <div className="container-max px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="font-display text-xl">Sapori del Belìce</div>
          <p className="mt-3 text-sm text-white/70 max-w-xs">{t("footer.tagline")}</p>
          <div className="mt-4 space-y-2 text-sm text-white/70">
            <a href={phoneHref} className="flex items-center gap-2 hover:text-white"><Phone width={14} height={14} /> {phone}</a>
            {contact.email && <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-white"><Mail width={14} height={14} /> {contact.email}</a>}
            <span className="flex items-center gap-2"><MapPin width={14} height={14} /> {address}</span>
          </div>
          {(social.instagram || social.facebook || social.whatsapp) && (
            <div className="mt-4 flex items-center gap-3">
              {social.instagram && <a href={social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="text-white/70 hover:text-white"><Instagram width={18} height={18} /></a>}
              {social.facebook && <a href={social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="text-white/70 hover:text-white"><Facebook width={18} height={18} /></a>}
              {social.whatsapp && <a href={`https://wa.me/${String(social.whatsapp).replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="text-white/70 hover:text-white"><MessageCircle width={18} height={18} /></a>}
            </div>
          )}
        </div>
        <div>
          <h3 className="font-display text-base mb-3">{t("footer.shop")}</h3>
          <ul className="space-y-2 text-sm text-white/70">
            {cats.slice(0, 6).map((c) => (
              <li key={c.slug}><LangLink to={`/shop/${c.slug}`} className="hover:text-white">{c.names[lang] || c.names.it}</LangLink></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-base mb-3">{t("footer.customerCare")}</h3>
          <ul className="space-y-2 text-sm text-white/70">
            <li><LangLink to="/about" className="hover:text-white">{t("footer.about")}</LangLink></li>
            <li><LangLink to="/shipping" className="hover:text-white">{t("footer.shipping")}</LangLink></li>
            <li><LangLink to="/faq" className="hover:text-white">{t("footer.faq")}</LangLink></li>
            <li><LangLink to="/contact" className="hover:text-white">{t("footer.contact")}</LangLink></li>
            <li><LangLink to="/terms" className="hover:text-white">{t("footer.terms")}</LangLink></li>
            <li><LangLink to="/privacy" className="hover:text-white">{t("footer.privacy")}</LangLink></li>
            <li><LangLink to="/withdrawal" className="hover:text-white">{t("footer.withdrawal")}</LangLink></li>
          </ul>
        </div>
        <div className="col-span-2 md:col-span-1">
          <h3 className="font-display text-base mb-3">{t("footer.newsletterTitle")}</h3>
          <p className="text-sm text-white/70 mb-3">{t("home.newsletterSubtitle")}</p>
          <form onSubmit={subscribe} className="flex gap-2" data-testid="footer-newsletter-form">
            <Input data-testid="footer-newsletter-email-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder={t("home.newsletterPlaceholder")} className="bg-white/10 border-white/20 text-white placeholder:text-white/50" />
            <Button type="submit" data-testid="footer-newsletter-submit-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))] shrink-0"><Send width={16} height={16} /></Button>
          </form>
          <div className="mt-5">
            <p className="text-[11px] uppercase tracking-wide text-white/50 mb-2">{t("footer.paymentMethods")}</p>
            <div className="flex flex-wrap gap-2 text-[11px]">
              {["VISA", "Mastercard", "PayPal", "Stripe", "Apple Pay"].map((p) => (
                <span key={p} className="rounded bg-white/10 px-2 py-1">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-max px-4 sm:px-6 lg:px-8 py-4 text-xs text-white/50 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} Sapori del Belìce. {t("footer.rights")}</span>
          <span>Made in Sicily · Spedizione internazionale</span>
        </div>
      </div>
    </footer>
  );
}
