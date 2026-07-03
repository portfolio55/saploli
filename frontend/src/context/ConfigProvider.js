import React, { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";

const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.get("/config").then((res) => {
      if (mounted) { setConfig(res.data); setLoading(false); }
    }).catch(() => setLoading(false));
  }, []);

  const getCategory = (slug) => (config?.categories || []).find((c) => c.slug === slug);
  const getCountry = (code) => (config?.countries || []).find((c) => c.code === code);

  return (
    <ConfigContext.Provider value={{ config, loading, getCategory, getCountry }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error("useConfig must be used within ConfigProvider");
  return ctx;
}
