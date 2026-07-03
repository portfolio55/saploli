import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, FolderTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import adminApi from "../adminApi";
import { PageHeader, Card, EmptyState } from "../components/ui";

const LANGS = [["it", "Italien"], ["en", "Anglais"], ["fr", "Français"], ["de", "Allemand"], ["es", "Espagnol"]];
const EMPTY = { slug: "", names: { it: "", en: "", fr: "", de: "", es: "" }, icon: "Package", subcategories: [] };

export default function Categories() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = () => { setLoading(true); adminApi.get("/categories").then((r) => setList(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ ...EMPTY, ...c, names: { ...EMPTY.names, ...(c.names || {}) } }); setOpen(true); };

  const save = async () => {
    if (!form.names.fr && !form.names.it) { toast.error("Au moins un nom est requis"); return; }
    try {
      const payload = { names: form.names, icon: form.icon || "Package", subcategories: form.subcategories };
      if (editing) await adminApi.put(`/categories/${editing.slug}`, payload);
      else await adminApi.post("/categories", { ...payload, slug: form.slug });
      toast.success(editing ? "Catégorie mise à jour" : "Catégorie créée");
      setOpen(false); load();
    } catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); }
  };

  const del = async (slug) => { try { await adminApi.delete(`/categories/${slug}`); toast.success("Catégorie supprimée"); load(); } catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); } };

  return (
    <div data-testid="admin-categories">
      <PageHeader title="Catégories" subtitle="Organisation du catalogue">
        <Button onClick={openNew} data-testid="add-category-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">
          <Plus width={16} height={16} className="mr-1" /> Nouvelle catégorie
        </Button>
      </PageHeader>

      <Card className="p-0 overflow-hidden">
        {loading ? <p className="p-6 text-sm text-muted-foreground">Chargement...</p>
          : list.length === 0 ? <EmptyState icon={FolderTree} title="Aucune catégorie" />
          : (
            <div className="divide-y divide-[hsl(var(--border))]">
              {list.map((c) => (
                <div key={c.slug} className="flex items-center gap-4 px-5 py-3 hover:bg-[hsl(var(--accent))]/20" data-testid="category-row">
                  <div className="flex-1">
                    <p className="font-medium">{c.names?.fr || c.names?.it || c.slug}</p>
                    <p className="text-xs text-muted-foreground">{c.slug} · {(c.subcategories || []).length} sous-catégories</p>
                  </div>
                  <Badge variant="outline">{c.count ?? 0} produits</Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(c)} data-testid="edit-category-button"><Pencil width={15} height={15} /></Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(var(--destructive))]" data-testid="delete-category-button"><Trash2 width={15} height={15} /></Button></AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader><AlertDialogTitle>Supprimer cette catégorie ?</AlertDialogTitle><AlertDialogDescription>Possible uniquement si aucun produit n'y est rattaché.</AlertDialogDescription></AlertDialogHeader>
                      <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => del(c.slug)} className="bg-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/90">Supprimer</AlertDialogAction></AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))}
            </div>
          )}
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-testid="category-dialog">
          <DialogHeader>
            <DialogTitle className="font-display">{editing ? "Modifier la catégorie" : "Nouvelle catégorie"}</DialogTitle>
            <DialogDescription>Noms multilingues et sous-catégories.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            {LANGS.map(([code, label]) => (
              <div key={code}><Label className="text-xs">Nom ({label})</Label>
                <Input value={form.names[code] || ""} onChange={(e) => setForm((f) => ({ ...f, names: { ...f.names, [code]: e.target.value } }))} className="mt-1" data-testid={`category-name-${code}`} /></div>
            ))}
            <div><Label className="text-xs">Sous-catégories (séparées par virgule)</Label>
              <Input value={(form.subcategories || []).join(", ")} onChange={(e) => setForm((f) => ({ ...f, subcategories: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }))} className="mt-1" /></div>
            <div><Label className="text-xs">Icône (nom lucide-react)</Label><Input value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} className="mt-1" placeholder="Package" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button onClick={save} data-testid="save-category-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
