// src/components/scrollytelling/StoryVisual.tsx
import { OrnamentalMotif } from "@/components/OrnamentalMotif";

interface StoryVisualProps {
  accent: string;
  index: number;
  imageUrl?: string; // مسار من public/assets، متل "/assets/damascus.jpg"
  title: string; // لازم لـ alt الصورة
  fullBleed?: boolean; // true = تغطية كاملة بدون حواف مدورة ولا حدود (وضع الهيرو)
}

// طبقة مرئية واحدة — كل قصة إلها طبقة، والـ GSAP بالكومبوننت الأب بيتحكم بالـ
// opacity/scale بين الطبقات للانتقال السينمائي. إذا في imageUrl بتعرض الصورة
// الحقيقية، وإلا بترجع للبديل البصري (تدرج لوني + الموتيف) كـ fallback.
export function StoryVisual({
  accent,
  index,
  imageUrl,
  title,
  fullBleed = false,
}: StoryVisualProps) {
  const shape = fullBleed ? "" : "rounded-2xl";

  if (imageUrl) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${shape}`}>
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover"
          loading={index === 0 ? "eager" : "lazy"}
        />
        {!fullBleed && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C2430]/50 via-transparent to-transparent" />
            <span className="absolute bottom-5 right-5 text-xs text-[#F1E7D5]/70 font-[El_Messiri]">
              {String(index + 1).padStart(2, "0")}
            </span>
          </>
        )}
      </div>
    );
  }

  // Fallback — لحد ما تنضاف الصورة لهاي القصة بالذات
  return (
    <div
      className={`w-full h-full flex items-center justify-center overflow-hidden ${shape}`}
      style={{
        background: `radial-gradient(circle at 30% 20%, ${accent}55, ${accent}15 60%, #1C2430 100%)`,
      }}
    >
      <OrnamentalMotif
        size={fullBleed ? 420 : 260}
        color={accent}
        className="opacity-20"
      />
      {!fullBleed && (
        <span className="absolute bottom-5 right-5 text-xs text-[#F1E7D5]/40 font-[El_Messiri]">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
    </div>
  );
}
