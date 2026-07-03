import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Euro, ShoppingBag, Package, Users, Mail, Ticket, AlertTriangle,
  TrendingUp, ArrowRight, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import adminApi, { fileUrl } from "../adminApi";
import { PageHeader, Card } from "../components/ui";
import { STATUS_META, fmtEur, fmtDate } from "../lib/format";

function Stat({ icon: Icon, label, value, accent, testid }) {
  return (
    <Card className="flex items-center gap-4" data-testid={testid}>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: `hsl(var(${accent}) / 0.12)` }}>
        <Icon width={22} height={22} style={{ color: `hsl(var(${accent}))` }} />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-display text-2xl text-[hsl(var(--brand-charcoal))] tabular">{value}</p>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.get("/stats").then((r) => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <PageHeader title="Dashboard" subtitle="Vue d'ensemble de votre boutique" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div data-testid="admin-dashboard">
      <PageHeader title="Dashboard" subtitle="Vue d'ensemble de votre boutique" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Euro} label="Chiffre d'affaires (payé)" value={fmtEur(stats.revenue_eur)} accent="--brand-olive" testid="stat-revenue" />
        <Stat icon={ShoppingBag} label="Commandes" value={stats.total_orders} accent="--brand-terracotta" testid="stat-orders" />
        <Stat icon={Package} label="Produits" value={stats.total_products} accent="--brand-sea" testid="stat-products" />
        <Stat icon={Users} label="Clients" value={stats.customers} accent="--brand-wine" testid="stat-customers" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        <Stat icon={TrendingUp} label="Commandes payées" value={stats.paid_orders} accent="--brand-olive" />
        <Stat icon={ShoppingBag} label="En attente" value={stats.pending_orders} accent="--brand-citrus" />
        <Stat icon={Mail} label="Abonnés newsletter" value={stats.newsletter} accent="--brand-sea" />
        <Stat icon={Ticket} label="Promos actives" value={stats.active_promos} accent="--brand-terracotta" />
      </div>

      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6 mt-6">
        {/* Recent orders */}
        <Card className="p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[hsl(var(--border))]">
            <h2 className="font-display text-lg">Commandes récentes</h2>
            <Link to="/admin/orders" className="text-sm text-[hsl(var(--primary))] hover:underline flex items-center gap-1" data-testid="dashboard-all-orders">
              Tout voir <ArrowRight width={14} height={14} />
            </Link>
          </div>
          {stats.recent_orders.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">Aucune commande pour le moment</p>
          ) : (
            <div className="divide-y divide-[hsl(var(--border))]">
              {stats.recent_orders.map((o) => {
                const meta = STATUS_META[o.status] || STATUS_META.pending_payment;
                return (
                  <Link key={o.id} to={`/admin/orders/${o.id}`} data-testid="dashboard-order-row"
                    className="flex items-center justify-between px-5 py-3 hover:bg-[hsl(var(--accent))]/30 transition-colors">
                    <div>
                      <p className="text-sm font-medium">{o.number}</p>
                      <p className="text-xs text-muted-foreground">{o.email} · {fmtDate(o.created_at)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular">{fmtEur(o.total_eur)}</p>
                      <Badge variant="outline" className={meta.cls}>{meta.label}</Badge>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        {/* Low stock */}
        <Card className="p-0 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-[hsl(var(--border))]">
            <AlertTriangle width={18} height={18} className="text-[hsl(var(--brand-citrus))]" />
            <h2 className="font-display text-lg">Stock faible</h2>
          </div>
          {stats.low_stock_products.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">Tous les stocks sont sains</p>
          ) : (
            <div className="divide-y divide-[hsl(var(--border))]">
              {stats.low_stock_products.map((p) => (
                <Link key={p.slug} to={`/admin/products/${p.slug}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-[hsl(var(--accent))]/30 transition-colors">
                  <img src={fileUrl(p.image)} alt={p.name} className="h-10 w-10 rounded object-contain bg-[hsl(var(--brand-paper))]"
                    onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
                  <p className="flex-1 text-sm line-clamp-1">{p.name}</p>
                  <Badge variant="outline" className={p.stock <= 0 ? "border-[hsl(var(--destructive))] text-[hsl(var(--destructive))]" : "border-[hsl(var(--brand-citrus))] text-[hsl(var(--brand-citrus))]"}>
                    {p.stock}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
