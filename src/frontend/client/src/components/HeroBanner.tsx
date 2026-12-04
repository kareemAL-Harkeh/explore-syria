import { useState } from "react";
import { OrnamentalMotif } from "@/components/OrnamentalMotif";
import { useLanguage } from "@/lib/LanguageContext";

export interface HeroBannerStory {
  id: string | number;
  title: string;
  description: string;
  accent: string;
  imageUrl?: string;
}

// Plain, static hero. No scroll listeners, no pinning, no GSAP: the page scrolls normally.
// Stories only change when the visitor clicks a dot.
export function HeroBanner({ stories }: { stories: HeroBannerStory[] }) {
  const { tr } = useLanguage();
  const [active, setActive] = useState(0);
  if (stories.length === 0) return null;
  const story = stories[Math.min(active, stories.length - 1)];

  return (
    <section className="relative w-full overflow-hidden bg-[#1C2430] text-[#F1E7D5]">
      <div className="relative h-[70vh] min-h-[420px] max-h-[720px] w-full">
        {story.imageUrl ? (
          <img
            key={story.imageUrl}
            src={story.imageUrl}
            alt={story.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(155deg, ${story.accent}55, #1C2430 70%)` }}
          >
            <div className="absolute inset-0 flex items-center justify-center opacity-20">
              <OrnamentalMotif size={320} color={story.accent} />
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C2430]/90 via-[#1C2430]/40 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 px-6 pb-14 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-6xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#C79A3E]">
              {tr("الفصل", "Chapter")} {String(active + 1).padStart(2, "0")}
            </p>
            <h1 className="max-w-3xl font-heading text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              {story.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-8 text-[#F1E7D5]/80">{story.description}</p>
          </div>
        </div>

        {stories.length > 1 && (
          <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-2">
            {stories.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${tr("عرض القصة", "Show story")} ${i + 1}`}
                aria-current={i === active}
                className={`h-2 rounded-full transition-all ${
                  i === active ? "w-8 bg-[#C79A3E]" : "w-2 bg-[#F1E7D5]/50 hover:bg-[#F1E7D5]"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
