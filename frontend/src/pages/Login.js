import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n, LangLink, useLangNavigate } from "@/i18n/I18nProvider";
import { useAuth } from "@/context/AuthProvider";
import Meta from "@/components/common/Meta";
import { toast } from "sonner";

export default function Login() {
  const { t } = useI18n();
  const { login } = useAuth();
  const navigate = useLangNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setLoading(true);
    try { await login(email, password); toast.success(t("auth.loginBtn")); navigate("/account"); }
    catch (err) { toast.error(err?.response?.data?.detail || t("auth.error")); }
    setLoading(false);
  };

  return (
    <div className="container-max px-4 sm:px-6 lg:px-8 py-12">
      <Meta title={t("auth.loginTitle")} path="/login" />
      <div className="mx-auto max-w-md rounded-2xl border bg-card p-7 shadow-[var(--shadow-card)]">
        <h1 className="font-display text-2xl">{t("auth.loginTitle")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("auth.loginSubtitle")}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><Label htmlFor="email">{t("auth.email")}</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} data-testid="login-email-input" className="mt-1" /></div>
          <div><Label htmlFor="password">{t("auth.password")}</Label><Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} data-testid="login-password-input" className="mt-1" /></div>
          <Button type="submit" disabled={loading} data-testid="login-submit-button" className="w-full bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">{t("auth.loginBtn")}</Button>
        </form>
        <p className="text-sm text-muted-foreground mt-4">{t("auth.noAccount")} <LangLink to="/register" className="text-[hsl(var(--primary))] hover:underline">{t("auth.registerBtn")}</LangLink></p>
        <p className="mt-4 rounded-lg bg-[hsl(var(--brand-sand))] p-2 text-xs text-muted-foreground">{t("auth.testHint")}</p>
      </div>
    </div>
  );
}
