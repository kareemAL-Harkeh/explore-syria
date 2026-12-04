import { useRef, useState } from "react";
import { ImagePlus, Loader2, UploadCloud } from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import { useLanguage } from "@/lib/LanguageContext";

interface PostImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
}

export function PostImageUploader({ value, onChange, disabled = false }: PostImageUploaderProps) {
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
      const response = await apiClient.post<{ imageUrl: string }>("/uploads/post-image", body, {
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
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-xl border border-[#0F6E68]/20 bg-white px-4 py-3 text-sm font-semibold text-[#0F6E68] hover:bg-[#0F6E68]/5 disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
          {uploading ? tr("جارٍ رفع الصورة...", "Uploading image...") : tr("رفع صورة من الجهاز", "Upload an image from your device")}
        </button>
        {value && <span className="text-xs text-[#0F6E68]">{tr("تم اختيار صورة", "Image selected")}</span>}
      </div>
      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-[#2B1D14]/10 bg-white">
          <img src={value} alt={tr("معاينة الصورة", "Image preview")} className="max-h-48 w-full object-cover" />
          <button type="button" onClick={() => onChange("")} className="absolute start-2 top-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">{tr("إزالة الصورة", "Remove image")}</button>
        </div>
      ) : (
        <p className="flex items-center gap-1 text-xs text-[#2B1D14]/50"><ImagePlus size={13} /> {tr("JPEG أو PNG أو WebP، بحد أقصى 5 MB", "JPEG, PNG or WebP, up to 5 MB")}</p>
      )}
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
