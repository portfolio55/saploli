import React, { useEffect, useState } from "react";
import { Star, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/common/StarRating";
import { useI18n, LangLink } from "@/i18n/I18nProvider";
import { useAuth } from "@/context/AuthProvider";
import api from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function Reviews({ slug }) {
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => api.get(`/products/${slug}/reviews`).then((r) => setReviews(r.data)).catch(() => {});
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [slug]);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/products/${slug}/reviews`, { rating, title, body });
      toast.success(t("product.submitReview"));
      setTitle(""); setBody(""); setRating(5);
      load();
    } catch (err) { toast.error(t("auth.error")); }
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      {reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed p-6 text-center">
          <Star className="mx-auto text-[hsl(var(--brand-stone))]" width={28} height={28} />
          <p className="font-display text-lg mt-2">{t("product.noReviews")}</p>
          <p className="text-sm text-muted-foreground">{t("product.beFirst")}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r, i) => (
            <div key={i} className="rounded-xl border p-4" data-testid="product-review">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{r.author_name}</span>
                  {r.verified && <span className="inline-flex items-center gap-1 text-[11px] text-[hsl(var(--brand-olive))]"><BadgeCheck width={13} height={13} /> {t("product.verifiedPurchase")}</span>}
                </div>
                <StarRating value={r.rating} count={0} showCount={false} size={14} />
              </div>
              {r.title && <p className="font-medium text-sm mt-2">{r.title}</p>}
              <p className="text-sm text-muted-foreground mt-1">{r.body}</p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl bg-[hsl(var(--brand-sand))] p-5">
        <h4 className="font-display text-lg mb-3">{t("product.writeReview")}</h4>
        {isAuthenticated ? (
          <form onSubmit={submit} className="space-y-3" data-testid="review-form">
            <div>
              <span className="text-sm font-medium mr-3">{t("product.yourRating")}</span>
              <span className="inline-flex">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button type="button" key={i} onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)} aria-label={`${i} stars`}>
                    <Star width={22} height={22} className={cn((hover || rating) >= i ? "fill-[hsl(var(--brand-citrus))] text-[hsl(var(--brand-citrus))]" : "text-[hsl(var(--brand-stone))]")} />
                  </button>
                ))}
              </span>
            </div>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("product.reviewTitle")} data-testid="review-title-input" />
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={t("product.reviewBody")} required data-testid="review-body-input" />
            <Button type="submit" disabled={submitting} data-testid="review-submit-button" className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--brand-terracotta-dark))]">{t("product.submitReview")}</Button>
          </form>
        ) : (
          <LangLink to="/login" className="text-sm text-[hsl(var(--primary))] hover:underline">{t("product.loginToReview")}</LangLink>
        )}
      </div>
    </div>
  );
}
