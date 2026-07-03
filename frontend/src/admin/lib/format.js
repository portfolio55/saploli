// Shared formatting helpers + status metadata for the admin UI

export const fmtEur = (v) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(Number(v || 0));

export const fmtDate = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
  } catch (e) { return iso; }
};

export const fmtDateTime = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch (e) { return iso; }
};

export const STATUS_META = {
  pending_payment: { label: "En attente", cls: "border-[hsl(var(--brand-citrus))] text-[hsl(var(--brand-citrus))]" },
  paid: { label: "Payée", cls: "border-[hsl(var(--brand-olive))] text-[hsl(var(--brand-olive))]" },
  fulfilled: { label: "Préparée", cls: "border-[hsl(var(--brand-sea))] text-[hsl(var(--brand-sea))]" },
  shipped: { label: "Expédiée", cls: "border-[hsl(var(--brand-sea))] text-[hsl(var(--brand-sea))]" },
  delivered: { label: "Livrée", cls: "border-[hsl(var(--brand-olive))] text-[hsl(var(--brand-olive))]" },
  cancelled: { label: "Annulée", cls: "border-[hsl(var(--destructive))] text-[hsl(var(--destructive))]" },
  refunded: { label: "Remboursée", cls: "border-muted-foreground text-muted-foreground" },
};

export const ORDER_STATUSES = [
  "pending_payment", "paid", "fulfilled", "shipped", "delivered", "cancelled", "refunded",
];
