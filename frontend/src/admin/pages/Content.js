import React, { useEffect, useState } from "react";
import { Loader2, Save, Megaphone, Image as ImageIcon, BookOpen, Truck, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import adminApi from "../adminApi";
import { PageHeader, Card } from "../components/ui";
import { ImageUpload } from "../components/ImageUpload";

const LANGS = [["it", "IT"], ["en", "EN"], ["fr", "FR"], ["de", "DE"], ["es", "ES"]];

function MLField({ s, setPath, label, base, multiline }) {
  const [g, k] = base.split(".");
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <Tabs defaultValue="fr" className="mt-1">
        <TabsList className="h-8">{LANGS.map(([c, l]) => <TabsTrigger key={c} value={c} className="text-xs px-2 h-6">{l}</TabsTrigger>)}</TabsList>
        {LANGS.map(([c]) => (
          <TabsContent key={c} value={c} className="mt-2">
            {multiline
              ? <Textarea data-testid={`content-${base}-${c}`} value={(s[g]?.[k]?.[c]) || ""} onChange={(e) => setPath(`${base}.${c}`, e.target.value)} rows={3} />
              : <Input data-testid={`content-${base}-${c}`} value={(s[g]?.[k]?.[c]) || ""} onChange={(e) => setPath(`${base}.${c}`, e.target.value)} />}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

export default function Content() {
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { adminApi.get("/settings").then((r) => setS(r.data)).finally(() => setLoading(false)); }, []);

  const setPath = (path, value) => {
    setS((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      let o = next; const parts = path.split(".");
      for (let i = 0; i < parts.length - 1; i++) { o[parts[i]] = o[parts[i]] || {}; o = o[parts[i]]; }
      o[parts[parts.length - 1]] = value;
      return next;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      await adminApi.put("/settings", {
        announcement: s.announcement, hero: s.hero, story: s.story,
        free_shipping_threshold_eur: parseFloat(s.free_shipping_threshold_eur) || 0,
        social: s.social, contact: s.contact, trust_badges_enabled: s.trust_badges_enabled,
      });
      toast.success("Contenu enregistré");
    } catch (e) { toast.error("Erreur d'enregistrement"); }
    setSaving(false);
  };

  if (loading || !s) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-72 w-full rounded-2xl" /></div>;

  return (
    <div data-testid="admin-content">
      <PageHeader title="Contenu du site" subtitle="Bandeau, page d'accueil, histoire & coordonnées">
        <Button onClick={save} disabled={saving} data-testid="save-content-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">
          {saving ? <Loader2 className="animate-spin mr-1" width={16} height={16} /> : <Save width={16} height={16} className="mr-1" />} Enregistrer
        </Button>
      </PageHeader>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg flex items-center gap-2"><Megaphone width={18} height={18} className="text-[hsl(var(--primary))]" /> Bandeau d'annonce</h2>
            <Switch checked={!!s.announcement?.enabled} onCheckedChange={(v) => setPath("announcement.enabled", v)} data-testid="announcement-enabled-switch" />
          </div>
          <MLField s={s} setPath={setPath} label="Texte du bandeau" base="announcement.text" />
          <div><Label className="text-xs">Lien (optionnel)</Label><Input value={s.announcement?.link || ""} onChange={(e) => setPath("announcement.link", e.target.value)} className="mt-1" placeholder="/shop" /></div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-lg flex items-center gap-2"><Truck width={18} height={18} className="text-[hsl(var(--primary))]" /> Livraison & confiance</h2>
          <div><Label className="text-xs">Seuil de livraison offerte affiché (€)</Label><Input type="number" value={s.free_shipping_threshold_eur} onChange={(e) => setPath("free_shipping_threshold_eur", e.target.value)} className="mt-1 max-w-[160px]" data-testid="free-shipping-threshold-input" /></div>
          <label className="flex items-center justify-between rounded-lg border border-[hsl(var(--border))] p-3"><span className="text-sm">Afficher les badges de confiance</span><Switch checked={!!s.trust_badges_enabled} onCheckedChange={(v) => setPath("trust_badges_enabled", v)} /></label>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-lg flex items-center gap-2"><ImageIcon width={18} height={18} className="text-[hsl(var(--primary))]" /> Hero (page d'accueil)</h2>
          <MLField s={s} setPath={setPath} label="Titre" base="hero.title" />
          <MLField s={s} setPath={setPath} label="Sous-titre" base="hero.subtitle" multiline />
          <div><Label className="text-xs mb-1 block">Image du hero</Label><ImageUpload value={s.hero?.image_url} onChange={(url) => setPath("hero.image_url", url)} testid="hero-image-upload" /></div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg flex items-center gap-2"><BookOpen width={18} height={18} className="text-[hsl(var(--primary))]" /> Notre histoire</h2>
            <Switch checked={!!s.story?.enabled} onCheckedChange={(v) => setPath("story.enabled", v)} />
          </div>
          <MLField s={s} setPath={setPath} label="Titre" base="story.title" />
          <MLField s={s} setPath={setPath} label="Texte" base="story.body" multiline />
          <div><Label className="text-xs mb-1 block">Image</Label><ImageUpload value={s.story?.image_url} onChange={(url) => setPath("story.image_url", url)} testid="story-image-upload" /></div>
        </Card>

        <Card className="space-y-4 lg:col-span-2">
          <h2 className="font-display text-lg flex items-center gap-2"><Share2 width={18} height={18} className="text-[hsl(var(--primary))]" /> Coordonnées & réseaux</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div><Label className="text-xs">Email de contact</Label><Input value={s.contact?.email || ""} onChange={(e) => setPath("contact.email", e.target.value)} className="mt-1" /></div>
            <div><Label className="text-xs">Téléphone</Label><Input value={s.contact?.phone || ""} onChange={(e) => setPath("contact.phone", e.target.value)} className="mt-1" /></div>
            <div><Label className="text-xs">Adresse</Label><Input value={s.contact?.address || ""} onChange={(e) => setPath("contact.address", e.target.value)} className="mt-1" /></div>
            <div><Label className="text-xs">Instagram</Label><Input value={s.social?.instagram || ""} onChange={(e) => setPath("social.instagram", e.target.value)} className="mt-1" placeholder="https://instagram.com/..." /></div>
            <div><Label className="text-xs">Facebook</Label><Input value={s.social?.facebook || ""} onChange={(e) => setPath("social.facebook", e.target.value)} className="mt-1" /></div>
            <div><Label className="text-xs">WhatsApp</Label><Input value={s.social?.whatsapp || ""} onChange={(e) => setPath("social.whatsapp", e.target.value)} className="mt-1" placeholder="+39..." /></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
