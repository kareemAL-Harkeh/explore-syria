import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CityImageCarouselProps {
  images: string[];
  cityName: string;
  cityNameArabic: string;
}

export function CityImageCarousel({
  images,
  cityName,
  cityNameArabic,
}: CityImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setIsReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);

    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  const safeImages = useMemo(() => {
    if (!images || images.length === 0) {
      return [
        "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1400&q=80",
      ];
    }
    return images;
  }, [images]);

  useEffect(() => {
    if (safeImages.length < 2 || isReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % safeImages.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [safeImages.length, isReducedMotion]);

  const showPrevious = () => {
    setActiveIndex(
      (current) => (current - 1 + safeImages.length) % safeImages.length,
    );
  };

  const showNext = () => {
    setActiveIndex((current) => (current + 1) % safeImages.length);
  };

  const activeImage = safeImages[activeIndex];

  return (
    <div className="relative isolate h-[70vh] min-h-[360px] w-full overflow-hidden bg-[#2B1D14] md:h-[75vh]">
      <AnimatePresence mode="wait">
        <motion.img
          key={activeImage}
          src={activeImage}
          alt={`${cityNameArabic} ${cityName}`}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
        />
      </AnimatePresence>

      <div className="absolute inset-0 bg-gradient-to-t from-[#1C2430]/90 via-[#2B1D14]/30 to-[#2B1D14]/10" />

      <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-8 lg:p-12">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-2xl"
          >
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C79A3E]/35 bg-[#2B1D14]/45 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C79A3E] backdrop-blur-sm">
              City Guide
            </span>
            <h1 className="font-[Reem_Kufi] text-3xl text-[#F1E7D5] md:text-5xl">
              {cityNameArabic}
            </h1>
            <p className="mt-2 text-sm text-[#F1E7D5]/75 md:text-base">
              {cityName}
            </p>
          </motion.div>
        </div>
      </div>

      {safeImages.length > 1 && (
        <div className="absolute inset-x-0 bottom-6 z-20 flex items-center justify-center gap-4 px-4">
          <button
            type="button"
            onClick={showPrevious}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F1E7D5]/35 bg-[#2B1D14]/35 text-[#F1E7D5] transition hover:border-[#C79A3E]/70 hover:text-[#C79A3E]"
            aria-label="الصورة السابقة"
          >
            <ChevronRight size={16} />
          </button>

          <div className="flex items-center gap-2">
            {safeImages.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`عرض الصورة ${index + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  index === activeIndex
                    ? "w-8 bg-[#C79A3E]"
                    : "w-2.5 bg-[#F1E7D5]/60 hover:bg-[#F1E7D5]"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={showNext}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F1E7D5]/35 bg-[#2B1D14]/35 text-[#F1E7D5] transition hover:border-[#C79A3E]/70 hover:text-[#C79A3E]"
            aria-label="الصورة التالية"
          >
            <ChevronLeft size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
