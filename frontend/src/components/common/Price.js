import React from "react";
import { useCurrency } from "@/context/CurrencyProvider";
import { cn } from "@/lib/utils";

export function Price({ amountEur, compareAtEur, className, size = "md" }) {
  const { formatPrice } = useCurrency();
  const sizes = { sm: "text-sm", md: "text-base md:text-lg", lg: "text-2xl md:text-3xl" };
  return (
    <span className={cn("inline-flex items-baseline gap-2", className)}>
      <span className={cn("font-semibold tabular text-[hsl(var(--brand-charcoal))]", sizes[size])} data-testid="price-amount">
        {formatPrice(amountEur)}
      </span>
      {compareAtEur && compareAtEur > amountEur && (
        <span className="text-sm text-muted-foreground line-through tabular">{formatPrice(compareAtEur)}</span>
      )}
    </span>
  );
}
