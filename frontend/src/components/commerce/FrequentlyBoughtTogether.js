import React, { useMemo, useState, useEffect } from "react";
import { Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FALLBACK_IMG } from "@/components/commerce/ProductCard";
import { useCart } from "@/context/CartProvider";
import { useCurrency } from "@/context/CurrencyProvider";
import { useI18n, LangLink } from "@/i18n/I18nProvider";

export function FrequentlyBoughtTogether({ product, related }) {
  const { t } = useI18n();
  const { addItem } = useCart();
  const { formatPrice } = useCurrency();

  const bundle = useMemo(
    () => [product, ...(related || [])].filter(Boolean).slice(0, 3),
    [product, related]
  );
  const [selected, setSelected] = useState(() => bundle.map((b) => b.slug));
  useEffect(() => { setSelected(bundle.map((b) => b.slug)); }, [bundle]);

  if (bundle.length < 2) return null;

  const toggle = (slug) => {
    if (slug === product.slug) return; // main product always included
    setSelected((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]));
  };

  const chosen = bundle.filter((b) => selected.includes(b.slug));
  const total = chosen.reduce((sum, b) => sum + (b.price_eur || 0), 0);
  const addAll = () => chosen.forEach((b) => addItem(b, 1));

  return (
    <div className="mt-14" data-testid="frequently-bought-together">
      <h2 className="font-display text-2xl tracking-tight mb-5">{t("product.frequentlyBoughtTogether")}</h2>
      <div className="rounded-2xl border bg-card p-5 flex flex-col lg:flex-row lg:items-center gap-6">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {bundle.map((b, idx) => (
            <React.Fragment key={b.slug}>
              {idx > 0 && <Plus width={18} height={18} className="text-muted-foreground shrink-0" />}
              <div className="relative flex flex-col items-center w-28">
                <label className="absolute left-1 top-1 z-10 bg-card/80 rounded p-0.5">
                  <Checkbox checked={selected.includes(b.slug)} onCheckedChange={() => toggle(b.slug)}
                    disabled={b.slug === product.slug} data-testid={`fbt-check-${idx}`} />
                </label>
                <LangLink to={`/product/${b.slug}`} className="block w-full">
                  <div className="rounded-xl border bg-[hsl(var(--brand-paper))] overflow-hidden aspect-square grid place-items-center">
                    <img src={b.image || FALLBACK_IMG} alt={b.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                      className="h-full w-full object-contain p-3 mix-blend-multiply" />
                  </div>
                </LangLink>
                <p className="mt-1.5 text-[11px] leading-tight text-center line-clamp-2">{b.name}</p>
                <p className="text-xs font-semibold tabular">{formatPrice(b.price_eur)}</p>
              </div>
            </React.Fragment>
          ))}
        </div>
        <div className="lg:w-56 shrink-0 lg:border-l lg:pl-6">
          <p className="text-sm text-muted-foreground">{t("product.bundleTotal")} ({chosen.length})</p>
          <p className="font-display text-2xl tabular mt-1" data-testid="fbt-total">{formatPrice(total)}</p>
          <Button onClick={addAll} disabled={chosen.length === 0} data-testid="fbt-add-button"
            className="w-full mt-3 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">
            <ShoppingBag width={16} height={16} className="mr-2" /> {t("product.addSelectedToCart")}
          </Button>
        </div>
      </div>
    </div>
  );
}
