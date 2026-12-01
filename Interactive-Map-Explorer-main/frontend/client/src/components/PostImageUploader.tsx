import { useRef, useState } from "react";
import { ImagePlus, Loader2, UploadCloud } from "lucide-react";
import { apiClient } from "@/lib/apiClient";

interface PostImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
}

export function PostImageUploader({ value, onChange, disabled = false }: PostImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("اختر ملف صورة صالحاً.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("حجم الصورة يجب ألا يتجاوز 5 ميغابايت.");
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
      setError(message || "تعذر رفع الصورة. حاول مرة أخرى.");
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
          {uploading ? "جارٍ رفع الصورة..." : "رفع صورة من الجهاز"}
        </button>
        {value && <span className="text-xs text-[#0F6E68]">تم اختيار صورة</span>}
      </div>
      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-[#2B1D14]/10 bg-white">
          <img src={value} alt="معاينة الصورة" className="max-h-48 w-full object-cover" />
          <button type="button" onClick={() => onChange("")} className="absolute left-2 top-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">إزالة الصورة</button>
        </div>
      ) : (
        <p className="flex items-center gap-1 text-xs text-[#2B1D14]/50"><ImagePlus size={13} /> JPEG أو PNG أو WebP، بحد أقصى 5 MB</p>
      )}
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
