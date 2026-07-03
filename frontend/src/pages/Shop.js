import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/commerce/ProductCard";
import { LangLink, useI18n } from "@/i18n/I18nProvider";
import { useConfig } from "@/context/ConfigProvider";
import { useCurrency } from "@/context/CurrencyProvider";
import { CERT_LABEL_KEYS, DIET_LABEL_KEYS } from "@/i18n/translations";
import Meta from "@/components/common/Meta";
import api from "@/lib/api";

function FiltersContent({ facets, t, certs, setCerts, diet, setDiet, region, setRegion, sub, setSub, price, setPrice, priceBounds, inStock, setInStock }) {
  const toggle = (arr, setArr, v) => setArr(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const { formatPrice } = useCurrency();
  return (
    <Accordion type="multiple" defaultValue={["price", "cert", "diet", "sub", "region"]} className="w-full">
      <AccordionItem value="price">
        <AccordionTrigger className="text-sm font-semibold">{t("shop.filterPrice")}</AccordionTrigger>
        <AccordionContent>
          <div className="px-1 pt-2">
            <Slider data-testid="plp-price-slider" min={priceBounds[0]} max={priceBounds[1]} step={1} value={price} onValueChange={setPrice} />
            <div className="mt-3 flex justify-between text-xs text-muted-foreground tabular"><span>{formatPrice(price[0])}</span><span>{formatPrice(price[1])}</span></div>
          </div>
        </AccordionContent>
      </AccordionItem>
      {facets?.subcategory?.length > 0 && (
        <AccordionItem value="sub">
          <AccordionTrigger className="text-sm font-semibold">{t("shop.filterSubcategory")}</AccordionTrigger>
          <AccordionContent><div className="space-y-2">
            {facets.subcategory.slice(0, 12).map((f) => (
              <label key={f.value} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={sub === f.value} onCheckedChange={() => setSub(sub === f.value ? "" : f.value)} /> {f.value} <span className="text-muted-foreground text-xs">({f.count})</span>
              </label>
            ))}
          </div></AccordionContent>
        </AccordionItem>
      )}
      {facets?.certifications?.length > 0 && (
        <AccordionItem value="cert">
          <AccordionTrigger className="text-sm font-semibold">{t("shop.filterCertifications")}</AccordionTrigger>
          <AccordionContent><div className="space-y-2">
            {facets.certifications.map((f) => (
              <label key={f.value} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={certs.includes(f.value)} onCheckedChange={() => toggle(certs, setCerts, f.value)} data-testid={`filter-cert-${f.value}`} /> {t(CERT_LABEL_KEYS[f.value] || f.value)} <span className="text-muted-foreground text-xs">({f.count})</span>
              </label>
            ))}
          </div></AccordionContent>
        </AccordionItem>
      )}
      {facets?.dietary?.length > 0 && (
        <AccordionItem value="diet">
          <AccordionTrigger className="text-sm font-semibold">{t("shop.filterDietary")}</AccordionTrigger>
          <AccordionContent><div className="space-y-2">
            {facets.dietary.map((f) => (
              <label key={f.value} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={diet.includes(f.value)} onCheckedChange={() => toggle(diet, setDiet, f.value)} data-testid={`filter-diet-${f.value}`} /> {t(DIET_LABEL_KEYS[f.value] || f.value)} <span className="text-muted-foreground text-xs">({f.count})</span>
              </label>
            ))}
          </div></AccordionContent>
        </AccordionItem>
      )}
      {facets?.region?.length > 1 && (
        <AccordionItem value="region">
          <AccordionTrigger className="text-sm font-semibold">{t("shop.filterRegion")}</AccordionTrigger>
          <AccordionContent><div className="space-y-2">
            {facets.region.slice(0, 10).map((f) => (
              <label key={f.value} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={region === f.value} onCheckedChange={() => setRegion(region === f.value ? "" : f.value)} /> {f.value} <span className="text-muted-foreground text-xs">({f.count})</span>
              </label>
            ))}
          </div></AccordionContent>
        </AccordionItem>
      )}
      <div className="flex items-center justify-between py-4 border-t mt-2">
        <span className="text-sm font-medium">{t("shop.inStockOnly")}</span>
        <Switch checked={inStock} onCheckedChange={setInStock} data-testid="filter-instock-switch" />
      </div>
    </Accordion>
  );
}

export default function Shop() {
  const { category } = useParams();
  const [sp] = useSearchParams();
  const q = sp.get("q") || "";
  const urlSub = sp.get("subcategory") || "";
  const { t, lang } = useI18n();
  const { config, getCategory } = useConfig();

  const [items, setItems] = useState([]);
  const [facets, setFacets] = useState(null);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("relevance");
  const [certs, setCerts] = useState([]);
  const [diet, setDiet] = useState([]);
  const [region, setRegion] = useState("");
  const [sub, setSub] = useState(urlSub);
  const [price, setPrice] = useState([0, 500]);
  const [priceBounds, setPriceBounds] = useState([0, 500]);
  const [priceTouched, setPriceTouched] = useState(false);
  const [inStock, setInStock] = useState(false);
  const [mobileFilters, setMobileFilters] = useState(false);
  const boundsInit = useRef(false);

  // reset when category / search / urlSub change
  useEffect(() => { setCerts([]); setDiet([]); setRegion(""); setSub(urlSub); setPriceTouched(false); setPage(1); boundsInit.current = false; }, [category, q, urlSub]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const params = { sort, page, page_size: 24 };
    if (category) params.category = category;
    if (q) params.q = q;
    if (sub) params.subcategory = sub;
    if (certs.length) params.certs = certs.join(",");
    if (diet.length) params.dietary = diet.join(",");
    if (region) params.region = region;
    if (inStock) params.in_stock = true;
    if (priceTouched) { params.min_price = price[0]; params.max_price = price[1]; }
    try {
      const res = await api.get("/products", { params });
      setItems(res.data.items); setTotal(res.data.total); setPages(res.data.pages);
      setFacets(res.data.facets);
      if (!boundsInit.current && res.data.facets?.price) {
        boundsInit.current = true;
        const lo = Math.floor(res.data.facets.price.min || 0);
        const hi = Math.ceil(res.data.facets.price.max || 500);
        setPriceBounds([lo, hi]); setPrice([lo, hi]);
      }
    } catch (e) {} finally { setLoading(false); }
  }, [category, q, sub, certs, diet, region, inStock, price, priceTouched, sort, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const catInfo = category ? getCategory(category) : null;
  const title = catInfo ? (catInfo.names[lang] || catInfo.names.it) : (q ? `"${q}"` : t("shop.title"));

  const clearAll = () => { setCerts([]); setDiet([]); setRegion(""); setSub(""); setInStock(false); setPriceTouched(false); setPrice(priceBounds); };
  const activeCount = certs.length + diet.length + (region ? 1 : 0) + (sub ? 1 : 0) + (inStock ? 1 : 0) + (priceTouched ? 1 : 0);

  const filterProps = { facets, t, certs, setCerts: (v) => { setCerts(v); setPage(1); }, diet, setDiet: (v) => { setDiet(v); setPage(1); }, region, setRegion: (v) => { setRegion(v); setPage(1); }, sub, setSub: (v) => { setSub(v); setPage(1); }, price, setPrice: (v) => { setPrice(v); setPriceTouched(true); setPage(1); }, priceBounds, inStock, setInStock: (v) => { setInStock(v); setPage(1); } };

  return (
    <div className="container-max px-4 sm:px-6 lg:px-8 py-8">
      <Meta title={title} description={`${title} - Sapori del Belìe`} path={category ? `/shop/${category}` : "/shop"} />
      {/* breadcrumb */}
      <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
        <LangLink to="/" className="hover:text-foreground">{t("nav.home")}</LangLink><ChevronRight width={13} height={13} />
        <LangLink to="/shop" className="hover:text-foreground">{t("shop.title")}</LangLink>
        {catInfo && <><ChevronRight width={13} height={13} /><span className="text-foreground">{title}</span></>}
      </nav>
      <div className="flex items-end justify-between gap-4 mb-6">
        <div><h1 className="font-display text-3xl md:text-4xl tracking-tight">{title}</h1><p className="text-sm text-muted-foreground mt-1">{total} {t("shop.productsCount")}</p></div>
        <div className="flex items-center gap-2">
          <Sheet open={mobileFilters} onOpenChange={setMobileFilters}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="outline" data-testid="plp-open-filters-button"><SlidersHorizontal width={16} height={16} className="mr-1" /> {t("shop.openFilters")}{activeCount > 0 ? ` (${activeCount})` : ""}</Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto" data-testid="plp-filters-drawer">
              <SheetHeader><SheetTitle className="font-display text-left">{t("common.filters")}</SheetTitle></SheetHeader>
              <div className="mt-2"><FiltersContent {...filterProps} /></div>
              <Button onClick={() => setMobileFilters(false)} data-testid="plp-apply-filters-button" className="w-full mt-4 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">{t("common.apply")}</Button>
            </SheetContent>
          </Sheet>
          <Select value={sort} onValueChange={(v) => { setSort(v); setPage(1); }}>
            <SelectTrigger className="w-[180px]" data-testid="plp-sort-dropdown"><SelectValue placeholder={t("common.sortBy")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">{t("shop.sortRelevance")}</SelectItem>
              <SelectItem value="price_asc">{t("shop.sortPriceAsc")}</SelectItem>
              <SelectItem value="price_desc">{t("shop.sortPriceDesc")}</SelectItem>
              <SelectItem value="name_asc">{t("shop.sortName")}</SelectItem>
              <SelectItem value="newest">{t("shop.sortNewest")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-8">
        <aside className="hidden lg:block">
          <div className="rounded-2xl border bg-card p-4 sticky top-28">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-lg">{t("common.filters")}</span>
              {activeCount > 0 && <button onClick={clearAll} className="text-xs text-[hsl(var(--primary))] hover:underline" data-testid="plp-clear-filters">{t("common.clearAll")}</button>}
            </div>
            <FiltersContent {...filterProps} />
          </div>
        </aside>
        <div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-[330px] rounded-2xl" />)}</div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border bg-card p-16 text-center text-muted-foreground">{t("common.noResults")}</div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4" data-testid="plp-product-grid">
                {items.map((p) => <ProductCard key={p.slug} product={p} />)}
              </div>
              {pages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => { setPage(page - 1); window.scrollTo(0, 0); }}>{t("common.back")}</Button>
                  <span className="text-sm text-muted-foreground tabular">{page} / {pages}</span>
                  <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => { setPage(page + 1); window.scrollTo(0, 0); }} data-testid="plp-next-page">{t("common.viewAll").length ? "→" : "→"}</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
