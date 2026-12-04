// src/components/FlipCard.tsx
import { useState } from "react";
import { OrnamentalMotif } from "@/components/OrnamentalMotif";
import { useLanguage } from "@/lib/LanguageContext";

interface FlipCardProps {
  imageUrl?: string;
  title: string;
  description: string;
  tag?: string;
  accent?: string; // لون التلوين للبديل البصري إذا ما في صورة
}

// كرت قابل للقلب: الوجه الأمامي صورة + عنوان، الخلفي وصف كامل. القلب بالضغط
// (click) مش بالـ hover — عشان يشتغل منيح عالموبايل واللمس.
export function FlipCard({
  imageUrl,
  title,
  description,
  tag,
  accent = "#A6432E",
}: FlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const { tr } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      className="group relative aspect-[3/4] w-full text-start [perspective:1200px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3E] rounded-2xl"
      aria-pressed={flipped}
      aria-label={`${title} — ${tr("اضغط لقلب البطاقة", "tap to flip the card")}`}
    >
      <div
        className="relative w-full h-full transition-transform duration-700 [transform-style:preserve-3d]"
        style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        {/* الوجه الأمامي — الصورة */}
        <div className="absolute inset-0 rounded-2xl overflow-hidden [backface-visibility:hidden] border-2 border-[#2B1D14]/10 shadow-sm">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                background: `linear-gradient(155deg, ${accent}55, ${accent}15)`,
              }}
            >
              <OrnamentalMotif
                size={70}
                color={accent}
                className="opacity-50"
              />
            </div>
          )}
          {!imageUrl && (
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C2430]/85 via-[#1C2430]/10 to-transparent" />
          )}
          <div className="absolute bottom-0 inset-x-0 p-4">
            {tag && (
              <span className="text-[10px] font-bold uppercase tracking-wide text-[#C79A3E] mb-1 block">
                {tag}
              </span>
            )}
            <h4 className="font-heading font-bold text-[#F1E7D5] text-lg leading-snug">
              {title}
            </h4>
            <span className="text-[10px] text-[#F1E7D5]/50 mt-1 block">
              {tr("اضغط لعرض التفاصيل", "Tap for details")} ↻
            </span>
          </div>
        </div>

        {/* الوجه الخلفي — النص */}
        <div
          className="absolute inset-0 rounded-2xl overflow-hidden [backface-visibility:hidden] border-2 border-[#C79A3E]/40 bg-[#2B1D14] p-5 flex flex-col justify-center"
          style={{ transform: "rotateY(180deg)" }}
        >
          {tag && (
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#C79A3E] mb-2 block">
              {tag}
            </span>
          )}
          <h4 className="font-heading font-bold text-[#F1E7D5] text-lg leading-snug mb-2">
            {title}
          </h4>
          <p className="text-sm text-[#F1E7D5]/70 leading-relaxed">
            {description}
          </p>
          <span className="text-[10px] text-[#F1E7D5]/40 mt-4 block">
            {tr("اضغط للرجوع", "Tap to go back")} ↺
          </span>
        </div>
      </div>
    </button>
  );
}


