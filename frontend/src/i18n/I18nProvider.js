import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { translations } from "./translations";

export const SUPPORTED_LANGS = ["it", "en", "fr", "de", "es"];
export const DEFAULT_LANG = "it";

const I18nContext = createContext(null);

function lookup(dict, key) {
  return key.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), dict);
}

export function prefixFor(lang) {
  return lang === DEFAULT_LANG ? "" : `/${lang}`;
}

// strip a leading language segment from a pathname -> returns path without lang prefix (starts with /)
export function stripLang(pathname) {
  const seg = pathname.split("/").filter(Boolean);
  if (seg.length && SUPPORTED_LANGS.includes(seg[0]) && seg[0] !== DEFAULT_LANG) {
    return "/" + seg.slice(1).join("/");
  }
  return pathname || "/";
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    if (typeof window !== "undefined") {
      const seg = window.location.pathname.split("/").filter(Boolean)[0];
      if (SUPPORTED_LANGS.includes(seg)) return seg;
      try { const stored = localStorage.getItem("sdb_lang"); if (stored && SUPPORTED_LANGS.includes(stored)) return stored; } catch (e) {}
    }
    return DEFAULT_LANG;
  });

  const setLang = useCallback((code) => {
    if (!SUPPORTED_LANGS.includes(code)) code = DEFAULT_LANG;
    setLangState(code);
    try { localStorage.setItem("sdb_lang", code); } catch (e) {}
    if (typeof document !== "undefined") document.documentElement.lang = code;
  }, []);

  const t = useCallback((key, vars) => {
    let val = lookup(translations[lang], key);
    if (val === undefined) val = lookup(translations[DEFAULT_LANG], key);
    if (val === undefined) return key;
    if (vars && typeof val === "string") {
      Object.keys(vars).forEach((k) => { val = val.replace(`{${k}}`, vars[k]); });
    }
    return val;
  }, [lang]);

  const localized = useCallback((path) => {
    const p = prefixFor(lang);
    if (!path || path === "/") return p || "/";
    return `${p}${path.startsWith("/") ? path : "/" + path}`;
  }, [lang]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t, localized }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

// Link that automatically prepends the active language prefix
export function LangLink({ to, children, ...rest }) {
  const { localized } = useI18n();
  return (
    <Link to={localized(to)} {...rest}>{children}</Link>
  );
}

// navigate helper that prepends the active language prefix
export function useLangNavigate() {
  const navigate = useNavigate();
  const { localized } = useI18n();
  return useCallback((to, opts) => navigate(localized(to), opts), [navigate, localized]);
}

// switch language while keeping the current page path
export function useSwitchLanguage() {
  const { setLang } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  return useCallback((code) => {
    const bare = stripLang(location.pathname);
    const newPrefix = prefixFor(code);
    const target = bare === "/" ? (newPrefix || "/") : `${newPrefix}${bare}`;
    setLang(code);
    navigate(target + location.search);
  }, [location, navigate, setLang]);
}
