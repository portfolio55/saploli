import React, { useEffect, useState, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search, Pencil, Trash2, Star, Loader2, PackageX, ChevronLeft, ChevronRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import adminApi, { fileUrl } from "../adminApi";
import { PageHeader, Card, EmptyState } from "../components/ui";
import { fmtEur } from "../lib/format";

export default function Products() {
  const navigate = useNavigate();
  const [data, setData] = useState({ items: [], total: 0, pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [stock, setStock] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [cats, setCats] = useState([]);
  const debounce = useRef(null);

  useEffect(() => { adminApi.get("/categories").then((r) => setCats(r.data)).catch(() => {}); }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, page_size: 20, sort };
      if (q) params.q = q;
      if (category !== "all") params.category = category;
      if (stock !== "all") params.stock = stock;
      const r = await adminApi.get("/products", { params });
      setData(r.data);
    } catch (e) { toast.error("Erreur de chargement"); }
    setLoading(false);
  }, [q, category, stock, sort, page]);

  useEffect(() => { clearTimeout(debounce.current); debounce.current = setTimeout(load, 250); return () => clearTimeout(debounce.current); }, [load]);
  useEffect(() => { setPage(1); }, [q, category, stock, sort]);

  const del = async (slug) => {
    try { await adminApi.delete(`/products/${slug}`); toast.success("Produit supprimé"); load(); }
    catch (e) { toast.error("Suppression impossible"); }
  };

  const catName = (slug) => { const c = cats.find((x) => x.slug === slug); return c?.names?.fr || c?.names?.it || slug; };

  return (
    <div data-testid="admin-products">
      <PageHeader title="Produits" subtitle={`${data.total} produits au catalogue`}>
        <Button onClick={() => navigate("/admin/products/new")} data-testid="add-product-button"
          className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">
          <Plus width={16} height={16} className="mr-1" /> Nouveau produit
        </Button>
      </PageHeader>

      <Card className="p-3 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search width={15} height={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher par nom, SKU..."
              className="pl-9" data-testid="products-search" />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-[180px]" data-testid="products-filter-category"><SelectValue placeholder="Catégorie" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes catégories</SelectItem>
              {cats.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.names?.fr || c.slug}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={stock} onValueChange={setStock}>
            <SelectTrigger className="w-[150px]" data-testid="products-filter-stock"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tout stock</SelectItem>
              <SelectItem value="in">En stock</SelectItem>
              <SelectItem value="low">Stock faible</SelectItem>
              <SelectItem value="out">Rupture</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-[150px]" data-testid="products-sort"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Plus récents</SelectItem>
              <SelectItem value="name_asc">Nom A-Z</SelectItem>
              <SelectItem value="price_asc">Prix croissant</SelectItem>
              <SelectItem value="price_desc">Prix décroissant</SelectItem>
              <SelectItem value="stock_asc">Stock croissant</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-2">{[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}</div>
        ) : data.items.length === 0 ? (
          <EmptyState icon={PackageX} title="Aucun produit trouvé" hint="Essayez d'ajuster vos filtres" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[hsl(var(--secondary))] text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Produit</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Catégorie</th>
                  <th className="px-4 py-3 font-medium">Prix</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {data.items.map((p) => (
                  <tr key={p.slug} className="hover:bg-[hsl(var(--accent))]/20" data-testid="product-row">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={fileUrl(p.image)} alt={p.name} className="h-11 w-11 rounded-lg object-contain bg-[hsl(var(--brand-paper))] shrink-0"
                          onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
                        <div className="min-w-0">
                          <p className="font-medium line-clamp-1 flex items-center gap-1">
                            {p.featured && <Star width={12} height={12} className="text-[hsl(var(--brand-citrus))] fill-[hsl(var(--brand-citrus))]" />}
                            {p.name}
                          </p>
                          <p className="text-xs text-muted-foreground">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{catName(p.category_slug)}</td>
                    <td className="px-4 py-3 tabular font-medium">{fmtEur(p.price_eur)}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={p.stock <= 0 ? "border-[hsl(var(--destructive))] text-[hsl(var(--destructive))]" : p.stock <= 5 ? "border-[hsl(var(--brand-citrus))] text-[hsl(var(--brand-citrus))]" : "border-[hsl(var(--brand-olive))] text-[hsl(var(--brand-olive))]"}>
                        {p.stock}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="ghost" size="icon" className="h-8 w-8" data-testid="edit-product-button">
                          <Link to={`/admin/products/${p.slug}`}><Pencil width={15} height={15} /></Link>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(var(--destructive))]" data-testid="delete-product-button"><Trash2 width={15} height={15} /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Supprimer ce produit ?</AlertDialogTitle>
                              <AlertDialogDescription>« {p.name} » sera définitivement supprimé du catalogue.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Annuler</AlertDialogCancel>
                              <AlertDialogAction onClick={() => del(p.slug)} className="bg-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/90" data-testid="confirm-delete-product">Supprimer</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data.pages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">Page {data.page} / {data.pages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} data-testid="products-prev"><ChevronLeft width={15} height={15} /></Button>
            <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} data-testid="products-next"><ChevronRight width={15} height={15} /></Button>
          </div>
        </div>
      )}
    </div>
  );
}
