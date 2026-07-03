import React, { useState, useEffect } from "react";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useI18n } from "@/i18n/I18nProvider";

export function CookieConsent() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  const [manage, setManage] = useState(false);
  const [prefs, setPrefs] = useState({ analytics: true, marketing: false });

  useEffect(() => {
    const saved = localStorage.getItem("sdb_cookie_consent");
    if (!saved) setVisible(true);
  }, []);

  const save = (data) => {
    localStorage.setItem("sdb_cookie_consent", JSON.stringify(data));
    setVisible(false); setManage(false);
  };

  if (!visible) return null;
  return (
    <>
      <div data-testid="cookie-consent-banner" className="fixed inset-x-0 bottom-0 z-50 p-4">
        <div className="container-max rounded-2xl border bg-card shadow-[var(--shadow-float)] p-5 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-start gap-3 flex-1">
            <Cookie className="text-[hsl(var(--primary))] shrink-0" width={22} height={22} />
            <div>
              <p className="font-display text-base">{t("cookie.title")}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{t("cookie.text")}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button variant="outline" data-testid="cookie-consent-manage-button" onClick={() => setManage(true)}>{t("cookie.manage")}</Button>
            <Button variant="outline" data-testid="cookie-consent-reject-button" onClick={() => save({ necessary: true, analytics: false, marketing: false })}>{t("cookie.reject")}</Button>
            <Button data-testid="cookie-consent-accept-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]" onClick={() => save({ necessary: true, analytics: true, marketing: true })}>{t("cookie.accept")}</Button>
          </div>
        </div>
      </div>
      <Dialog open={manage} onOpenChange={setManage}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-display">{t("cookie.manage")}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between"><span className="text-sm font-medium">{t("cookie.necessary")}</span><Switch checked disabled /></div>
            <div className="flex items-center justify-between"><span className="text-sm font-medium">{t("cookie.analytics")}</span><Switch checked={prefs.analytics} onCheckedChange={(v) => setPrefs({ ...prefs, analytics: v })} /></div>
            <div className="flex items-center justify-between"><span className="text-sm font-medium">{t("cookie.marketing")}</span><Switch checked={prefs.marketing} onCheckedChange={(v) => setPrefs({ ...prefs, marketing: v })} /></div>
          </div>
          <DialogFooter>
            <Button className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]" onClick={() => save({ necessary: true, ...prefs })}>{t("cookie.savePrefs")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
