import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Ticket, Percent, Euro, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import adminApi from "../adminApi";
import { PageHeader, Card, EmptyState } from "../components/ui";
import { fmtEur } from "../lib/format";

const EMPTY = { code: "", type: "percent", value: 10, min_subtotal_eur: 0, active: true, usage_limit: 0 };
const TYPE_LABEL = { percent: "Pourcentage", fixed: "Montant fixe", free_shipping: "Livraison offerte" };
const TYPE_ICON = { percent: Percent, fixed: Euro, free_shipping: Truck };

export default function PromoCodes() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = () => { setLoading(true); adminApi.get("/promo-codes").then((r) => setList(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (p) => { setEditing(p); setForm({ ...EMPTY, ...p }); setOpen(true); };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.code.trim()) { toast.error("Le code est obligatoire"); return; }
    try {
      const payload = { ...form, value: parseFloat(form.value) || 0, min_subtotal_eur: parseFloat(form.min_subtotal_eur) || 0, usage_limit: parseInt(form.usage_limit) || 0 };
      if (editing) await adminApi.put(`/promo-codes/${editing.id}`, payload);
      else await adminApi.post("/promo-codes", payload);
      toast.success(editing ? "Code mis à jour" : "Code créé");
      setOpen(false); load();
    } catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); }
  };

  const del = async (pid) => { try { await adminApi.delete(`/promo-codes/${pid}`); toast.success("Code supprimé"); load(); } catch (e) { toast.error("Erreur"); } };

  return (
    <div data-testid="admin-promos">
      <PageHeader title="Codes promo" subtitle="Réductions et offres de livraison">
        <Button onClick={openNew} data-testid="add-promo-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">
          <Plus width={16} height={16} className="mr-1" /> Nouveau code
        </Button>
      </PageHeader>

      <Card className="p-0 overflow-hidden">
        {loading ? <p className="p-6 text-sm text-muted-foreground">Chargement...</p>
          : list.length === 0 ? <EmptyState icon={Ticket} title="Aucun code promo" hint="Créez votre première offre" action={<Button onClick={openNew} className="bg-[hsl(var(--primary))]"><Plus width={15} height={15} className="mr-1" /> Nouveau code</Button>} />
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[hsl(var(--secondary))] text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><th className="px-4 py-3 font-medium">Code</th><th className="px-4 py-3 font-medium">Type</th><th className="px-4 py-3 font-medium">Valeur</th><th className="px-4 py-3 font-medium hidden sm:table-cell">Min. panier</th><th className="px-4 py-3 font-medium">Statut</th><th className="px-4 py-3 font-medium text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-[hsl(var(--border))]">
                  {list.map((p) => { const Icon = TYPE_ICON[p.type] || Ticket; return (
                    <tr key={p.id} className="hover:bg-[hsl(var(--accent))]/20" data-testid="promo-row">
                      <td className="px-4 py-3"><span className="font-mono font-semibold">{p.code}</span></td>
                      <td className="px-4 py-3"><span className="inline-flex items-center gap-1 text-muted-foreground"><Icon width={14} height={14} /> {TYPE_LABEL[p.type]}</span></td>
                      <td className="px-4 py-3 tabular">{p.type === "percent" ? `${p.value}%` : p.type === "fixed" ? fmtEur(p.value) : "—"}</td>
                      <td className="px-4 py-3 hidden sm:table-cell tabular">{p.min_subtotal_eur ? fmtEur(p.min_subtotal_eur) : "—"}</td>
                      <td className="px-4 py-3"><Badge variant="outline" className={p.active ? "border-[hsl(var(--brand-olive))] text-[hsl(var(--brand-olive))]" : "border-muted-foreground text-muted-foreground"}>{p.active ? "Actif" : "Inactif"}</Badge></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(p)} data-testid="edit-promo-button"><Pencil width={15} height={15} /></Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(var(--destructive))]" data-testid="delete-promo-button"><Trash2 width={15} height={15} /></Button></AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader><AlertDialogTitle>Supprimer ce code ?</AlertDialogTitle><AlertDialogDescription>Le code « {p.code} » ne sera plus utilisable.</AlertDialogDescription></AlertDialogHeader>
                              <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => del(p.id)} className="bg-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/90">Supprimer</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ); })}
                </tbody>
              </table>
            </div>
          )}
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-testid="promo-dialog">
          <DialogHeader>
            <DialogTitle className="font-display">{editing ? "Modifier le code" : "Nouveau code promo"}</DialogTitle>
            <DialogDescription>Configurez la réduction et ses conditions.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div><Label className="text-xs">Code</Label><Input value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase())} className="mt-1 font-mono" placeholder="WELCOME10" data-testid="promo-code-input" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Type</Label>
                <Select value={form.type} onValueChange={(v) => set("type", v)}>
                  <SelectTrigger className="mt-1" data-testid="promo-type-select"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percent">Pourcentage (%)</SelectItem>
                    <SelectItem value="fixed">Montant fixe (€)</SelectItem>
                    <SelectItem value="free_shipping">Livraison offerte</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.type !== "free_shipping" && (
                <div><Label className="text-xs">Valeur</Label><Input type="number" step="0.01" value={form.value} onChange={(e) => set("value", e.target.value)} className="mt-1" data-testid="promo-value-input" /></div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Panier minimum (€)</Label><Input type="number" step="0.01" value={form.min_subtotal_eur} onChange={(e) => set("min_subtotal_eur", e.target.value)} className="mt-1" /></div>
              <div><Label className="text-xs">Limite d'utilisation (0 = illimité)</Label><Input type="number" value={form.usage_limit} onChange={(e) => set("usage_limit", e.target.value)} className="mt-1" /></div>
            </div>
            <label className="flex items-center justify-between rounded-lg border border-[hsl(var(--border))] p-3"><span className="text-sm">Code actif</span><Switch checked={form.active} onCheckedChange={(v) => set("active", v)} data-testid="promo-active-switch" /></label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button onClick={save} data-testid="save-promo-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
