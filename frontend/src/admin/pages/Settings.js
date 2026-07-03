import React, { useEffect, useState } from "react";
import { Loader2, Save, CreditCard, Truck, Mail, ShieldCheck, KeyRound, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import adminApi from "../adminApi";
import { PageHeader, Card } from "../components/ui";

function Section({ integ, setField, icon: Icon, title, desc, group, children }) {
  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--accent))]/50"><Icon width={18} height={18} className="text-[hsl(var(--brand-charcoal))]" /></div>
          <div><h2 className="font-display text-lg leading-tight">{title}</h2><p className="text-xs text-muted-foreground">{desc}</p></div>
        </div>
        <Switch checked={!!integ[group]?.enabled} onCheckedChange={(v) => setField(group, "enabled", v)} data-testid={`${group}-enabled-switch`} />
      </div>
      {children}
    </Card>
  );
}

export default function Settings() {
  const [integ, setInteg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ current_password: "", new_password: "" });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => { adminApi.get("/settings").then((r) => setInteg(r.data.integrations)).finally(() => setLoading(false)); }, []);

  const setField = (group, key, value) => setInteg((p) => ({ ...p, [group]: { ...p[group], [key]: value } }));

  const save = async () => {
    setSaving(true);
    try { await adminApi.put("/settings", { integrations: integ }); toast.success("Réglages enregistrés"); }
    catch (e) { toast.error("Erreur d'enregistrement"); }
    setSaving(false);
  };

  const changePassword = async () => {
    if (!pw.current_password || !pw.new_password) { toast.error("Remplissez les deux champs"); return; }
    setPwSaving(true);
    try { await adminApi.post("/change-password", pw); toast.success("Mot de passe modifié"); setPw({ current_password: "", new_password: "" }); }
    catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); }
    setPwSaving(false);
  };

  if (loading || !integ) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-72 w-full rounded-2xl" /></div>;

  return (
    <div data-testid="admin-settings">
      <PageHeader title="Réglages" subtitle="Clés d'intégration — stockées en base, portables sur tout hébergement">
        <Button onClick={save} disabled={saving} data-testid="save-settings-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">
          {saving ? <Loader2 className="animate-spin mr-1" width={16} height={16} /> : <Save width={16} height={16} className="mr-1" />} Enregistrer
        </Button>
      </PageHeader>

      <div className="rounded-xl bg-[hsl(var(--accent))]/40 border border-[hsl(var(--border))] p-4 mb-6 flex items-start gap-2 text-sm">
        <ShieldCheck width={18} height={18} className="text-[hsl(var(--brand-olive))] shrink-0 mt-0.5" />
        <p>Renseignez ces clés quand vous les aurez. Elles sont sauvegardées dans la base de données — ainsi, si vous déployez le site ailleurs, votre configuration vous suit automatiquement.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Section integ={integ} setField={setField} icon={Truck} title="Mondial Relay" desc="Points relais & expéditions" group="mondial_relay">
          <div><Label className="text-xs">Code Enseigne</Label><Input value={integ.mondial_relay?.enseigne || ""} onChange={(e) => setField("mondial_relay", "enseigne", e.target.value)} className="mt-1" data-testid="mr-enseigne-input" /></div>
          <div><Label className="text-xs">Clé privée</Label><Input type="password" value={integ.mondial_relay?.private_key || ""} onChange={(e) => setField("mondial_relay", "private_key", e.target.value)} className="mt-1" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Brand ID</Label><Input value={integ.mondial_relay?.brand_id || ""} onChange={(e) => setField("mondial_relay", "brand_id", e.target.value)} className="mt-1" /></div>
            <div><Label className="text-xs">API</Label>
              <Select value={integ.mondial_relay?.api || "soap"} onValueChange={(v) => setField("mondial_relay", "api", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="soap">Web Service (SOAP)</SelectItem><SelectItem value="connect">Connect (REST)</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
        </Section>

        <Section integ={integ} setField={setField} icon={CreditCard} title="PayPal" desc="Paiement PayPal" group="paypal">
          <div><Label className="text-xs">Client ID</Label><Input value={integ.paypal?.client_id || ""} onChange={(e) => setField("paypal", "client_id", e.target.value)} className="mt-1" data-testid="paypal-client-input" /></div>
          <div><Label className="text-xs">Secret</Label><Input type="password" value={integ.paypal?.secret || ""} onChange={(e) => setField("paypal", "secret", e.target.value)} className="mt-1" /></div>
          <div><Label className="text-xs">Mode</Label>
            <Select value={integ.paypal?.mode || "sandbox"} onValueChange={(v) => setField("paypal", "mode", v)}>
              <SelectTrigger className="mt-1 max-w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="sandbox">Sandbox (test)</SelectItem><SelectItem value="live">Production</SelectItem></SelectContent>
            </Select>
          </div>
        </Section>

        <Section integ={integ} setField={setField} icon={CreditCard} title="Stripe" desc="Paiement par carte" group="stripe">
          <div><Label className="text-xs">Clé API secrète</Label><Input type="password" value={integ.stripe?.api_key || ""} onChange={(e) => setField("stripe", "api_key", e.target.value)} className="mt-1" placeholder="sk_live_... ou sk_test_..." /></div>
          <div><Label className="text-xs">Mode</Label>
            <Select value={integ.stripe?.mode || "test"} onValueChange={(v) => setField("stripe", "mode", v)}>
              <SelectTrigger className="mt-1 max-w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="test">Test</SelectItem><SelectItem value="live">Production</SelectItem></SelectContent>
            </Select>
          </div>
          <p className="text-[11px] text-muted-foreground">Laissez vide pour utiliser le mode test intégré.</p>
        </Section>

        <Section integ={integ} setField={setField} icon={Mail} title="E-mails (SMTP)" desc="E-mails transactionnels" group="smtp">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Serveur (host)</Label><Input value={integ.smtp?.host || ""} onChange={(e) => setField("smtp", "host", e.target.value)} className="mt-1" placeholder="smtp.gmail.com" /></div>
            <div><Label className="text-xs">Port</Label><Input type="number" value={integ.smtp?.port || 587} onChange={(e) => setField("smtp", "port", parseInt(e.target.value) || 587)} className="mt-1" /></div>
          </div>
          <div><Label className="text-xs">Utilisateur</Label><Input value={integ.smtp?.user || ""} onChange={(e) => setField("smtp", "user", e.target.value)} className="mt-1" /></div>
          <div><Label className="text-xs">Mot de passe</Label><Input type="password" value={integ.smtp?.password || ""} onChange={(e) => setField("smtp", "password", e.target.value)} className="mt-1" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Email expéditeur</Label><Input value={integ.smtp?.from_email || ""} onChange={(e) => setField("smtp", "from_email", e.target.value)} className="mt-1" /></div>
            <div><Label className="text-xs">Nom expéditeur</Label><Input value={integ.smtp?.from_name || ""} onChange={(e) => setField("smtp", "from_name", e.target.value)} className="mt-1" /></div>
          </div>
        </Section>

        <Section integ={integ} setField={setField} icon={ShieldCheck} title="VIES (TVA UE)" desc="Validation réelle des numéros de TVA" group="vies">
          <p className="text-sm text-muted-foreground">Activez pour valider les numéros de TVA intracommunautaires via le service VIES de la Commission européenne (gratuit, sans clé).</p>
        </Section>

        <Card className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--accent))]/50"><Lock width={18} height={18} className="text-[hsl(var(--brand-charcoal))]" /></div>
            <div><h2 className="font-display text-lg leading-tight">Mot de passe admin</h2><p className="text-xs text-muted-foreground">Changez votre mot de passe</p></div>
          </div>
          <div><Label className="text-xs">Mot de passe actuel</Label><Input type="password" value={pw.current_password} onChange={(e) => setPw((p) => ({ ...p, current_password: e.target.value }))} className="mt-1" data-testid="current-password-input" /></div>
          <div><Label className="text-xs">Nouveau mot de passe</Label><Input type="password" value={pw.new_password} onChange={(e) => setPw((p) => ({ ...p, new_password: e.target.value }))} className="mt-1" data-testid="new-password-input" /></div>
          <Button onClick={changePassword} disabled={pwSaving} variant="outline" data-testid="change-password-button" className="w-full">
            {pwSaving ? <Loader2 className="animate-spin mr-1" width={16} height={16} /> : <KeyRound width={16} height={16} className="mr-1" />} Changer le mot de passe
          </Button>
        </Card>
      </div>
    </div>
  );
}
