import React from "react";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartProvider";
import { useI18n, LangLink, useLangNavigate } from "@/i18n/I18nProvider";
import { Price } from "@/components/common/Price";
import { FALLBACK_IMG } from "@/components/commerce/ProductCard";
import Meta from "@/components/common/Meta";

export default function Cart() {
  const { items, updateQty, removeItem, subtotalEur, count } = useCart();
  const { t } = useI18n();
  const navigate = useLangNavigate();

  return (
    <div className="container-max px-4 sm:px-6 lg:px-8 py-10">
      <Meta title={t("cart.title")} path="/cart" />
      <h1 className="font-display text-3xl mb-6">{t("cart.title")}</h1>
      {items.length === 0 ? (
        <div className="rounded-2xl border bg-card p-12 text-center">
          <ShoppingBag className="mx-auto text-muted-foreground" width={44} height={44} />
          <p className="font-display text-xl mt-3">{t("cart.empty")}</p>
          <p className="text-muted-foreground">{t("cart.emptySubtitle")}</p>
          <Button asChild className="mt-5 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]"><LangLink to="/shop">{t("common.continueShopping")}</LangLink></Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-3">
            {items.map((it) => (
              <div key={it.slug} className="flex gap-4 rounded-2xl border bg-card p-4" data-testid="cart-line-item">
                <img src={it.image || FALLBACK_IMG} alt={it.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} className="h-24 w-20 rounded-lg object-contain bg-[hsl(var(--brand-paper))] p-1" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium leading-snug">{it.name}</p>
                  <Price amountEur={it.price_eur} size="sm" className="mt-1" />
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex items-center rounded-lg border">
                      <button className="px-2.5 py-1.5" onClick={() => updateQty(it.slug, it.qty - 1)} aria-label="decrease"><Minus width={14} height={14} /></button>
                      <span className="w-8 text-center text-sm tabular">{it.qty}</span>
                      <button className="px-2.5 py-1.5" onClick={() => updateQty(it.slug, it.qty + 1)} aria-label="increase"><Plus width={14} height={14} /></button>
                    </div>
                    <button className="text-muted-foreground hover:text-[hsl(var(--destructive))] flex items-center gap-1 text-sm" onClick={() => removeItem(it.slug)}><Trash2 width={15} height={15} /> {t("common.remove")}</button>
                  </div>
                </div>
                <div className="text-right"><Price amountEur={it.price_eur * it.qty} /></div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-1">
            <div className="rounded-2xl border bg-[hsl(var(--secondary))] p-5 sticky top-28">
              <h2 className="font-display text-lg mb-4">{t("cart.orderSummary")}</h2>
              <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">{t("common.subtotal")} ({count})</span><Price amountEur={subtotalEur} size="sm" /></div>
              <p className="text-xs text-muted-foreground mt-2">{t("cart.taxesNote")}</p>
              <Button onClick={() => navigate("/checkout")} data-testid="cart-checkout-button" className="w-full mt-5 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">{t("cart.proceedToCheckout")} <ArrowRight width={16} height={16} className="ml-1" /></Button>
              <LangLink to="/shop" className="block text-center text-sm text-[hsl(var(--primary))] hover:underline mt-3">{t("common.continueShopping")}</LangLink>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
