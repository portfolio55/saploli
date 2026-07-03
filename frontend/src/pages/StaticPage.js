import React from "react";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { useI18n } from "@/i18n/I18nProvider";
import { legal } from "@/i18n/legal";
import Meta from "@/components/common/Meta";

export default function StaticPage({ page }) {
  const { t, lang } = useI18n();
  const content = (legal[lang] || legal.it)[page] || {};

  return (
    <div className="container-max px-4 sm:px-6 lg:px-8 py-12 max-w-3xl">
      <Meta title={content.title} description={content.intro} path={`/${page}`} />
      <h1 className="font-display text-3xl md:text-4xl tracking-tight">{content.title}</h1>
      {content.intro && <p className="mt-3 text-muted-foreground text-lg">{content.intro}</p>}

      {content.faq && (
        <Accordion type="single" collapsible className="mt-8">
          {content.faq.map((f, i) => (
            <AccordionItem key={i} value={`q${i}`}>
              <AccordionTrigger className="text-left font-medium">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}

      {content.sections && (
        <div className="mt-8 space-y-6">
          {content.sections.map((s, i) => (
            <div key={i}>
              <h2 className="font-display text-xl mb-1">{s.h}</h2>
              <p className="text-muted-foreground leading-relaxed">{s.p}</p>
            </div>
          ))}
        </div>
      )}

      {content.contact && (
        <div className="mt-8 grid sm:grid-cols-2 gap-4">
          <a href={`tel:${content.contact.phone.replace(/\s/g, "")}`} className="rounded-xl border bg-card p-4 flex items-center gap-3 hover:shadow-[var(--shadow-card)]"><Phone className="text-[hsl(var(--primary))]" width={20} height={20} /><span>{content.contact.phone}</span></a>
          <a href={`mailto:${content.contact.email}`} className="rounded-xl border bg-card p-4 flex items-center gap-3 hover:shadow-[var(--shadow-card)]"><Mail className="text-[hsl(var(--primary))]" width={20} height={20} /><span>{content.contact.email}</span></a>
          <div className="rounded-xl border bg-card p-4 flex items-center gap-3"><MapPin className="text-[hsl(var(--primary))]" width={20} height={20} /><span>{content.contact.address}</span></div>
          <div className="rounded-xl border bg-card p-4 flex items-center gap-3"><Clock className="text-[hsl(var(--primary))]" width={20} height={20} /><span>{content.contact.hours}</span></div>
        </div>
      )}
    </div>
  );
}
