// src/components/scrollytelling/ScrollytellingSection.tsx
import { useRef, useState, type MutableRefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { StoryVisual } from "./StoryVisual";
import { StoryContent } from "./StoryContent";
import { StoryProgress } from "./StoryProgress";

gsap.registerPlugin(ScrollTrigger);

// The site header is sticky and 4rem (64px) tall. The hero must start right under it and be
// pinned from scroll position 0; otherwise the first 64px of scrolling drag the hero up
// before it pins, which shows up as a jump at the very top of the page.
const HEADER_OFFSET = 64;

export interface Story {
  id: number | string;
  title: string;
  description: string;
  accent: string;
  imageUrl?: string;
}

interface ScrollytellingSectionProps {
  stories: Story[];
}

// هيرو سكشن full-bleed: الصورة تاخد الشاشة كاملة وثابتة، وكل سكرول
// بيقلّب على الصورة يلي بعدها بتلاشي كامل الشاشة، على كل أحجام الشاشات.
export function ScrollytellingSection({ stories }: ScrollytellingSectionProps) {
  const desktopWrapperRef = useRef<HTMLDivElement>(null);
  const mobileWrapperRef = useRef<HTMLDivElement>(null);
  const desktopContentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileContentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const desktopVisualRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileVisualRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const reduceMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const activate = (
        index: number,
        visualRefs: MutableRefObject<(HTMLDivElement | null)[]>,
        contentRefs: MutableRefObject<(HTMLDivElement | null)[]>,
      ) => {
        if (activeIndexRef.current === index) return;
        activeIndexRef.current = index;
        setActiveIndex(index);

        stories.forEach((_, i) => {
          const isActive = i === index;
          const visual = visualRefs.current[i];
          const content = contentRefs.current[i];
          if (!visual || !content) return;

          if (reduceMotion) {
            gsap.set(visual, { opacity: isActive ? 1 : 0 });
            gsap.set(content, { opacity: isActive ? 1 : 0, y: 0 });
            return;
          }

          gsap.to(visual, {
            opacity: isActive ? 1 : 0,
            scale: isActive ? 1 : 1.04,
            duration: 1,
            ease: "power2.out",
            overwrite: "auto",
          });
          gsap.to(content, {
            opacity: isActive ? 1 : 0,
            y: isActive ? 0 : 20,
            duration: 0.7,
            ease: "power2.out",
            overwrite: "auto",
          });
        });
      };

      // الحالة الابتدائية: أول قصة فعالة وظاهرة كاملة، الباقي مخفي تمامًا
      const initializeLayers = (
        visualRefs: MutableRefObject<(HTMLDivElement | null)[]>,
        contentRefs: MutableRefObject<(HTMLDivElement | null)[]>,
      ) => {
        gsap.set(visualRefs.current[0], { opacity: 1, scale: 1 });
        gsap.set(visualRefs.current.slice(1), { opacity: 0, scale: 1.04 });
        gsap.set(contentRefs.current[0], { opacity: 1, y: 0 });
        gsap.set(contentRefs.current.slice(1), { opacity: 0, y: 20 });
      };

      activeIndexRef.current = 0;
      setActiveIndex(0);
      initializeLayers(desktopVisualRefs, desktopContentRefs);
      initializeLayers(mobileVisualRefs, mobileContentRefs);

      const mm = gsap.matchMedia();

      // الديسكتوب/التابلت الكبير فقط: pin كامل الشاشة بواسطة GSAP نفسها (مش CSS
      // sticky) — لأنو sticky بينكسر بصمت لو أي عنصر أب (حتى بعيد بالشجرة، متل
      // body أو #root) عندو overflow-hidden، وهاد شائع كتير بمشاريع Vite.
      // GSAP's pin بيتولى الموضوع صح بغض النظر عن أجداد العنصر.
      mm.add("(min-width: 1024px)", () => {
        const trigger = ScrollTrigger.create({
          trigger: desktopWrapperRef.current,
          start: `top top+=${HEADER_OFFSET}`,
          end: () => `+=${window.innerHeight * (stories.length - 1) * 0.6}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              stories.length - 1,
              Math.floor(self.progress * stories.length),
            );
            activate(idx, desktopVisualRefs, desktopContentRefs);
          },
        });

        return () => trigger.kill();
      });

      mm.add("(max-width: 1023px)", () => {
        const trigger = ScrollTrigger.create({
          trigger: mobileWrapperRef.current,
          start: `top top+=${HEADER_OFFSET}`,
          end: () => `+=${window.innerHeight * (stories.length - 1) * 0.6}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              stories.length - 1,
              Math.floor(self.progress * stories.length),
            );
            activate(idx, mobileVisualRefs, mobileContentRefs);
          },
        });

        return () => trigger.kill();
      });

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);

      return () => {
        window.removeEventListener("load", refresh);
        mm.revert();
      };
    },
    { scope: desktopWrapperRef, dependencies: [stories] },
  );

  return (
    <>
      {/* ---------- نسخة الديسكتوب: full-bleed + GSAP pin + crossfade ---------- */}
      <div
        ref={desktopWrapperRef}
        className="hidden lg:block relative h-[calc(100svh-4rem)] min-h-[420px] w-full overflow-hidden bg-[#1C2430]"
       
      >
        {/* طبقات الصور — full-bleed، كل واحدة فوق التانية بالضبط */}
        {stories.map((story, i) => (
          <div
            key={story.id}
            ref={(el) => (desktopVisualRefs.current[i] = el)}
            className="absolute inset-0"
          >
            <StoryVisual
              accent={story.accent}
              index={i}
              imageUrl={story.imageUrl}
              title={story.title}
              fullBleed
            />
          </div>
        ))}

        {/* تعتيم لضمان وضوح النص فوق أي صورة */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C2430]/90 via-[#1C2430]/15 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-l from-[#1C2430]/40 via-transparent to-transparent pointer-events-none" />

        {/* طبقات النص — نفس مكان التموضع بالضبط، كروسفيد بين كل قصة والتانية */}
        <div className="absolute inset-x-0 bottom-0 pb-20 lg:pb-28" dir="auto">
          <div className="container mx-auto px-6 lg:px-12 relative">
            {stories.map((story, i) => (
              <div
                key={story.id}
                ref={(el) => (desktopContentRefs.current[i] = el)}
                className="absolute inset-x-6 lg:inset-x-12 bottom-0 max-w-xl"
              >
                <StoryContent
                  title={story.title}
                  description={story.description}
                  index={i}
                />
              </div>
            ))}
          </div>
        </div>

        {/* مؤشر التقدم */}
        <div className="absolute start-6 lg:start-10 top-1/2 -translate-y-1/2 z-10">
          <StoryProgress count={stories.length} activeIndex={activeIndex} />
        </div>
      </div>

      {/* ---------- نسخة الموبايل: نفس التبديل التفاعلي مع التمرير ---------- */}
      <div
        ref={mobileWrapperRef}
        className="lg:hidden relative h-[calc(100svh-4rem)] min-h-[420px] w-full overflow-hidden bg-[#1C2430]"
       
      >
        {stories.map((story, i) => (
          <div
            key={story.id}
            ref={(el) => (mobileVisualRefs.current[i] = el)}
            className="absolute inset-0"
          >
            <div className="relative h-full w-full">
              <StoryVisual
                accent={story.accent}
                index={i}
                imageUrl={story.imageUrl}
                title={story.title}
                fullBleed
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C2430]/85 via-[#1C2430]/10 to-transparent pointer-events-none" />
            </div>
            <div
              ref={(el) => (mobileContentRefs.current[i] = el)}
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1C2430] via-[#1C2430]/90 to-transparent px-6 pb-16 pt-32"
            >
              <StoryContent
                title={story.title}
                description={story.description}
                index={i}
              />
            </div>
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C2430]/90 via-[#1C2430]/15 to-transparent pointer-events-none" />
        <div className="absolute start-6 top-1/2 z-10 -translate-y-1/2">
          <StoryProgress count={stories.length} activeIndex={activeIndex} />
        </div>
      </div>
    </>
  );
}
