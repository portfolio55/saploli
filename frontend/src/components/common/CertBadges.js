import React from "react";
import { Leaf, Award, WheatOff, Sprout, MilkOff } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

const CERT_META = {
  bio: { icon: Leaf, key: "shop.certBio", cls: "bg-[hsl(var(--brand-olive))]/12 text-[hsl(var(--brand-olive))] border-[hsl(var(--brand-olive))]/25" },
  dop_igp: { icon: Award, key: "shop.certDopIgp", cls: "bg-[hsl(var(--brand-citrus))]/15 text-[hsl(var(--brand-charcoal))] border-[hsl(var(--brand-citrus))]/30" },
};
const DIET_META = {
  gluten_free: { icon: WheatOff, key: "shop.dietGlutenFree", cls: "bg-[hsl(var(--brand-sea))]/12 text-[hsl(var(--brand-sea))] border-[hsl(var(--brand-sea))]/25" },
  vegan: { icon: Sprout, key: "shop.dietVegan", cls: "bg-[hsl(var(--brand-olive))]/12 text-[hsl(var(--brand-olive))] border-[hsl(var(--brand-olive))]/25" },
  lactose_free: { icon: MilkOff, key: "shop.dietLactoseFree", cls: "bg-[hsl(var(--brand-sea))]/12 text-[hsl(var(--brand-sea))] border-[hsl(var(--brand-sea))]/25" },
};

export function CertBadges({ certifications = [], dietary = [], size = "sm", className }) {
  const { t } = useI18n();
  const all = [
    ...certifications.map((c) => ({ ...CERT_META[c], code: c })),
    ...dietary.map((d) => ({ ...DIET_META[d], code: d })),
  ].filter((x) => x && x.icon);
  if (!all.length) return null;
  const pad = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {all.map((b) => {
        const Icon = b.icon;
        return (
          <span key={b.code} data-testid="product-certification-badge"
            className={cn("inline-flex items-center gap-1 rounded-full border font-medium", pad, b.cls)}>
            <Icon width={13} height={13} /> {t(b.key)}
          </span>
        );
      })}
    </div>
  );
}
