import React, { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Truck, MapPin, Package, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useI18n, LangLink } from "@/i18n/I18nProvider";
import { useCurrency } from "@/context/CurrencyProvider";
import { useCart } from "@/context/CartProvider";
import { FALLBACK_IMG } from "@/components/commerce/ProductCard";
import Meta from "@/components/common/Meta";
import api from "@/lib/api";

export default function OrderSuccess() {
  const [sp] = useSearchParams();
  const orderId = sp.get("order_id");
  const sessionId = sp.get("session_id");
  const { t } = useI18n();
  const { formatInCurrency } = useCurrency();
  const { clear } = useCart();
  const [status, setStatus] = useState("checking");
  const [order, setOrder] = useState(null);
  const cleared = useRef(false);

  useEffect(() => {
    let attempts = 0; let timer;
    const finishPaid = (o) => { setOrder(o); setStatus("paid"); if (!cleared.current) { clear(); cleared.current = true; } };
    const pollStripe = async () => {
      try {
        const res = await api.get(`/payments/stripe/status/${sessionId}`);
        if (res.data.payment_status === "paid") { finishPaid(res.data.order); return; }
        if (res.data.status === "expired") { setStatus("failed"); return; }
        if (attempts++ < 6) { timer = setTimeout(pollStripe, 2000); } else { setStatus("failed"); }
      } catch (e) { setStatus("failed"); }
    };
    const fetchOrder = async () => {
      try { const res = await api.get(`/orders/${orderId}`); if (res.data.status === "paid") finishPaid(res.data); else { setOrder(res.data); setStatus(res.data.status === "pending_payment" ? "failed" : "paid"); } }
      catch (e) { setStatus("failed"); }
    };
    if (sessionId) pollStripe(); else if (orderId) fetchOrder(); else setStatus("failed");
    return () => clearTimeout(timer);
    // eslint-disable-next-line
  }, [sessionId, orderId]);

  if (status === "checking") return (
    <div className="container-max px-4 py-24 text-center">
      <Loader2 className="mx-auto animate-spin text-[hsl(var(--primary))]" width={40} height={40} />
      <p className="mt-4 text-lg text-muted-foreground">{t("order.processingPayment")}</p>
    </div>
  );

  if (status === "failed") return (
    <div className="container-max px-4 py-24 text-center">
      <Meta title={t("order.paymentFailed")} path="/order/success" />
      <XCircle className="mx-auto text-[hsl(var(--destructive))]" width={48} height={48} />
      <p className="mt-4 font-display text-2xl">{t("order.paymentFailed")}</p>
      <Button asChild className="mt-6 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]"><LangLink to="/checkout">{t("order.retry")}</LangLink></Button>
    </div>
  );

  return (
    <div className="container-max px-4 sm:px-6 lg:px-8 py-12 max-w-2xl">
      <Meta title={t("order.confirmedTitle")} path="/order/success" />
      <div className="text-center">
        <CheckCircle2 className="mx-auto text-[hsl(var(--brand-olive))]" width={56} height={56} />
        <h1 className="font-display text-3xl mt-3">{t("order.confirmedTitle")}</h1>
        <p className="text-muted-foreground mt-2">{t("order.confirmedSubtitle")}</p>
      </div>
      {order && (
        <div className="mt-8 rounded-2xl border bg-card p-6" data-testid="order-confirmation-card">
          <div className="flex flex-wrap justify-between gap-3">
            <div><p className="text-xs text-muted-foreground">{t("order.orderNumber")}</p><p className="font-semibold" data-testid="order-number">{order.number}</p></div>
            {order.tracking_number && <div><p className="text-xs text-muted-foreground">{t("order.trackingNumber")}</p><p className="font-semibold flex items-center gap-1"><Truck width={14} height={14} /> {order.tracking_number}</p></div>}
            <div><p className="text-xs text-muted-foreground">{t("common.total")}</p><p className="font-semibold tabular">{formatInCurrency(order.total_display, order.currency)}</p></div>
          </div>
          <Separator className="my-4" />
          <div className="space-y-2">
            {order.items?.map((it) => (
              <div key={it.slug} className="flex items-center gap-3">
                <img src={it.image || FALLBACK_IMG} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} alt={it.name} className="h-12 w-10 rounded object-contain bg-[hsl(var(--brand-paper))]" />
                <span className="flex-1 text-sm">{it.name} \u00d7 {it.qty}</span>
              </div>
            ))}
          </div>
          <Separator className="my-4" />
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div><p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><MapPin width={13} height={13} /> {t("order.shippingTo")}</p>{order.shipping_address?.first_name} {order.shipping_address?.last_name}<br />{order.shipping_address?.address1}, {order.shipping_address?.postcode} {order.shipping_address?.city}<br />{order.shipping_address?.country}</div>
            {order.relay_point && <div><p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><Package width={13} height={13} /> {t("order.pickupPoint")}</p>{order.relay_point.name}<br />{order.relay_point.address}, {order.relay_point.postcode} {order.relay_point.city}</div>}
          </div>
        </div>
      )}
      <div className="mt-6 flex justify-center gap-3">
        <Button asChild variant="outline"><LangLink to="/account">{t("order.viewOrders")}</LangLink></Button>
        <Button asChild className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]"><LangLink to="/shop">{t("common.continueShopping")}</LangLink></Button>
      </div>
    </div>
  );
}
