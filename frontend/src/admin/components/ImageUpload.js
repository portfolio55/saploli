import React, { useRef, useState } from "react";
import { UploadCloud, X, Loader2, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import adminApi, { fileUrl } from "../adminApi";
import { cn } from "@/lib/utils";

export function ImageUpload({ value, onChange, className, testid = "image-upload" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", f);
      const r = await adminApi.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      onChange(r.data.url);
      toast.success("Image t\u00e9l\u00e9vers\u00e9e");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "\u00c9chec du t\u00e9l\u00e9versement");
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className={cn("flex items-center gap-4", className)}>
      <div className="relative h-24 w-24 shrink-0 rounded-xl border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--brand-paper))] overflow-hidden grid place-items-center">
        {value ? (
          <>
            <img src={fileUrl(value)} alt="preview" className="h-full w-full object-contain" />
            <button type="button" onClick={() => onChange("")} data-testid={`${testid}-remove`}
              className="absolute top-1 right-1 h-5 w-5 grid place-items-center rounded-full bg-black/60 text-white hover:bg-black">
              <X width={12} height={12} />
            </button>
          </>
        ) : (
          <ImageIcon width={26} height={26} className="text-muted-foreground" />
        )}
      </div>
      <div className="space-y-2">
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleFile} className="hidden" data-testid={`${testid}-input`} />
        <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading}
          data-testid={`${testid}-button`}
          className="inline-flex items-center gap-2 rounded-lg border border-[hsl(var(--border))] bg-white px-3 py-2 text-sm hover:bg-[hsl(var(--accent))]/40 transition-colors disabled:opacity-60">
          {uploading ? <Loader2 width={15} height={15} className="animate-spin" /> : <UploadCloud width={15} height={15} />}
          {uploading ? "T\u00e9l\u00e9versement..." : "T\u00e9l\u00e9verser une image"}
        </button>
        <p className="text-[11px] text-muted-foreground">JPG, PNG, WEBP · max 8 Mo</p>
      </div>
    </div>
  );
}
