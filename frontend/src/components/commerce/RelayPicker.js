import React, { useState } from "react";
import { MapPin, Search, Clock, Check, Navigation } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/I18nProvider";
import api from "@/lib/api";
import { cn } from "@/lib/utils";

export function RelayPicker({ open, onOpenChange, country, initialPostcode = "", onSelect }) {
  const { t } = useI18n();
  const [postcode, setPostcode] = useState(initialPostcode);
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [searched, setSearched] = useState(false);

  const search = async (e) => {
    e && e.preventDefault();
    setLoading(true); setSearched(true);
    try {
      const res = await api.post("/relay-points", { country, postcode });
      setPoints(res.data.points || []);
    } catch (err) { setPoints([]); }
    setLoading(false);
  };

  const confirm = () => {
    const p = points.find((x) => x.id === selectedId);
    if (p) { onSelect(p); onOpenChange(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="relay-picker-modal">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2"><MapPin width={18} height={18} className="text-[hsl(var(--primary))]" /> {t("relay.title")}</DialogTitle>
          <DialogDescription className="sr-only">{t("relay.searchPlaceholder")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={search} className="flex gap-2">
          <div className="relative flex-1">
            <Search width={15} height={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input data-testid="relay-picker-postcode-input" value={postcode} onChange={(e) => setPostcode(e.target.value)} placeholder={t("relay.searchPlaceholder")} className="pl-9" />
          </div>
          <Button type="submit" data-testid="relay-picker-search-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">{t("relay.search")}</Button>
        </form>
        <p className="text-[11px] text-muted-foreground italic">{t("relay.mockedNote")}</p>
        <ScrollArea className="h-[320px] -mx-1 px-1" data-testid="relay-picker-results-list">
          {loading ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
          ) : points.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">{searched ? t("relay.noPoints") : t("relay.searchPlaceholder")}</p>
          ) : (
            <div className="space-y-2">
              {points.map((p) => (
                <button key={p.id} type="button" onClick={() => setSelectedId(p.id)} data-testid="relay-picker-point"
                  className={cn("w-full text-left rounded-xl border p-3 transition-colors", selectedId === p.id ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5" : "hover:bg-[hsl(var(--accent))]/40")}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-sm flex items-center gap-1">{selectedId === p.id && <Check width={14} height={14} className="text-[hsl(var(--primary))]" />}{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.address}, {p.postcode} {p.city}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><Clock width={11} height={11} /> {p.hours}</p>
                    </div>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1 shrink-0"><Navigation width={11} height={11} /> {p.distance_m} m</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
        <Button disabled={!selectedId} onClick={confirm} data-testid="relay-picker-confirm-button" className="w-full bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">{t("relay.select")}</Button>
      </DialogContent>
    </Dialog>
  );
}
