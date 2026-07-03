import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const CartContext = createContext(null);

function load() {
  try { return JSON.parse(localStorage.getItem("sdb_cart") || "[]"); } catch (e) { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem("sdb_cart", JSON.stringify(items)); } catch (e) {}
  }, [items]);

  const addItem = useCallback((product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.slug === product.slug);
      if (existing) {
        return prev.map((i) => i.slug === product.slug ? { ...i, qty: i.qty + qty } : i);
      }
      return [...prev, {
        slug: product.slug, name: product.name, price_eur: product.price_eur,
        image: product.image, qty,
        category_slug: product.category_slug, is_alcohol: product.is_alcohol,
      }];
    });
    setDrawerOpen(true);
  }, []);

  const updateQty = useCallback((slug, qty) => {
    setItems((prev) => prev.map((i) => i.slug === slug ? { ...i, qty: Math.max(1, qty) } : i));
  }, []);

  const removeItem = useCallback((slug) => {
    setItems((prev) => prev.filter((i) => i.slug !== slug));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotalEur = Math.round(items.reduce((s, i) => s + i.price_eur * i.qty, 0) * 100) / 100;

  return (
    <CartContext.Provider value={{
      items, addItem, updateQty, removeItem, clear, count, subtotalEur,
      drawerOpen, setDrawerOpen,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
