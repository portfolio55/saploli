import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ChevronRight, Minus, Plus, ShoppingBag, Truck, ShieldCheck, RotateCcw, ZoomIn, MapPin, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard, FALLBACK_IMG } from "@/components/commerce/ProductCard";
import { FrequentlyBoughtTogether } from "@/components/commerce/FrequentlyBoughtTogether";
import { CertBadges } from "@/components/common/CertBadges";
import { StarRating } from "@/components/common/StarRating";
import { Price } from "@/components/common/Price";
import { Reviews } from "@/components/commerce/Reviews";
import { LangLink, useI18n } from "@/i18n/I18nProvider";
import { useCart } from "@/context/CartProvider";
import Meta from "@/components/common/Meta";
import api from "@/lib/api";

export default function Product() {
  const { slug } = useParams();
  const { t, lang } = useI18n();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setLoading(true); window.scrollTo(0, 0); setQty(1);
    api.get(`/products/${slug}`, { params: { lang } }).then((r) => setProduct(r.data)).catch(() => setProduct(null)).finally(() => setLoading(false));
  }, [slug, lang]);

  if (loading) return (
    <div className="container-max px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-2 gap-10">
      <Skeleton className="h-[460px] rounded-2xl" /><div className="space-y-4"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-6 w-1/3" /><Skeleton className="h-24 w-full" /><Skeleton className="h-12 w-full" /></div>
    </div>
  );
  if (!product) return <div className="container-max px-4 py-24 text-center text-muted-foreground">{t("common.noResults")}</div>;

  const img = product.image || FALLBACK_IMG;
  const jsonLd = { "@context": "https://schema.org", "@type": "Product", name: product.name, image: product.image, description: product.description, sku: product.sku, brand: { "@type": "Brand", name: "Sapori del Belìe" }, offers: { "@type": "Offer", price: product.price_eur, priceCurrency: "EUR", availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } };

  return (
    <div className="container-max px-4 sm:px-6 lg:px-8 py-8">
      <Meta title={product.name} description={(product.description || "").slice(0, 160)} path={`/product/${slug}`} image={product.image} type="product" jsonLd={jsonLd} />
      <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
        <LangLink to="/" className="hover:text-foreground">{t("nav.home")}</LangLink><ChevronRight width={13} height={13} />
        <LangLink to={`/shop/${product.category_slug}`} className="hover:text-foreground">{product.category_it}</LangLink><ChevronRight width={13} height={13} />
        <span className="text-foreground line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* gallery */}
        <div>
          <Dialog>
            <DialogTrigger asChild>
              <button className="relative w-full rounded-2xl border bg-[hsl(var(--brand-paper))] overflow-hidden group" data-testid="pdp-zoom-open-button">
                <AspectRatio ratio={1}><img src={img} alt={product.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} className="h-full w-full object-contain p-8 mix-blend-multiply" /></AspectRatio>
                <span className="absolute right-3 top-3 rounded-full bg-card/80 p-2 text-muted-foreground group-hover:text-foreground"><ZoomIn width={18} height={18} /></span>
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl"><img src={img} alt={product.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} className="w-full object-contain max-h-[80vh]" /></DialogContent>
          </Dialog>
        </div>

        {/* buy box */}
        <div className="lg:sticky lg:top-28 self-start">
          <div className="flex items-center gap-1 text-xs uppercase tracking-wide text-[hsl(var(--brand-olive))]"><MapPin width={13} height={13} /> {product.region || "Sicilia"}</div>
          <h1 className="font-display text-3xl md:text-4xl tracking-tight mt-2">{product.name}</h1>
          {product.rating_count > 0 && <div className="mt-2"><StarRating value={product.rating_avg} count={product.rating_count} /></div>}
          <div className="mt-3"><CertBadges certifications={product.certifications} dietary={product.dietary} size="md" /></div>
          <div className="mt-4" data-testid="pdp-price"><Price amountEur={product.price_eur} compareAtEur={product.compare_at_eur} size="lg" /></div>

          <div className="mt-4 flex items-center gap-4 text-sm">
            <span className={product.stock > 0 ? "inline-flex items-center gap-1 text-[hsl(var(--brand-olive))]" : "text-[hsl(var(--destructive))]"}>
              <Package width={15} height={15} /> {product.stock > 0 ? t("common.inStock") : t("common.outOfStock")}
            </span>
            <span className="text-muted-foreground" data-testid="pdp-delivery-estimate"><Truck width={14} height={14} className="inline mr-1" />{t("product.shipsIn")} 2-5 {t("order.estimatedDelivery").toLowerCase().includes("day") ? "days" : ""} </span>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-xl border">
              <button className="px-3 py-2.5" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="decrease"><Minus width={16} height={16} /></button>
              <span className="w-10 text-center tabular" data-testid="pdp-quantity-input">{qty}</span>
              <button className="px-3 py-2.5" onClick={() => setQty(qty + 1)} aria-label="increase"><Plus width={16} height={16} /></button>
            </div>
            <Button onClick={() => addItem(product, qty)} disabled={product.stock <= 0} data-testid="pdp-add-to-cart-button" className="flex-1 h-12 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))] text-base">
              <ShoppingBag width={18} height={18} className="mr-2" /> {t("common.addToCart")}
            </Button>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 text-xs text-muted-foreground">
            <div className="flex flex-col items-center gap-1 text-center rounded-xl border bg-card p-3"><ShieldCheck width={18} height={18} className="text-[hsl(var(--brand-olive))]" /> {t("common.secure")}</div>
            <div className="flex flex-col items-center gap-1 text-center rounded-xl border bg-card p-3"><Truck width={18} height={18} className="text-[hsl(var(--brand-olive))]" /> {t("home.valueShipping")}</div>
            <div className="flex flex-col items-center gap-1 text-center rounded-xl border bg-card p-3"><RotateCcw width={18} height={18} className="text-[hsl(var(--brand-olive))]" /> 14 {t("footer.withdrawal")}</div>
          </div>
        </div>
      </div>

      {/* details tabs */}
      <div className="mt-12">
        <Tabs defaultValue="description">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="description">{t("product.description")}</TabsTrigger>
            <TabsTrigger value="ingredients">{t("product.ingredientsAllergens")}</TabsTrigger>
            <TabsTrigger value="nutrition">{t("product.nutrition")}</TabsTrigger>
            <TabsTrigger value="reviews">{t("product.reviews")}{product.rating_count > 0 ? ` (${product.rating_count})` : ""}</TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="mt-5 max-w-3xl">
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line" data-testid="pdp-description">{product.description}</p>
            <div className="mt-4 text-sm text-muted-foreground">{t("product.sku")}: {product.sku}</div>
          </TabsContent>
          <TabsContent value="ingredients" className="mt-5 max-w-3xl"><p className="text-muted-foreground">{t("product.allergenNote")}</p></TabsContent>
          <TabsContent value="nutrition" className="mt-5 max-w-3xl"><p className="text-muted-foreground">{t("product.nutritionNote")}</p></TabsContent>
          <TabsContent value="reviews" className="mt-5 max-w-3xl"><Reviews slug={slug} /></TabsContent>
        </Tabs>
      </div>

      {/* frequently bought together */}
      {product.related?.length > 0 && <FrequentlyBoughtTogether product={product} related={product.related} />}

      {/* related */}
      {product.related?.length > 0 && (
        <div className="mt-14">
          <h2 className="font-display text-2xl tracking-tight mb-5">{t("product.relatedProducts")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">{product.related.slice(0, 4).map((p) => <ProductCard key={p.slug} product={p} />)}</div>
        </div>
      )}
    </div>
  );
}
