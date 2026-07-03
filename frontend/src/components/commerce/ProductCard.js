import React from "react";
import { ShoppingBag, MapPin } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { LangLink } from "@/i18n/I18nProvider";
import { useCart } from "@/context/CartProvider";
import { useI18n } from "@/i18n/I18nProvider";
import { Price } from "@/components/common/Price";
import { CertBadges } from "@/components/common/CertBadges";
import { StarRating } from "@/components/common/StarRating";

export const FALLBACK_IMG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='500'><rect width='100%25' height='100%25' fill='%23FBF6EA'/><text x='50%25' y='50%25' font-family='Georgia' font-size='22' fill='%23C65A3A' text-anchor='middle'>Sapori del Bel\u00ece</text></svg>";

export function ProductCard({ product }) {
  const { addItem } = useCart();
  const { t } = useI18n();
  const onAdd = (e) => { e.preventDefault(); e.stopPropagation(); addItem(product, 1); };
  return (
    <LangLink to={`/product/${product.slug}`} data-testid="product-card"
      className="group flex flex-col rounded-2xl border bg-card shadow-[var(--shadow-card)] overflow-hidden transition-[box-shadow,transform] duration-200 hover:shadow-[var(--shadow-soft)] hover:-translate-y-0.5">
      <div className="relative bg-[hsl(var(--brand-paper))]">
        <AspectRatio ratio={4 / 5}>
          <img src={product.image || FALLBACK_IMG} alt={product.name} loading="lazy"
            onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
            className="h-full w-full object-contain p-4 mix-blend-multiply" />
        </AspectRatio>
        {product.compare_at_eur && product.compare_at_eur > product.price_eur && (
          <span className="absolute left-3 top-3 rounded-full bg-[hsl(var(--brand-wine))] px-2.5 py-1 text-[11px] font-semibold text-white">{t("common.onSale")}</span>
        )}
        <div className="absolute bottom-3 right-3 translate-y-2 opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <Button size="icon" onClick={onAdd} data-testid="product-card-quick-add-button"
            className="rounded-full bg-[hsl(var(--primary))] text-white shadow-md hover:bg-[hsl(var(--brand-terracotta-dark))]" aria-label={t("common.addToCart")}>
            <ShoppingBag width={18} height={18} />
          </Button>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1 text-[11px] uppercase tracking-wide text-muted-foreground">
          <MapPin width={12} height={12} /> {product.region || "Sicilia"}
        </div>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[hsl(var(--brand-charcoal))]" data-testid="product-card-title">{product.name}</h3>
        {product.rating_count > 0 && <StarRating value={product.rating_avg} count={product.rating_count} size={13} />}
        <CertBadges certifications={product.certifications} dietary={product.dietary} />
        <div className="mt-auto pt-1">
          <Price amountEur={product.price_eur} compareAtEur={product.compare_at_eur} />
        </div>
      </div>
    </LangLink>
  );
}
