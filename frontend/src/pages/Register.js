import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n, LangLink, useLangNavigate } from "@/i18n/I18nProvider";
import { useAuth } from "@/context/AuthProvider";
import Meta from "@/components/common/Meta";
import { toast } from "sonner";

export default function Register() {
  const { t } = useI18n();
  const { register } = useAuth();
  const navigate = useLangNavigate();
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setLoading(true);
    try { await register(form); toast.success(t("auth.registerBtn")); navigate("/account"); }
    catch (err) { toast.error(err?.response?.data?.detail || t("auth.error")); }
    setLoading(false);
  };

  return (
    <div className="container-max px-4 sm:px-6 lg:px-8 py-12">
      <Meta title={t("auth.registerTitle")} path="/register" />
      <div className="mx-auto max-w-md rounded-2xl border bg-card p-7 shadow-[var(--shadow-card)]">
        <h1 className="font-display text-2xl">{t("auth.registerTitle")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("auth.registerSubtitle")}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>{t("auth.firstName")}</Label><Input value={form.first_name} onChange={set("first_name")} data-testid="register-firstname-input" className="mt-1" /></div>
            <div><Label>{t("auth.lastName")}</Label><Input value={form.last_name} onChange={set("last_name")} data-testid="register-lastname-input" className="mt-1" /></div>
          </div>
          <div><Label>{t("auth.email")}</Label><Input type="email" required value={form.email} onChange={set("email")} data-testid="register-email-input" className="mt-1" /></div>
          <div><Label>{t("auth.password")}</Label><Input type="password" required value={form.password} onChange={set("password")} data-testid="register-password-input" className="mt-1" /></div>
          <Button type="submit" disabled={loading} data-testid="register-submit-button" className="w-full bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">{t("auth.registerBtn")}</Button>
        </form>
        <p className="text-sm text-muted-foreground mt-4">{t("auth.haveAccount")} <LangLink to="/login" className="text-[hsl(var(--primary))] hover:underline">{t("auth.loginBtn")}</LangLink></p>
      </div>
    </div>
  );
}
