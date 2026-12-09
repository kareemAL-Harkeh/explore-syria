import { Heart } from "lucide-react";
import { useLocation } from "wouter";
import { useFavorites } from "@/hooks/useFavorites";
import { useLanguage } from "@/lib/LanguageContext";
import { toast } from "@/hooks/use-toast";
import type { FavoriteKind } from "@/types/dtos";

interface FavoriteButtonProps {
  kind: FavoriteKind;
  id: string;
  /** "icon" is a round overlay button for cards; "pill" shows a text label. */
  variant?: "icon" | "pill";
  className?: string;
}

export function FavoriteButton({ kind, id, variant = "icon", className = "" }: FavoriteButtonProps) {
  const { tr } = useLanguage();
  const [, setLocation] = useLocation();
  const { isFavorite, toggle, isAuthenticated } = useFavorites();
  const saved = isFavorite(kind, id);
  const label = saved ? tr("إزالة من المفضلة", "Remove from favourites") : tr("إضافة إلى المفضلة", "Add to favourites");

  const handleClick = () => {
    if (!isAuthenticated) {
      toast({ title: tr("سجّل الدخول أولاً", "Please log in first"), description: tr("سجّل الدخول لحفظ الأماكن والفنادق في مفضلتك.", "Log in to save places and hotels to your favourites.") });
      setLocation("/login");
      return;
    }
    toggle(kind, id);
  };

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
          saved ? "border-[#A6432E] bg-[#A6432E] text-white" : "border-[#A6432E]/40 bg-white/70 text-[#A6432E] hover:bg-[#A6432E]/10"
        } ${className}`}
      >
        <Heart className={`h-4 w-4 ${saved ? "fill-white" : ""}`} />
        {saved ? tr("في المفضلة", "Saved") : tr("أضف للمفضلة", "Save")}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow transition hover:scale-110 ${className}`}
    >
      <Heart className={`h-5 w-5 ${saved ? "fill-[#A6432E] text-[#A6432E]" : "text-[#2B1D14]/70"}`} />
    </button>
  );
}
