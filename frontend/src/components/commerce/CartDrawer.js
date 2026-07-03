import React from "react";
import { Trash2, Plus, Minus, ShoppingBag, Truck } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartProvider";
import { useConfig } from "@/context/ConfigProvider";
import { useI18n, useLangNavigate } from "@/i18n/I18nProvider";
import { Price } from "@/components/common/Price";
import { FALLBACK_IMG } from "@/components/commerce/ProductCard";

const FS_TEXT = {
  it: { pre: "Ti mancano", suf: "alla spedizione gratuita", ok: "Spedizione gratuita sbloccata!" },
  en: { pre: "You are", suf: "away from free shipping", ok: "Free shipping unlocked!" },
  fr: { pre: "Plus que", suf: "pour la livraison offerte", ok: "Livraison offerte débloquée !" },
  de: { pre: "Noch", suf: "bis zum Gratisversand", ok: "Kostenloser Versand freigeschaltet!" },
  es: { pre: "Te faltan", suf: "para el envío gratis", ok: "¡Envío gratis desbloqueado!" },
};

export function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQty, removeItem, subtotalEur, count } = useCart();
  const { t, lang } = useI18n();
  const { config } = useConfig();
  const navigate = useLangNavigate();

  const threshold = Number(config?.site?.free_shipping_threshold_eur ?? 79);
  const remaining = Math.max(0, threshold - subtotalEur);
  const pct = threshold > 0 ? Math.min(100, Math.round((subtotalEur / threshold) * 100)) : 0;
  const fs = FS_TEXT[lang] || FS_TEXT.fr;

  const go = (path) => { setDrawerOpen(false); navigate(path); };

  return (
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent side="right" className="w-[92vw] max-w-md flex flex-col" data-testid="cart-drawer">
        <SheetHeader><SheetTitle className="font-display flex items-center gap-2"><ShoppingBag width={18} height={18} /> {t("cart.title")} ({count})</SheetTitle></SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center gap-3 py-12">
            <ShoppingBag className="text-muted-foreground" width={40} height={40} />
            <p className="font-display text-lg">{t("cart.empty")}</p>
            <p className="text-sm text-muted-foreground">{t("cart.emptySubtitle")}</p>
            <Button onClick={() => go("/shop")} className="mt-2 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">{t("common.continueShopping")}</Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto -mx-2 px-2 divide-y">
              {items.map((it) => (
                <div key={it.slug} className="flex gap-3 py-3" data-testid="cart-drawer-item">
                  <img src={it.image || FALLBACK_IMG} alt={it.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                    className="h-20 w-16 rounded-lg object-contain bg-[hsl(var(--brand-paper))] p-1" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-snug line-clamp-2">{it.name}</p>
                    <Price amountEur={it.price_eur} size="sm" className="mt-1" />
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex items-center rounded-lg border">
                        <button className="px-2 py-1" onClick={() => updateQty(it.slug, it.qty - 1)} aria-label="decrease"><Minus width={13} height={13} /></button>
                        <span className="w-7 text-center text-sm tabular">{it.qty}</span>
                        <button className="px-2 py-1" onClick={() => updateQty(it.slug, it.qty + 1)} aria-label="increase"><Plus width={13} height={13} /></button>
                      </div>
                      <button className="text-muted-foreground hover:text-[hsl(var(--destructive))]" onClick={() => removeItem(it.slug)} aria-label={t("common.remove")}><Trash2 width={16} height={16} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <SheetFooter className="flex-col gap-3 sm:flex-col">
              {threshold > 0 && (
                <div className="w-full rounded-lg bg-[hsl(var(--brand-sand))] p-3" data-testid="cart-free-shipping-bar">
                  <p className="flex items-center gap-1.5 text-xs text-[hsl(var(--brand-charcoal))]">
                    <Truck width={14} height={14} className="text-[hsl(var(--brand-olive))]" />
                    {remaining > 0 ? (
                      <span>{fs.pre} <strong><Price amountEur={remaining} size="sm" className="inline" /></strong> {fs.suf}</span>
                    ) : (
                      <span className="font-medium text-[hsl(var(--brand-olive))]">{fs.ok}</span>
                    )}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                    <div className="h-full rounded-full bg-[hsl(var(--brand-olive))] transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between w-full">
                <span className="text-sm text-muted-foreground">{t("common.subtotal")}</span>
                <Price amountEur={subtotalEur} size="md" />
              </div>
              <p className="text-xs text-muted-foreground">{t("cart.shippingCalculated")}</p>
              <div className="grid grid-cols-2 gap-2 w-full">
                <Button variant="outline" onClick={() => go("/cart")} data-testid="cart-drawer-view-cart-button">{t("cart.title")}</Button>
                <Button onClick={() => go("/checkout")} data-testid="cart-drawer-checkout-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">{t("cart.proceedToCheckout")}</Button>
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
