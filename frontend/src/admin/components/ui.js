import React from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle, children, testid }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6" data-testid={testid}>
      <div>
        <h1 className="font-display text-2xl sm:text-3xl text-[hsl(var(--brand-charcoal))]">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({ className, children, ...rest }) {
  return (
    <div className={cn("rounded-2xl border border-[hsl(var(--border))] bg-white p-5 shadow-[var(--shadow-card)]", className)} {...rest}>
      {children}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, hint, action }) {
  return (
    <div className="text-center py-16">
      {Icon && <Icon width={40} height={40} className="mx-auto text-muted-foreground/50" />}
      <p className="mt-4 font-display text-lg">{title}</p>
      {hint && <p className="text-sm text-muted-foreground mt-1">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
