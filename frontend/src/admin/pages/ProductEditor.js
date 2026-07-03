import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import adminApi from "../adminApi";
import { PageHeader, Card } from "../components/ui";
import { ImageUpload } from "../components/ImageUpload";

const CERTS = [{ value: "bio", label: "BIO" }, { value: "dop_igp", label: "DOP / IGP" }];
const DIET = [{ value: "gluten_free", label: "Sans gluten" }, { value: "vegan", label: "Vegan" }, { value: "lactose_free", label: "Sans lactose" }];

const EMPTY = {
  name: "", category_slug: "gastronomia", subcategory: "", price_eur: 0, compare_at_eur: "",
  stock: 0, sku: "", image: "", images: [], description_text_it: "", seo_title: "", seo_description: "",
  certifications: [], dietary: [], region: "Sicilia", is_alcohol: false, weight_g: 500, featured: false, tags: [],
};

export default function ProductEditor() {
  const { slug } = useParams();
  const isEdit = !!slug;
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => { adminApi.get("/categories").then((r) => setCats(r.data)).catch(() => {}); }, []);

  useEffect(() => {
    if (isEdit) {
      adminApi.get(`/products/${slug}`).then((r) => {
        const p = r.data;
        setForm({ ...EMPTY, ...p, compare_at_eur: p.compare_at_eur ?? "", tags: p.tags || [] });
      }).catch(() => { toast.error("Produit introuvable"); navigate("/admin/products"); })
        .finally(() => setLoading(false));
    }
  }, [slug]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const toggleArr = (k, val) => setForm((f) => ({ ...f, [k]: f[k].includes(val) ? f[k].filter((x) => x !== val) : [...f[k], val] }));

  const save = async () => {
    if (!form.name.trim()) { toast.error("Le nom est obligatoire"); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        price_eur: parseFloat(form.price_eur) || 0,
        compare_at_eur: form.compare_at_eur === "" ? null : parseFloat(form.compare_at_eur),
        stock: parseInt(form.stock) || 0,
        weight_g: parseInt(form.weight_g) || 500,
        images: form.image ? [form.image] : [],
        tags: Array.isArray(form.tags) ? form.tags : String(form.tags).split(",").map((t) => t.trim()).filter(Boolean),
      };
      if (isEdit) { await adminApi.put(`/products/${slug}`, payload); toast.success("Produit mis à jour"); }
      else { await adminApi.post("/products", payload); toast.success("Produit créé"); }
      navigate("/admin/products");
    } catch (e) { toast.error(e?.response?.data?.detail || "Erreur d'enregistrement"); }
    setSaving(false);
  };

  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-96 w-full rounded-2xl" /></div>;

  const selectedCat = cats.find((c) => c.slug === form.category_slug);

  return (
    <div data-testid="admin-product-editor">
      <button onClick={() => navigate("/admin/products")} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-3">
        <ChevronLeft width={15} height={15} /> Retour aux produits
      </button>
      <PageHeader title={isEdit ? "Modifier le produit" : "Nouveau produit"} subtitle={isEdit ? form.name : "Ajouter un produit au catalogue"}>
        <Button onClick={save} disabled={saving} data-testid="save-product-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">
          {saving ? <Loader2 className="animate-spin mr-1" width={16} height={16} /> : <Save width={16} height={16} className="mr-1" />} Enregistrer
        </Button>
      </PageHeader>

      <div className="grid lg:grid-cols-[1fr_340px] gap-6">
        <div className="space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-lg">Informations générales</h2>
            <div><Label className="text-xs">Nom du produit *</Label><Input value={form.name} onChange={(e) => set("name", e.target.value)} className="mt-1" data-testid="product-name-input" /></div>
            <div><Label className="text-xs">Description (italien — traduite automatiquement)</Label>
              <Textarea value={form.description_text_it} onChange={(e) => set("description_text_it", e.target.value)} rows={5} className="mt-1" data-testid="product-description-input" /></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label className="text-xs">SEO Title</Label><Input value={form.seo_title} onChange={(e) => set("seo_title", e.target.value)} className="mt-1" /></div>
              <div><Label className="text-xs">SKU</Label><Input value={form.sku} onChange={(e) => set("sku", e.target.value)} className="mt-1" placeholder="Auto si vide" /></div>
            </div>
            <div><Label className="text-xs">SEO Description</Label><Textarea value={form.seo_description} onChange={(e) => set("seo_description", e.target.value)} rows={2} className="mt-1" /></div>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-lg">Prix & stock</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div><Label className="text-xs">Prix (EUR) *</Label><Input type="number" step="0.01" value={form.price_eur} onChange={(e) => set("price_eur", e.target.value)} className="mt-1" data-testid="product-price-input" /></div>
              <div><Label className="text-xs">Prix barré (EUR)</Label><Input type="number" step="0.01" value={form.compare_at_eur} onChange={(e) => set("compare_at_eur", e.target.value)} className="mt-1" /></div>
              <div><Label className="text-xs">Stock *</Label><Input type="number" value={form.stock} onChange={(e) => set("stock", e.target.value)} className="mt-1" data-testid="product-stock-input" /></div>
            </div>
            <div><Label className="text-xs">Poids (grammes)</Label><Input type="number" value={form.weight_g} onChange={(e) => set("weight_g", e.target.value)} className="mt-1 max-w-[180px]" /></div>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-lg">Attributs</h2>
            <div>
              <Label className="text-xs">Certifications</Label>
              <div className="flex flex-wrap gap-4 mt-2">
                {CERTS.map((c) => (
                  <label key={c.value} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox checked={form.certifications.includes(c.value)} onCheckedChange={() => toggleArr("certifications", c.value)} /> {c.label}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-xs">Régime alimentaire</Label>
              <div className="flex flex-wrap gap-4 mt-2">
                {DIET.map((c) => (
                  <label key={c.value} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox checked={form.dietary.includes(c.value)} onCheckedChange={() => toggleArr("dietary", c.value)} /> {c.label}
                  </label>
                ))}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label className="text-xs">Région</Label><Input value={form.region} onChange={(e) => set("region", e.target.value)} className="mt-1" /></div>
              <div><Label className="text-xs">Tags (séparés par virgule)</Label><Input value={Array.isArray(form.tags) ? form.tags.join(", ") : form.tags} onChange={(e) => set("tags", e.target.value.split(",").map((t) => t.trim()))} className="mt-1" /></div>
            </div>
            <label className="flex items-center justify-between rounded-lg border border-[hsl(var(--border))] p-3">
              <span className="text-sm">Produit alcoolisé (restrictions d'expédition)</span>
              <Switch checked={form.is_alcohol} onCheckedChange={(v) => set("is_alcohol", v)} data-testid="product-alcohol-switch" />
            </label>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-lg">Image</h2>
            <ImageUpload value={form.image} onChange={(url) => set("image", url)} testid="product-image-upload" />
            <div><Label className="text-xs">Ou URL d'image</Label><Input value={form.image} onChange={(e) => set("image", e.target.value)} className="mt-1" placeholder="https://..." /></div>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-lg">Organisation</h2>
            <div>
              <Label className="text-xs">Catégorie</Label>
              <Select value={form.category_slug} onValueChange={(v) => set("category_slug", v)}>
                <SelectTrigger className="mt-1" data-testid="product-category-select"><SelectValue /></SelectTrigger>
                <SelectContent>{cats.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.names?.fr || c.slug}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Sous-catégorie</Label>
              {selectedCat?.subcategories?.length ? (
                <Select value={form.subcategory || "none"} onValueChange={(v) => set("subcategory", v === "none" ? "" : v)}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Aucune" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucune</SelectItem>
                    {selectedCat.subcategories.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              ) : (
                <Input value={form.subcategory} onChange={(e) => set("subcategory", e.target.value)} className="mt-1" />
              )}
            </div>
            <label className="flex items-center justify-between rounded-lg border border-[hsl(var(--border))] p-3">
              <span className="text-sm">Produit en vedette</span>
              <Switch checked={form.featured} onCheckedChange={(v) => set("featured", v)} data-testid="product-featured-switch" />
            </label>
          </Card>
        </div>
      </div>
    </div>
  );
}
