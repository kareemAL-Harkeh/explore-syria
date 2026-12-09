import { useRef, useState } from "react";
import { ImagePlus, Loader2, UploadCloud } from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import { useLanguage } from "@/lib/LanguageContext";
import { Input } from "@/components/ui/input";

export type ContentImageKind = "places" | "hotels" | "cities" | "regions" | "content";

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  kind: ContentImageKind;
  disabled?: boolean;
}

/** Admin image picker: upload from the device (stored on the server) or paste an address. */
export function ImageUploadField({ value, onChange, kind, disabled = false }: ImageUploadFieldProps) {
  const { tr } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError(tr("اختر ملف صورة صالحاً.", "Choose a valid image file."));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(tr("حجم الصورة يجب ألا يتجاوز 5 ميغابايت.", "The image must not exceed 5 MB."));
      return;
    }

    const body = new FormData();
    body.append("file", file);
    setUploading(true);
    try {
      const response = await apiClient.post<{ imageUrl: string }>("/uploads/content-image", body, {
        params: { kind },
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange(response.data.imageUrl);
    } catch (uploadError) {
      const message = (uploadError as { detail?: string })?.detail;
      setError(message || tr("تعذر رفع الصورة. حاول مرة أخرى.", "Could not upload the image. Please try again."));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={disabled || uploading}
        onChange={(event) => { void handleFile(event.target.files?.[0]); event.currentTarget.value = ""; }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-xl border border-[#0F6E68]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F6E68] hover:bg-[#0F6E68]/5 disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
          {uploading ? tr("جارٍ رفع الصورة...", "Uploading image...") : tr("رفع صورة من الجهاز", "Upload from device")}
        </button>
        {value && (
          <button type="button" onClick={() => onChange("")} className="text-xs font-semibold text-[#A6432E] hover:underline">
            {tr("إزالة الصورة", "Remove image")}
          </button>
        )}
      </div>

      {value ? (
        <img src={value} alt={tr("معاينة الصورة", "Image preview")} className="max-h-40 w-full rounded-xl border border-[#2B1D14]/10 bg-white object-cover" />
      ) : (
        <p className="flex items-center gap-1 text-xs text-[#2B1D14]/50">
          <ImagePlus size={13} /> {tr("JPEG أو PNG أو WebP، بحد أقصى 5 MB", "JPEG, PNG or WebP, up to 5 MB")}
        </p>
      )}

      <Input
        value={value.startsWith("/uploads/") ? "" : value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={tr("أو الصق رابط صورة (https://...)", "Or paste an image address (https://...)")}
        disabled={disabled}
        dir="ltr"
        aria-label={tr("رابط الصورة", "Image address")}
      />
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
