import { useEffect } from "react";
import { useI18n, SUPPORTED_LANGS, prefixFor, DEFAULT_LANG } from "@/i18n/I18nProvider";

function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content || "");
}

function upsertLink(rel, href, hreflang) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(sel);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    if (hreflang) el.setAttribute("hreflang", hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

// SEO head manager: title, description, canonical, hreflang alternates, JSON-LD structured data.
export default function Meta({ title, description, path = "/", image, jsonLd, type = "website" }) {
  const { lang } = useI18n();
  useEffect(() => {
    const fullTitle = title ? `${title} | Sapori del Bel\u00ece` : "Sapori del Bel\u00ece \u2014 Authentic Sicilian gourmet food";
    document.title = fullTitle;
    upsertMeta("name", "description", description || "");
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", description || "");
    upsertMeta("property", "og:type", type);
    if (image) upsertMeta("property", "og:image", image);

    const origin = window.location.origin;
    const canonical = `${origin}${prefixFor(lang)}${path === "/" ? "" : path}`;
    upsertLink("canonical", canonical || origin);
    SUPPORTED_LANGS.forEach((lg) => {
      const href = `${origin}${prefixFor(lg)}${path === "/" ? "" : path}` || origin;
      upsertLink("alternate", href, lg);
    });
    upsertLink("alternate", `${origin}${path === "/" ? "" : path}` || origin, "x-default");

    let script = document.getElementById("sdb-jsonld");
    if (jsonLd) {
      if (!script) {
        script = document.createElement("script");
        script.id = "sdb-jsonld";
        script.type = "application/ld+json";
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) {
      script.remove();
    }
  }, [title, description, path, image, jsonLd, type, lang]);
  return null;
}
