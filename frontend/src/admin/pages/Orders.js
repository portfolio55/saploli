import React, { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ShoppingBag, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import adminApi from "../adminApi";
import { PageHeader, Card, EmptyState } from "../components/ui";
import { fmtEur, fmtDateTime, STATUS_META, ORDER_STATUSES } from "../lib/format";

export default function Orders() {
  const navigate = useNavigate();
  const [data, setData] = useState({ items: [], total: 0, pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const debounce = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, page_size: 20 };
      if (q) params.q = q;
      if (status !== "all") params.status = status;
      const r = await adminApi.get("/orders", { params });
      setData(r.data);
    } catch (e) {}
    setLoading(false);
  }, [q, status, page]);

  useEffect(() => { clearTimeout(debounce.current); debounce.current = setTimeout(load, 250); return () => clearTimeout(debounce.current); }, [load]);
  useEffect(() => { setPage(1); }, [q, status]);

  return (
    <div data-testid="admin-orders">
      <PageHeader title="Commandes" subtitle={`${data.total} commandes`} />

      <Card className="p-3 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search width={15} height={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="N° commande ou email..." className="pl-9" data-testid="orders-search" />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[180px]" data-testid="orders-filter-status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              {ORDER_STATUSES.map((s) => <SelectItem key={s} value={s}>{STATUS_META[s]?.label || s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-2">{[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}</div>
        ) : data.items.length === 0 ? (
          <EmptyState icon={ShoppingBag} title="Aucune commande" hint="Les commandes apparaîtront ici" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--secondary))] text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">N°</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Date</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {data.items.map((o) => {
                  const meta = STATUS_META[o.status] || STATUS_META.pending_payment;
                  return (
                    <tr key={o.id} onClick={() => navigate(`/admin/orders/${o.id}`)} data-testid="order-row"
                      className="hover:bg-[hsl(var(--accent))]/20 cursor-pointer">
                      <td className="px-4 py-3 font-medium">{o.number}</td>
                      <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">{fmtDateTime(o.created_at)}</td>
                      <td className="px-4 py-3">{o.email}</td>
                      <td className="px-4 py-3 tabular font-medium">{fmtEur(o.total_eur)}</td>
                      <td className="px-4 py-3"><Badge variant="outline" className={meta.cls}>{meta.label}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data.pages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">Page {data.page} / {data.pages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft width={15} height={15} /></Button>
            <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}><ChevronRight width={15} height={15} /></Button>
          </div>
        </div>
      )}
    </div>
  );
}
