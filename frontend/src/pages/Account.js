import React, { useEffect, useState } from "react";
import { Package, MapPin, LogOut, Plus, Trash2, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useI18n, useLangNavigate } from "@/i18n/I18nProvider";
import { useAuth } from "@/context/AuthProvider";
import { useCurrency } from "@/context/CurrencyProvider";
import { useConfig } from "@/context/ConfigProvider";
import Meta from "@/components/common/Meta";
import api from "@/lib/api";
import { toast } from "sonner";

export default function Account() {
  const { t, lang } = useI18n();
  const { isAuthenticated, customer, logout } = useAuth();
  const { formatInCurrency } = useCurrency();
  const { config } = useConfig();
  const navigate = useLangNavigate();
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [addr, setAddr] = useState({ first_name: "", last_name: "", address1: "", city: "", postcode: "", country: "IT" });

  useEffect(() => {
    if (!isAuthenticated) { navigate("/login"); return; }
    api.get("/account/orders").then((r) => setOrders(r.data)).catch(() => {});
    api.get("/account/addresses").then((r) => setAddresses(r.data)).catch(() => {});
    // eslint-disable-next-line
  }, [isAuthenticated]);

  const statusColor = (s) => ({ paid: "text-[hsl(var(--brand-olive))]", pending_payment: "text-[hsl(var(--brand-citrus))]", shipped: "text-[hsl(var(--brand-sea))]" }[s] || "text-muted-foreground");

  const addAddress = async (e) => {
    e.preventDefault();
    try { const r = await api.post("/account/addresses", addr); setAddresses(r.data); setShowForm(false); toast.success(t("common.save")); }
    catch (err) { toast.error(t("auth.error")); }
  };
  const delAddress = async (id) => { const r = await api.delete(`/account/addresses/${id}`); setAddresses(r.data); };

  const doLogout = () => { logout(); navigate("/"); };

  const ADMIN_LABEL = {
    it: { title: "Area amministrazione", desc: "Gestisci prodotti, ordini, contenuti e impostazioni.", cta: "Apri il back-office" },
    en: { title: "Administration area", desc: "Manage products, orders, content and settings.", cta: "Open the back-office" },
    fr: { title: "Espace administrateur", desc: "Gérez produits, commandes, contenu et réglages du site.", cta: "Ouvrir le back-office" },
    de: { title: "Verwaltungsbereich", desc: "Produkte, Bestellungen, Inhalte und Einstellungen verwalten.", cta: "Back-office öffnen" },
    es: { title: "Área de administración", desc: "Gestiona productos, pedidos, contenido y ajustes.", cta: "Abrir el back-office" },
  };
  const al = ADMIN_LABEL[lang] || ADMIN_LABEL.fr;

  return (
    <div className="container-max px-4 sm:px-6 lg:px-8 py-10">
      <Meta title={t("account.title")} path="/account" />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-3xl">{t("account.title")}</h1><p className="text-muted-foreground">{t("account.welcome")}, {customer?.first_name || customer?.email}</p></div>
        <Button variant="outline" onClick={doLogout} data-testid="account-logout-button"><LogOut width={16} height={16} className="mr-1" /> {t("account.logout")}</Button>
      </div>

      {customer?.role === "admin" && (
        <a href="/admin" data-testid="account-admin-link"
          className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[hsl(var(--primary))]/30 bg-[hsl(var(--primary))]/5 p-5 transition-colors hover:bg-[hsl(var(--primary))]/10">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[hsl(var(--primary))] text-white"><ShieldCheck width={22} height={22} /></span>
            <div>
              <p className="font-display text-lg leading-tight text-[hsl(var(--brand-charcoal))]">{al.title}</p>
              <p className="text-sm text-muted-foreground">{al.desc}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-medium text-white">
            {al.cta} <ArrowRight width={16} height={16} />
          </span>
        </a>
      )}
      <Tabs defaultValue="orders">
        <TabsList><TabsTrigger value="orders" data-testid="account-orders-tab"><Package width={15} height={15} className="mr-1" /> {t("account.myOrders")}</TabsTrigger><TabsTrigger value="addresses" data-testid="account-addresses-tab"><MapPin width={15} height={15} className="mr-1" /> {t("account.myAddresses")}</TabsTrigger></TabsList>
        <TabsContent value="orders" className="mt-5">
          {orders.length === 0 ? <p className="text-muted-foreground py-8 text-center">{t("account.noOrders")}</p> : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="rounded-xl border bg-card p-4 flex flex-wrap items-center justify-between gap-3" data-testid="account-order-row">
                  <div><p className="font-medium">{o.number}</p><p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</p></div>
                  <div className="text-sm">{o.items?.length} {t("cart.items")}</div>
                  <div className={`text-sm font-medium ${statusColor(o.status)}`}>{t(`status.${o.status}`)}</div>
                  {o.tracking_number && <div className="text-xs text-muted-foreground">{t("order.trackingNumber")}: {o.tracking_number}</div>}
                  <div className="font-semibold tabular">{formatInCurrency(o.total_display, o.currency)}</div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="addresses" className="mt-5">
          <div className="grid sm:grid-cols-2 gap-3">
            {addresses.map((a) => (
              <div key={a.id} className="rounded-xl border bg-card p-4 relative">
                <button onClick={() => delAddress(a.id)} className="absolute right-3 top-3 text-muted-foreground hover:text-[hsl(var(--destructive))]"><Trash2 width={15} height={15} /></button>
                <p className="font-medium">{a.first_name} {a.last_name}</p>
                <p className="text-sm text-muted-foreground">{a.address1}, {a.postcode} {a.city}, {a.country}</p>
              </div>
            ))}
          </div>
          {showForm ? (
            <form onSubmit={addAddress} className="mt-4 rounded-xl border bg-card p-4 grid sm:grid-cols-2 gap-3">
              <Input placeholder={t("checkout.firstName")} value={addr.first_name} onChange={(e) => setAddr({ ...addr, first_name: e.target.value })} required />
              <Input placeholder={t("checkout.lastName")} value={addr.last_name} onChange={(e) => setAddr({ ...addr, last_name: e.target.value })} required />
              <Input className="sm:col-span-2" placeholder={t("checkout.address1")} value={addr.address1} onChange={(e) => setAddr({ ...addr, address1: e.target.value })} required />
              <Input placeholder={t("checkout.city")} value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} required />
              <Input placeholder={t("checkout.postcode")} value={addr.postcode} onChange={(e) => setAddr({ ...addr, postcode: e.target.value })} required />
              <Button type="submit" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">{t("common.save")}</Button>
            </form>
          ) : (
            <Button variant="outline" className="mt-4" onClick={() => setShowForm(true)} data-testid="account-add-address-button"><Plus width={16} height={16} className="mr-1" /> {t("account.addAddress")}</Button>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
