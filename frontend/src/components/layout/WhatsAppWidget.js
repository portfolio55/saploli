import React from "react";
import { MessageCircle } from "lucide-react";
import { useConfig } from "@/context/ConfigProvider";

const LABEL = { it: "Scrivici su WhatsApp", en: "Chat on WhatsApp", fr: "Discuter sur WhatsApp", de: "WhatsApp-Chat", es: "Chatea por WhatsApp" };

export function WhatsAppWidget({ lang = "fr" }) {
  const { config } = useConfig();
  const number = config?.site?.social?.whatsapp;
  if (!number) return null;
  const clean = String(number).replace(/[^0-9]/g, "");
  if (!clean) return null;
  return (
    <a
      href={`https://wa.me/${clean}`}
      target="_blank"
      rel="noreferrer"
      aria-label={LABEL[lang] || LABEL.fr}
      data-testid="whatsapp-widget"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[var(--shadow-float)] transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#25D366]/50"
    >
      <MessageCircle width={26} height={26} />
    </a>
  );
}
