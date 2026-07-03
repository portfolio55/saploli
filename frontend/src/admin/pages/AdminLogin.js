import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAdminAuth } from "../AdminAuthProvider";

export default function AdminLogin() {
  const { login, isAuthed } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (isAuthed) navigate("/admin"); }, [isAuthed, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Bienvenue \u00e0 l'administration");
      navigate("/admin");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Identifiants invalides");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[hsl(var(--brand-charcoal))] px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[hsl(var(--primary))] text-white font-display text-2xl mb-3">S</div>
          <h1 className="font-display text-2xl text-white">Sapori del Belìce</h1>
          <p className="text-sm text-white/50 uppercase tracking-widest mt-1">Administration</p>
        </div>
        <form onSubmit={submit} className="rounded-2xl bg-white p-6 shadow-[var(--shadow-float)] space-y-4" data-testid="admin-login-form">
          <div>
            <Label className="text-xs">Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              data-testid="admin-login-email" className="mt-1" placeholder="admin@saporidelbelice.com" />
          </div>
          <div>
            <Label className="text-xs">Mot de passe</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              data-testid="admin-login-password" className="mt-1" placeholder="••••••" />
          </div>
          <Button type="submit" disabled={loading} data-testid="admin-login-submit"
            className="w-full h-11 bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">
            {loading ? <Loader2 className="animate-spin" width={18} height={18} /> : "Se connecter"}
          </Button>
          <p className="text-[11px] text-muted-foreground flex items-center justify-center gap-1 pt-1">
            <ShieldCheck width={12} height={12} /> Accès réservé aux administrateurs
          </p>
        </form>
      </div>
    </div>
  );
}
