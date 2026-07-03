import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({ value = 0, count, size = 16, showCount = true, className }) {
  const full = Math.round(value);
  return (
    <div className={cn("flex items-center gap-1", className)} aria-label={`Rating ${value} / 5`}>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} width={size} height={size}
            className={i <= full ? "fill-[hsl(var(--brand-citrus))] text-[hsl(var(--brand-citrus))]" : "text-[hsl(var(--brand-stone))]"} />
        ))}
      </div>
      {showCount && (
        <span className="text-xs text-muted-foreground">
          {count > 0 ? `${value.toFixed(1)} (${count})` : ""}
        </span>
      )}
    </div>
  );
}
