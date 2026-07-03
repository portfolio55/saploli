import React from "react";
import { Button } from "@/components/ui/button";
import { LangLink, useI18n } from "@/i18n/I18nProvider";
import Meta from "@/components/common/Meta";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="container-max px-4 py-24 text-center">
      <Meta title="404" path="/404" />
      <p className="font-display text-7xl text-[hsl(var(--primary))]">404</p>
      <p className="mt-3 text-lg text-muted-foreground">{t("common.noResults")}</p>
      <Button asChild className="mt-6 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]"><LangLink to="/">{t("nav.home")}</LangLink></Button>
    </div>
  );
}
