import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Loader2, Save, MapPin, Truck, CreditCard, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import adminApi, { fileUrl } from "../adminApi";
import { PageHeader, Card } from "../components/ui";
import { fmtEur, fmtDateTime, STATUS_META, ORDER_STATUSES } from "../lib/format";

function Row({ label, value, bold }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={bold ? "font-semibold tabular" : "tabular"}>{value}</span>
    </div>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [tracking, setTracking] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    adminApi.get(`/orders/${id}`).then((r) => {
      setOrder(r.data); setStatus(r.data.status); setTracking(r.data.tracking_number || ""); setNote(r.data.admin_note || "");
    }).catch(() => { toast.error("Commande introuvable"); navigate("/admin/orders"); }).finally(() => setLoading(false));
  }, [id]);

  const save = async () => {
    setSaving(true);
    try {
      const r = await adminApi.put(`/orders/${id}`, { status, tracking_number: tracking, admin_note: note });
      setOrder(r.data);
      toast.success("Commande mise à jour");
    } catch (e) { toast.error("Erreur d'enregistrement"); }
    setSaving(false);
  };

  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-96 w-full rounded-2xl" /></div>;

  const a = order.shipping_address || {};
  const meta = STATUS_META[order.status] || STATUS_META.pending_payment;

  return (
    <div data-testid="admin-order-detail">
      <button onClick={() => navigate("/admin/orders")} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-3">
        <ChevronLeft width={15} height={15} /> Retour aux commandes
      </button>
      <PageHeader title={order.number} subtitle={fmtDateTime(order.created_at)}>
        <Badge variant="outline" className={meta.cls}>{meta.label}</Badge>
      </PageHeader>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-6">
          <Card className="p-0 overflow-hidden">
            <h2 className="font-display text-lg px-5 py-4 border-b border-[hsl(var(--border))]">Articles</h2>
            <div className="divide-y divide-[hsl(var(--border))]">
              {(order.items || []).map((it) => (
                <div key={it.slug} className="flex items-center gap-3 px-5 py-3">
                  <img src={fileUrl(it.image)} alt={it.name} className="h-12 w-12 rounded object-contain bg-[hsl(var(--brand-paper))]" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
                  <div className="flex-1"><p className="text-sm font-medium line-clamp-1">{it.name}</p><p className="text-xs text-muted-foreground">{fmtEur(it.price_eur)} × {it.qty}</p></div>
                  <span className="text-sm font-medium tabular">{fmtEur(it.line_total_eur)}</span>
                </div>
              ))}
            </div>
            <div className="px-5 py-4 space-y-2 bg-[hsl(var(--secondary))]">
              <Row label="Sous-total" value={fmtEur(order.subtotal_eur)} />
              <Row label="Livraison" value={order.shipping_eur === 0 ? "Offerte" : fmtEur(order.shipping_eur)} />
              <Row label={`TVA (${Math.round((order.vat_rate || 0) * 100)}%)`} value={fmtEur(order.vat_eur)} />
              <Separator className="my-1" />
              <Row label="Total" value={fmtEur(order.total_eur)} bold />
            </div>
          </Card>

          <div className="grid sm:grid-cols-2 gap-6">
            <Card>
              <h3 className="font-display text-base flex items-center gap-2 mb-3"><User width={16} height={16} className="text-[hsl(var(--primary))]" /> Client</h3>
              <p className="text-sm">{a.first_name} {a.last_name}</p>
              <p className="text-sm text-muted-foreground">{order.email}</p>
              {a.phone && <p className="text-sm text-muted-foreground">{a.phone}</p>}
              {order.vat_number && <p className="text-xs text-muted-foreground mt-1">TVA: {order.vat_number}</p>}
            </Card>
            <Card>
              <h3 className="font-display text-base flex items-center gap-2 mb-3"><MapPin width={16} height={16} className="text-[hsl(var(--primary))]" /> Adresse</h3>
              <p className="text-sm">{a.address1}</p>
              {a.address2 && <p className="text-sm">{a.address2}</p>}
              <p className="text-sm">{a.postcode} {a.city}</p>
              <p className="text-sm text-muted-foreground">{a.country}</p>
            </Card>
          </div>

          {order.relay_point && (
            <Card>
              <h3 className="font-display text-base flex items-center gap-2 mb-2"><MapPin width={16} height={16} className="text-[hsl(var(--primary))]" /> Point relais Mondial Relay</h3>
              <p className="text-sm font-medium">{order.relay_point.name}</p>
              <p className="text-sm text-muted-foreground">{order.relay_point.address}, {order.relay_point.postcode} {order.relay_point.city}</p>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="space-y-4">
            <h3 className="font-display text-base flex items-center gap-2"><Truck width={16} height={16} className="text-[hsl(var(--primary))]" /> Gestion</h3>
            <div>
              <Label className="text-xs">Statut de la commande</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="mt-1" data-testid="order-status-select"><SelectValue /></SelectTrigger>
                <SelectContent>{ORDER_STATUSES.map((s) => <SelectItem key={s} value={s}>{STATUS_META[s]?.label || s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label className="text-xs">N° de suivi</Label><Input value={tracking} onChange={(e) => setTracking(e.target.value)} className="mt-1" data-testid="order-tracking-input" /></div>
            <div><Label className="text-xs">Note interne</Label><Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="mt-1" data-testid="order-note-input" /></div>
            <Button onClick={save} disabled={saving} data-testid="save-order-button" className="w-full bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">
              {saving ? <Loader2 className="animate-spin mr-1" width={16} height={16} /> : <Save width={16} height={16} className="mr-1" />} Enregistrer
            </Button>
          </Card>

          <Card className="space-y-2">
            <h3 className="font-display text-base flex items-center gap-2 mb-1"><CreditCard width={16} height={16} className="text-[hsl(var(--primary))]" /> Paiement</h3>
            <Row label="Fournisseur" value={order.payment_provider || "—"} />
            <Row label="Statut paiement" value={order.payment_status || "—"} />
            <Row label="Devise" value={order.currency} />
            <Row label="Transporteur" value={order.carrier_name || order.carrier_id} />
          </Card>
        </div>
      </div>
    </div>
  );
}
