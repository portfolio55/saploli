import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { AdminAuthProvider, useAdminAuth } from "./AdminAuthProvider";
import AdminLayout from "./AdminLayout";
import AdminLogin from "./pages/AdminLogin";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import ProductEditor from "./pages/ProductEditor";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import PromoCodes from "./pages/PromoCodes";
import Categories from "./pages/Categories";
import Content from "./pages/Content";
import Settings from "./pages/Settings";

function RequireAdmin({ children }) {
  const { isAuthed, loading } = useAdminAuth();
  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[hsl(var(--brand-sand))]">
        <Loader2 className="animate-spin text-[hsl(var(--primary))]" width={32} height={32} />
      </div>
    );
  }
  if (!isAuthed) return <Navigate to="/admin/login" replace />;
  return children;
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductEditor />} />
          <Route path="products/:slug" element={<ProductEditor />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="promo-codes" element={<PromoCodes />} />
          <Route path="categories" element={<Categories />} />
          <Route path="content" element={<Content />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
      <Toaster position="top-right" richColors closeButton />
    </AdminAuthProvider>
  );
}
