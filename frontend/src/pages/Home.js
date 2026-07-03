import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Wine, Droplet, UtensilsCrossed, Cookie, Wheat, Beef, Palette, Gift, ShieldCheck, Truck, Leaf, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LangLink, useI18n } from "@/i18n/I18nProvider";
import { useConfig } from "@/context/ConfigProvider";
import { ProductCard } from "@/components/commerce/ProductCard";
import Meta from "@/components/common/Meta";
import api from "@/lib/api";

const ICONS = { Wine, Droplet, UtensilsCrossed, Cookie, Wheat, Beef, Palette, Gift };
const HERO_IMG = "https://images.unsplash.com/photo-1523071290596-8ad02685dcc0?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200";
const STORY_IMG = "https://images.unsplash.com/photo-1565006112954-68d8515f4636?crop=entropy&cs=srgb&fm=jpg&q=85&w=1000";

export default function Home() {
  const { t, lang } = useI18n();
  const { config } = useConfig();
  const [featured, setFeatured] = useState([]);
  const cats = config?.categories || [];
  const site = config?.site || {};

  // Resolve admin-managed content with graceful fallback to i18n defaults
  const mediaUrl = (u) => (u && u.startsWith("/api/") ? `${process.env.REACT_APP_BACKEND_URL}${u}` : u);
  const heroTitle = site.hero?.title?.[lang] || t("home.heroTitle");
  const heroSubtitle = site.hero?.subtitle?.[lang] || t("home.heroSubtitle");
  const heroImg = mediaUrl(site.hero?.image_url) || HERO_IMG;
  const heroCta = site.hero?.cta_text?.[lang] || t("home.heroCta");
  const storyEnabled = site.story?.enabled !== false;
  const storyTitle = site.story?.title?.[lang] || t("home.ourStoryTitle");
  const storyBody = site.story?.body?.[lang] || t("home.ourStoryText");
  const storyImg = mediaUrl(site.story?.image_url) || STORY_IMG;

  useEffect(() => { api.get("/products/featured").then((r) => setFeatured(r.data)).catch(() => {}); }, []);

  const catImage = (slug) => (featured.find((p) => p.category_slug === slug) || {}).image;

  const values = [
    { icon: Leaf, h: t("home.valueQuality"), p: t("home.valueQualityDesc") },
    { icon: Truck, h: t("home.valueShipping"), p: t("home.valueShippingDesc") },
    { icon: ShieldCheck, h: t("home.valueSecure"), p: t("home.valueSecureDesc") },
    { icon: Award, h: t("home.valueAuthentic"), p: t("home.valueAuthenticDesc") },
  ];

  const jsonLd = { "@context": "https://schema.org", "@type": "Organization", name: "Sapori del Belìce", url: window.location.origin, telephone: "+39 375 793 6615", address: { "@type": "PostalAddress", addressRegion: "Sicilia", addressCountry: "IT" } };

  return (
    <div>
      <Meta title={heroTitle} description={heroSubtitle} path="/" jsonLd={jsonLd} />
      {/* HERO */}
      <section className="hero-wash bg-grain">
        <div className="container-max px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10 items-center py-14 lg:py-20 relative z-10">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-block rounded-full bg-[hsl(var(--brand-olive))]/12 text-[hsl(var(--brand-olive))] px-3 py-1 text-xs font-medium uppercase tracking-wide">{t("home.heroKicker")}</span>
            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl tracking-tight text-balance text-[hsl(var(--brand-charcoal))]">{heroTitle}</h1>
            <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-xl">{heroSubtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))] rounded-xl" data-testid="hero-shop-button"><LangLink to={site.hero?.cta_link || "/shop"}>{heroCta} <ArrowRight width={18} height={18} className="ml-1" /></LangLink></Button>
              <Button asChild size="lg" variant="outline" className="rounded-xl"><LangLink to="/shop/vini-birre-liquori">{t("home.heroCta2")}</LangLink></Button>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="relative">
            <img src={heroImg} alt="Sicilian gourmet" className="rounded-3xl shadow-[var(--shadow-float)] object-cover w-full h-[300px] lg:h-[440px]" />
            <div className="absolute -bottom-5 -left-3 rounded-2xl bg-card shadow-[var(--shadow-soft)] px-4 py-3 hidden sm:flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[hsl(var(--brand-citrus))]/20 text-[hsl(var(--brand-citrus))]"><Award width={18} height={18} /></span>
              <div><p className="text-xs text-muted-foreground">{t("home.madeInSicily")}</p><p className="text-sm font-semibold">632+ {t("shop.productsCount")}</p></div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* VALUES */}
      {site.trust_badges_enabled !== false && (
      <section className="border-y bg-card">
        <div className="container-max px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6 py-8">
          {values.map((v, i) => { const Icon = v.icon; return (
            <div key={i} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--accent))] text-[hsl(var(--brand-olive))]"><Icon width={20} height={20} /></span>
              <div><p className="font-semibold text-sm">{v.h}</p><p className="text-xs text-muted-foreground">{v.p}</p></div>
            </div>
          ); })}
        </div>
      </section>
      )}

      {/* CATEGORIES */}
      <section className="container-max px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-2xl md:text-3xl tracking-tight">{t("home.shopByCategory")}</h2>
          <LangLink to="/shop" className="text-sm font-medium text-[hsl(var(--primary))] hover:underline">{t("common.viewAll")}</LangLink>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cats.map((c) => { const Icon = ICONS[c.icon] || Wine; const img = catImage(c.slug); return (
            <LangLink key={c.slug} to={`/shop/${c.slug}`} data-testid={`home-category-${c.slug}`}
              className="group relative overflow-hidden rounded-2xl border bg-card shadow-[var(--shadow-card)] aspect-[4/3] flex flex-col justify-end p-4 transition-[box-shadow,transform] hover:shadow-[var(--shadow-soft)] hover:-translate-y-0.5">
              {img ? <img src={img} alt={c.names[lang]} className="absolute inset-0 h-full w-full object-contain p-6 mix-blend-multiply opacity-90" /> : null}
              <div className="absolute inset-0 bg-gradient-to-t from-[hsl(var(--brand-charcoal))]/55 to-transparent" />
              <div className="relative z-10 flex items-center gap-2 text-white">
                <Icon width={18} height={18} /><span className="font-display text-base leading-tight">{c.names[lang] || c.names.it}</span>
              </div>
            </LangLink>
          ); })}
        </div>
      </section>

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="container-max px-4 sm:px-6 lg:px-8 pb-12 lg:pb-16">
          <h2 className="font-display text-2xl md:text-3xl tracking-tight mb-6">{t("home.featured")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {featured.slice(0, 8).map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      )}

      {/* STORY */}
      {storyEnabled && (
        <section className="bg-[hsl(var(--brand-sand))] bg-grain">
          <div className="container-max px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10 items-center py-14 relative z-10">
            <img src={storyImg} alt="Sicily" className="rounded-3xl shadow-[var(--shadow-soft)] object-cover w-full h-[280px] lg:h-[380px]" />
            <div>
              <span className="text-xs uppercase tracking-wide text-[hsl(var(--brand-olive))]">{t("home.madeInSicily")}</span>
              <h2 className="font-display text-2xl md:text-3xl tracking-tight mt-2">{storyTitle}</h2>
              <p className="mt-4 text-muted-foreground leading-relaxed whitespace-pre-line">{storyBody}</p>
              <Button asChild className="mt-6 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))] rounded-xl"><LangLink to="/about">{t("footer.about")} <ArrowRight width={16} height={16} className="ml-1" /></LangLink></Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
