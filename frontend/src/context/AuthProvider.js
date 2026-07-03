import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("sdb_token") || null);
  const [customer, setCustomer] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sdb_customer") || "null"); } catch (e) { return null; }
  });

  useEffect(() => {
    if (token) {
      // Always refresh profile so role (admin) is up to date, even from a cached session.
      api.get("/auth/me")
        .then((res) => {
          setCustomer(res.data);
          localStorage.setItem("sdb_customer", JSON.stringify(res.data));
        })
        .catch((e) => { if (e?.response?.status === 401) logout(); });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = (tok, cust) => {
    setToken(tok); setCustomer(cust);
    if (tok) localStorage.setItem("sdb_token", tok); else localStorage.removeItem("sdb_token");
    if (cust) localStorage.setItem("sdb_customer", JSON.stringify(cust)); else localStorage.removeItem("sdb_customer");
  };

  const login = useCallback(async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    persist(res.data.token, res.data.customer);
    return res.data;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await api.post("/auth/register", payload);
    persist(res.data.token, res.data.customer);
    return res.data;
  }, []);

  const logout = useCallback(() => { persist(null, null); }, []);

  return (
    <AuthContext.Provider value={{ token, customer, login, register, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
