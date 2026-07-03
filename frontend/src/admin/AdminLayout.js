import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingBag, Ticket, FolderTree, FileText,
  Settings as SettingsIcon, LogOut, Store, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "./AdminAuthProvider";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true, testid: "nav-dashboard" },
  { to: "/admin/products", label: "Produits", icon: Package, testid: "nav-products" },
  { to: "/admin/orders", label: "Commandes", icon: ShoppingBag, testid: "nav-orders" },
  { to: "/admin/promo-codes", label: "Codes promo", icon: Ticket, testid: "nav-promos" },
  { to: "/admin/categories", label: "Cat\u00e9gories", icon: FolderTree, testid: "nav-categories" },
  { to: "/admin/content", label: "Contenu du site", icon: FileText, testid: "nav-content" },
  { to: "/admin/settings", label: "R\u00e9glages", icon: SettingsIcon, testid: "nav-settings" },
];

function SidebarContent({ onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 h-16 border-b border-white/10">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[hsl(var(--primary))] text-white font-display text-lg">S</div>
        <div className="leading-tight">
          <p className="font-display text-white text-sm">Sapori del Belìce</p>
          <p className="text-[10px] uppercase tracking-widest text-white/50">Administration</p>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            data-testid={n.testid}
            onClick={onNavigate}
            className={({ isActive }) => cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
              isActive
                ? "bg-[hsl(var(--primary))] text-white font-medium"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            )}
          >
            <n.icon width={18} height={18} />
            {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-3 py-4 border-t border-white/10 space-y-1">
        <a href="/" target="_blank" rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors">
          <Store width={18} height={18} /> Voir la boutique
        </a>
        <button onClick={onLogout} data-testid="admin-logout-button"
          className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors">
          <LogOut width={18} height={18} /> Déconnexion
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const doLogout = () => { logout(); navigate("/admin/login"); };

  return (
    <div className="min-h-screen bg-[hsl(var(--brand-sand))]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 bg-[hsl(var(--brand-charcoal))] z-30">
        <SidebarContent onNavigate={() => setOpen(false)} onLogout={doLogout} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-[hsl(var(--brand-charcoal))]">
            <SidebarContent onNavigate={() => setOpen(false)} onLogout={doLogout} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between h-16 px-4 sm:px-6 bg-white/80 backdrop-blur border-b border-[hsl(var(--border))]">
          <button className="lg:hidden" onClick={() => setOpen(true)} data-testid="admin-menu-toggle">
            <Menu width={22} height={22} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline" data-testid="admin-email">{admin?.email}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[hsl(var(--accent))] text-[hsl(var(--brand-charcoal))] font-medium text-sm">
              {(admin?.email || "A")[0].toUpperCase()}
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8 max-w-[1400px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
