import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import adminApi from "./adminApi";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("sdb_admin_token") || null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("sdb_admin_token"));

  useEffect(() => {
    if (token) {
      adminApi.get("/me")
        .then((r) => setAdmin(r.data))
        .catch(() => { localStorage.removeItem("sdb_admin_token"); setToken(null); setAdmin(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line
  }, []);

  const login = useCallback(async (email, password) => {
    const r = await adminApi.post("/login", { email, password });
    localStorage.setItem("sdb_admin_token", r.data.token);
    setToken(r.data.token);
    setAdmin(r.data.admin);
    return r.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("sdb_admin_token");
    setToken(null);
    setAdmin(null);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ token, admin, login, logout, loading, isAuthed: !!token }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
