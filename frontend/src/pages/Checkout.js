import React, { useEffect, useState, useCallback, useRef } from "react";
import { Truck, MapPin, CreditCard, ShieldCheck, AlertTriangle, Check, Store, Zap, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { RelayPicker } from "@/components/commerce/RelayPicker";
import { FALLBACK_IMG } from "@/components/commerce/ProductCard";
import { useCart } from "@/context/CartProvider";
import { useConfig } from "@/context/ConfigProvider";
import { useCurrency } from "@/context/CurrencyProvider";
import { useAuth } from "@/context/AuthProvider";
import { useI18n, LangLink, useLangNavigate } from "@/i18n/I18nProvider";
import Meta from "@/components/common/Meta";
import api from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const CARRIER_ICON = { mondial_relay: Store, home_standard: Truck, home_express: Zap };

// stable module-level field (defining inside render would drop input focus on each keystroke)
function CField({ label, value, onChange, type = "text", required, className, testid }) {
  return (
    <div className={className}>
      <Label className="text-xs">{label}{required && " *"}</Label>
      <Input type={type} value={value} onChange={onChange} data-testid={testid} className="mt-1" />
    </div>
  );
}

export default function Checkout() {
  const { items, subtotalEur, clear } = useCart();
  const { config } = useConfig();
  const { currency, formatPrice } = useCurrency();
  const { customer } = useAuth();
  const { t, lang } = useI18n();
  const navigate = useLangNavigate();

  const [form, setForm] = useState({ email: "", first_name: "", last_name: "", company: "", address1: "", address2: "", city: "", postcode: "", country: "IT", phone: "", vat_number: "", note: "" });
  const [carrier, setCarrier] = useState("");
  const [relayPoint, setRelayPoint] = useState(null);
  const [relayOpen, setRelayOpen] = useState(false);
  const [payment, setPayment] = useState("stripe");
  const [quote, setQuote] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const debounce = useRef(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    if (customer) setForm((f) => ({ ...f, email: f.email || customer.email, first_name: f.first_name || customer.first_name, last_name: f.last_name || customer.last_name }));
  }, [customer]);

  const fetchQuote = useCallback(async () => {
    if (items.length === 0) return;
    const body = { items: items.map((i) => ({ slug: i.slug, qty: i.qty })), country: form.country, carrier_id: carrier || null, vat_number: form.vat_number || null, currency, promo_code: promoCode || null };
    try {
      const res = await api.post("/checkout/quote", body);
      setQuote(res.data);
      if (!carrier || !res.data.carriers.find((c) => c.id === carrier)) setCarrier(res.data.chosen_carrier);
    } catch (e) {}
  }, [items, form.country, form.vat_number, carrier, currency, promoCode]);

  useEffect(() => { clearTimeout(debounce.current); debounce.current = setTimeout(fetchQuote, 250); return () => clearTimeout(debounce.current); }, [fetchQuote]);
  useEffect(() => { setRelayPoint(null); }, [form.country]);

  if (items.length === 0) return (
    <div className="container-max px-4 py-20 text-center">
      <Meta title={t("checkout.title")} path="/checkout" />
      <p className="font-display text-2xl">{t("checkout.emptyCartRedirect")}</p>
      <Button asChild className="mt-5 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]"><LangLink to="/shop">{t("common.continueShopping")}</LangLink></Button>
    </div>
  );

  const countries = config?.countries || [];
  const selectedCarrier = quote?.carriers?.find((c) => c.id === carrier);
  const needsRelay = selectedCarrier?.requires_relay_point;
  const hasWarning = quote?.warnings?.length > 0;
  const remaining = quote && !quote.qualifies_free ? quote.free_threshold_eur - quote.subtotal_eur : 0;
  const promoApplied = quote?.promo?.applied;
  const promoFailed = promoCode && quote?.promo && !quote.promo.applied;
  const applyPromo = () => { const c = promoInput.trim().toUpperCase(); if (c) setPromoCode(c); };
  const removePromo = () => { setPromoCode(""); setPromoInput(""); };

  const validate = () => {
    for (const f of ["email", "first_name", "last_name", "address1", "city", "postcode"]) {
      if (!form[f]) { toast.error(`${t("common.required")}: ${t("checkout." + (f === "first_name" ? "firstName" : f === "last_name" ? "lastName" : f === "address1" ? "address1" : f))}`); return false; }
    }
    if (needsRelay && !relayPoint) { toast.error(t("checkout.selectRelay")); return false; }
    return true;
  };

  const placeOrder = async () => {
    if (hasWarning) { toast.error(quote.warnings[0].message); return; }
    if (!validate()) return;
    setPlacing(true);
    try {
      const payload = {
        items: items.map((i) => ({ slug: i.slug, qty: i.qty })),
        email: form.email,
        shipping_address: { first_name: form.first_name, last_name: form.last_name, company: form.company, address1: form.address1, address2: form.address2, city: form.city, postcode: form.postcode, country: form.country, phone: form.phone },
        carrier_id: carrier, relay_point: relayPoint, vat_number: form.vat_number || null,
        currency, lang, note: form.note, promo_code: promoCode || null,
      };
      const orderRes = await api.post("/orders", payload);
      const order = orderRes.data;
      if (payment === "stripe") {
        const s = await api.post("/payments/stripe/create-session", { order_id: order.id, origin_url: window.location.origin });
        window.location.href = s.data.url;
      } else {
        await api.post("/payments/paypal/create-order", { order_id: order.id });
        await api.post("/payments/paypal/capture", { order_id: order.id });
        clear();
        navigate(`/order/success?order_id=${order.id}`);
      }
    } catch (e) {
      toast.error(e?.response?.data?.detail || t("auth.error"));
      setPlacing(false);
    }
  };

  return (
    <div className="container-max px-4 sm:px-6 lg:px-8 py-8">
      <Meta title={t("checkout.title")} path="/checkout" />
      <LangLink to="/cart" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"><ChevronLeft width={15} height={15} /> {t("checkout.backToCart")}</LangLink>
      <h1 className="font-display text-3xl mb-6">{t("checkout.title")}</h1>

      <div className="grid lg:grid-cols-[1fr_400px] gap-8">
        <div className="space-y-6">
          {/* contact */}
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="font-display text-lg mb-3 flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-white text-xs">1</span> {t("checkout.contact")}</h2>
            <div><Label className="text-xs">{t("checkout.email")} *</Label><Input type="email" value={form.email} onChange={set("email")} data-testid="checkout-email-input" className="mt-1" /></div>
          </section>

          {/* shipping */}
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="font-display text-lg mb-3 flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-white text-xs">2</span> {t("checkout.shippingAddress")}</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <CField label={t("checkout.firstName")} value={form.first_name} onChange={set("first_name")} required testid="checkout-first_name-input" />
              <CField label={t("checkout.lastName")} value={form.last_name} onChange={set("last_name")} required testid="checkout-last_name-input" />
              <CField label={t("checkout.company")} value={form.company} onChange={set("company")} className="sm:col-span-2" testid="checkout-company-input" />
              <CField label={t("checkout.address1")} value={form.address1} onChange={set("address1")} required className="sm:col-span-2" testid="checkout-address1-input" />
              <CField label={t("checkout.address2")} value={form.address2} onChange={set("address2")} className="sm:col-span-2" testid="checkout-address2-input" />
              <CField label={t("checkout.city")} value={form.city} onChange={set("city")} required testid="checkout-city-input" />
              <CField label={t("checkout.postcode")} value={form.postcode} onChange={set("postcode")} required testid="checkout-postcode-input" />
              <div><Label className="text-xs">{t("checkout.country")} *</Label>
                <Select value={form.country} onValueChange={(v) => setForm((f) => ({ ...f, country: v }))}>
                  <SelectTrigger className="mt-1" data-testid="checkout-country-select"><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-64">{countries.map((c) => <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <CField label={t("checkout.phone")} value={form.phone} onChange={set("phone")} testid="checkout-phone-input" />
            </div>
            <div className="mt-3"><Label className="text-xs">{t("checkout.vatNumber")}</Label>
              <Input value={form.vat_number} onChange={set("vat_number")} data-testid="checkout-vat-input" className="mt-1" placeholder="e.g. FR12345678901" />
              {form.vat_number && quote && (quote.vat_number_valid ? <p className="text-xs text-[hsl(var(--brand-olive))] mt-1 flex items-center gap-1"><Check width={12} height={12} /> {t("checkout.vatValid")}</p> : <p className="text-xs text-[hsl(var(--destructive))] mt-1">{t("checkout.vatInvalid")}</p>)}
              <p className="text-[11px] text-muted-foreground mt-1">{t("checkout.vatB2bNote")}</p>
            </div>
          </section>

          {/* delivery */}
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="font-display text-lg mb-3 flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-white text-xs">3</span> {t("checkout.deliveryMethod")}</h2>
            {hasWarning && (
              <div className="mb-3 rounded-lg bg-[hsl(var(--destructive))]/10 border border-[hsl(var(--destructive))]/30 p-3 text-sm text-[hsl(var(--destructive))] flex items-start gap-2" data-testid="checkout-alcohol-warning"><AlertTriangle width={16} height={16} className="shrink-0 mt-0.5" /> {quote.warnings[0].message}</div>
            )}
            <RadioGroup value={carrier} onValueChange={setCarrier} data-testid="checkout-carrier-radio-group" className="space-y-2">
              {quote?.carriers?.map((c) => { const Icon = CARRIER_ICON[c.id] || Truck; return (
                <label key={c.id} className={cn("flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-colors", carrier === c.id ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5" : "hover:bg-[hsl(var(--accent))]/40")}>
                  <RadioGroupItem value={c.id} data-testid={`carrier-${c.id}`} />
                  <Icon width={20} height={20} className="text-[hsl(var(--brand-olive))]" />
                  <div className="flex-1"><p className="text-sm font-medium">{c.name}</p><p className="text-xs text-muted-foreground">{c.eta_days} {t("order.estimatedDelivery").toLowerCase()}</p></div>
                  <span className="text-sm font-semibold tabular">{c.free || c.price_eur === 0 ? t("common.free") : formatPrice(c.price_eur)}</span>
                </label>
              ); })}
            </RadioGroup>
            {needsRelay && (
              <div className="mt-3 rounded-xl bg-[hsl(var(--brand-sand))] p-3">
                {relayPoint ? (
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2"><MapPin width={16} height={16} className="text-[hsl(var(--primary))] mt-0.5" /><div><p className="text-sm font-medium">{relayPoint.name}</p><p className="text-xs text-muted-foreground">{relayPoint.address}, {relayPoint.postcode} {relayPoint.city}</p></div></div>
                    <Button variant="ghost" size="sm" onClick={() => setRelayOpen(true)} data-testid="checkout-change-relay-button">{t("checkout.change")}</Button>
                  </div>
                ) : (
                  <Button variant="outline" onClick={() => setRelayOpen(true)} data-testid="checkout-open-relay-picker-button" className="w-full"><MapPin width={16} height={16} className="mr-1" /> {t("checkout.selectRelay")}</Button>
                )}
              </div>
            )}
          </section>

          {/* payment */}
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="font-display text-lg mb-3 flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-white text-xs">4</span> {t("checkout.paymentMethod")}</h2>
            <RadioGroup value={payment} onValueChange={setPayment} className="space-y-2">
              <label className={cn("flex items-center gap-3 rounded-xl border p-3 cursor-pointer", payment === "stripe" ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5" : "")}>
                <RadioGroupItem value="stripe" data-testid="payment-stripe" /><CreditCard width={20} height={20} className="text-[hsl(var(--brand-sea))]" />
                <div className="flex-1"><p className="text-sm font-medium">{t("checkout.payWithCard")}</p><p className="text-xs text-muted-foreground">Visa, Mastercard, Apple Pay, Google Pay \u00b7 Test mode</p></div>
              </label>
              <label className={cn("flex items-center gap-3 rounded-xl border p-3 cursor-pointer", payment === "paypal" ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5" : "")}>
                <RadioGroupItem value="paypal" data-testid="payment-paypal" /><span className="font-bold text-[#003087] text-sm w-5">P</span>
                <div className="flex-1"><p className="text-sm font-medium">{t("checkout.payWithPaypal")}</p><p className="text-xs text-muted-foreground">{t("order.demoPaypalNote")}</p></div>
              </label>
            </RadioGroup>
            <p className="mt-3 text-xs text-muted-foreground flex items-center gap-1"><ShieldCheck width={13} height={13} /> {t("checkout.secureNote")}</p>
            <div className="mt-3"><Label className="text-xs">{t("checkout.noteOptional")}</Label><Textarea value={form.note} onChange={set("note")} className="mt-1" rows={2} /></div>
          </section>
        </div>

        {/* summary */}
        <aside>
          <div className="rounded-2xl border bg-[hsl(var(--secondary))] p-5 sticky top-28">
            <h2 className="font-display text-lg mb-4">{t("checkout.orderSummary")}</h2>
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {items.map((it) => (
                <div key={it.slug} className="flex gap-3 items-center">
                  <div className="relative"><img src={it.image || FALLBACK_IMG} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} alt={it.name} className="h-12 w-10 rounded object-contain bg-[hsl(var(--brand-paper))]" /><span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[hsl(var(--brand-charcoal))] text-[10px] text-white">{it.qty}</span></div>
                  <span className="flex-1 text-xs leading-tight line-clamp-2">{it.name}</span>
                  <span className="text-xs font-medium tabular">{formatPrice(it.price_eur * it.qty)}</span>
                </div>
              ))}
            </div>
            <Separator className="my-4" />
            {/* Promo code */}
            <div className="mb-4" data-testid="checkout-promo-section">
              {promoApplied ? (
                <div className="flex items-center justify-between rounded-lg bg-[hsl(var(--brand-olive))]/10 border border-[hsl(var(--brand-olive))]/30 px-3 py-2">
                  <span className="flex items-center gap-1.5 text-sm text-[hsl(var(--brand-olive))]"><Check width={14} height={14} /> {t("checkout.promoApplied")}: <strong className="font-mono">{quote.promo.code}</strong></span>
                  <button onClick={removePromo} data-testid="checkout-promo-remove" className="text-xs text-muted-foreground hover:text-[hsl(var(--destructive))] underline">{t("checkout.promoRemove")}</button>
                </div>
              ) : (
                <div>
                  <div className="flex gap-2">
                    <Input value={promoInput} onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyPromo(); } }}
                      placeholder={t("checkout.promoPlaceholder")} className="h-9 font-mono text-sm" data-testid="checkout-promo-input" />
                    <Button type="button" variant="outline" onClick={applyPromo} data-testid="checkout-promo-apply" className="h-9 shrink-0">{t("checkout.promoApply")}</Button>
                  </div>
                  {promoFailed && (
                    <p className="text-xs text-[hsl(var(--destructive))] mt-1.5" data-testid="checkout-promo-error">
                      {quote.promo.reason === "min_subtotal"
                        ? t("checkout.promoMinSubtotal", { amount: formatPrice(quote.promo.min_subtotal_eur) })
                        : quote.promo.reason === "expired" ? t("checkout.promoExpired") : t("checkout.promoInvalid")}
                    </p>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">{t("common.subtotal")}</span><span className="tabular" data-testid="checkout-summary-subtotal">{formatPrice(quote?.subtotal_eur ?? subtotalEur)}</span></div>
              {quote?.discount_eur > 0 && (
                <div className="flex justify-between text-[hsl(var(--brand-olive))]"><span className="flex items-center gap-1">{t("checkout.discount")} {promoApplied && <span className="font-mono text-xs">({quote.promo.code})</span>}</span><span className="tabular" data-testid="checkout-summary-discount">-{formatPrice(quote.discount_eur)}</span></div>
              )}
              <div className="flex justify-between"><span className="text-muted-foreground">{t("common.shipping")}</span><span className="tabular" data-testid="checkout-summary-shipping">{quote ? (quote.shipping_eur === 0 ? t("common.free") : formatPrice(quote.shipping_eur)) : "\u2014"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t("common.vat")} {quote ? `(${Math.round(quote.vat_rate * 100)}%)` : ""}</span><span className="tabular" data-testid="checkout-summary-vat">{quote ? formatPrice(quote.vat_eur) : "\u2014"}</span></div>
              {quote?.reverse_charge && <p className="text-xs text-[hsl(var(--brand-olive))]">{t("checkout.reverseChargeApplied")}</p>}
              {quote?.export_zero_rated && <p className="text-xs text-muted-foreground">{t("checkout.exportNote")}</p>}
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between items-baseline"><span className="font-display text-base">{t("common.total")}</span><span className="font-display text-xl tabular" data-testid="checkout-summary-total">{quote ? formatPrice(quote.total_eur) : "\u2014"}</span></div>
            {remaining > 0 && <p className="mt-2 text-xs text-[hsl(var(--brand-olive))]">{t("checkout.freeShippingRemaining", { amount: formatPrice(remaining) })}</p>}
            <Button onClick={placeOrder} disabled={placing || hasWarning} data-testid="checkout-submit-payment-button" className="w-full mt-5 h-12 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))] text-base">
              {placing ? t("checkout.processing") : t("checkout.placeOrder")}
            </Button>
          </div>
        </aside>
      </div>

      <RelayPicker open={relayOpen} onOpenChange={setRelayOpen} country={form.country} initialPostcode={form.postcode} onSelect={setRelayPoint} />
    </div>
  );
}
