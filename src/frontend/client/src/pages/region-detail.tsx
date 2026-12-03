import { useLanguage } from "@/lib/LanguageContext";
// src/pages/region-detail.tsx
import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  MapPin,
  Compass,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { OrnamentalMotif, MotifDivider } from "@/components/OrnamentalMotif";
import { FlipCard } from "@/components/FlipCard";
import { apiClient } from "@/lib/apiClient";
import {
  regionImages,
  placeImages,
  resolveImage,
  resolveImages,
} from "@/data/localImages";
import type { RegionDto, CityDto, PlaceDto } from "@/types/dtos";

export default function RegionDetail() {
  const { language } = useLanguage();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  // 1. Fetch Region Details
  const {
    data: region,
    isLoading: regionLoading,
    isError: regionError,
  } = useQuery<RegionDto | null>({
    queryKey: ["api", "regions", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await apiClient.get<RegionDto>(`/regions/${id}`);
      return res.data;
    },
  });

  // 2. Fetch Cities in Region
  const { data: cities = [], isLoading: citiesLoading } = useQuery<CityDto[]>({
    queryKey: ["api", "cities", "region", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await apiClient.get<CityDto[]>(`/cities/region/${id}`);
      return res.data;
    },
  });

  // 3. Fetch Places in Region
  const { data: places = [], isLoading: placesLoading } = useQuery<PlaceDto[]>({
    queryKey: ["api", "places", "region", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await apiClient.get<PlaceDto[]>(`/places/region/${id}`);
      return res.data;
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const heroImages = region
    ? resolveImages(region.imageUrl, regionImages, region.id)
    : [];
  const [heroImageIndex, setHeroImageIndex] = useState(0);

  useEffect(() => {
    setHeroImageIndex(0);
  }, [id]);

  useEffect(() => {
    if (heroImages.length < 2) return;

    const interval = window.setInterval(() => {
      setHeroImageIndex((current) => (current + 1) % heroImages.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [heroImages.length]);

  const heroImage = heroImages[heroImageIndex];

  const showPreviousHeroImage = () => {
    setHeroImageIndex(
      (current) => (current - 1 + heroImages.length) % heroImages.length
    );
  };

  const showNextHeroImage = () => {
    setHeroImageIndex((current) => (current + 1) % heroImages.length);
  };

  return (
    <div className="min-h-screen bg-[#F1E7D5]">
      {/* Hero Section */}
      <section className="relative py-14 lg:py-20 overflow-hidden bg-[#2B1D14]">
        {heroImage ? (
          <motion.img
            key={heroImage}
            src={heroImage}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ duration: 0.8 }}
          />
        ) : (
          <div className="absolute -top-1/3 left-1/2 -translate-x-1/2 opacity-[0.06] text-[#C79A3E] pointer-events-none">
            <OrnamentalMotif size={700} />
          </div>
        )}

        <div className="container mx-auto px-4 relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-[#F1E7D5]/80 hover:text-[#F1E7D5] transition-colors mb-8 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] font-sans"
          >
            <ArrowRight size={14} className="rotate-180" />
            العودة للرئيسية
          </Link>

          {regionLoading ? (
            <div className="space-y-4 max-w-xl">
              <Skeleton className="h-10 w-2/3 bg-white/10" />
              <Skeleton className="h-5 w-1/3 bg-white/10" />
              <Skeleton className="h-4 w-full bg-white/10" />
            </div>
          ) : regionError ? (
            <div className="flex items-center gap-3 text-rose-400 font-sans">
              <AlertCircle size={20} />
              <span>تعذر تحميل معلومات هذه المنطقة حالياً.</span>
            </div>
          ) : region ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="flex items-center gap-1.5 text-xs tracking-[0.25em] text-[#C79A3E] font-semibold uppercase font-sans mb-3 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                <Compass size={13} />
                استكشف
              </span>
              <h1 className="text-4xl lg:text-5xl font-bold text-[#F1E7D5] font-heading mb-2 drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)]">
                {(language === "en" ? region.name : region.nameArabic || region.name)}
              </h1>
              <p className="text-[#F1E7D5]/70 text-sm mb-6 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] font-sans">
                {region.name}
              </p>
              <p className="text-[#F1E7D5]/85 leading-relaxed max-w-2xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] font-sans">
                {region.description}
              </p>

              {region.highlights && region.highlights.length > 0 && (
                <div className="flex gap-2 flex-wrap mt-6">
                  {region.highlights.map((h, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-semibold text-[#C79A3E] bg-[#C79A3E]/10 border border-[#C79A3E]/25 px-3 py-1 rounded-full font-sans"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <p className="text-[#F1E7D5]/60 font-sans">المنطقة المطلوبة غير موجودة.</p>
          )}
        </div>

        {heroImages.length > 1 && (
          <div className="container mx-auto mt-8 px-4 relative z-10 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={showPreviousHeroImage}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F1E7D5]/30 bg-[#2B1D14]/30 text-[#F1E7D5]/80 transition hover:border-[#C79A3E]/70 hover:bg-[#2B1D14]/55 hover:text-[#F1E7D5] focus:outline-none"
              aria-label="الصورة السابقة"
            >
              <ChevronRight size={16} />
            </button>
            <div className="flex items-center gap-2">
              {heroImages.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setHeroImageIndex(index)}
                  className={`h-2 rounded-full transition-all focus:outline-none ${
                    index === heroImageIndex
                      ? "w-7 bg-[#C79A3E]"
                      : "w-2 bg-[#F1E7D5]/60 hover:bg-[#F1E7D5]"
                  }`}
                  aria-label={`عرض الصورة ${index + 1}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={showNextHeroImage}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F1E7D5]/30 bg-[#2B1D14]/30 text-[#F1E7D5]/80 transition hover:border-[#C79A3E]/70 hover:bg-[#2B1D14]/55 hover:text-[#F1E7D5] focus:outline-none"
              aria-label="الصورة التالية"
            >
              <ChevronLeft size={16} />
            </button>
          </div>
        )}
      </section>

      {region && (
        <>
          <section className="py-14 lg:py-20">
            <div className="container mx-auto px-4 space-y-12">
              {/* Cities Section */}
              <div>
                <div className="mb-8">
                  <span className="flex items-center gap-1.5 text-xs tracking-[0.25em] text-[#C79A3E] font-semibold uppercase font-sans mb-2">
                    <MapPin size={13} />
                    المدن في المحافظة
                  </span>
                  <h2 className="text-2xl lg:text-3xl font-bold text-[#2B1D14] font-heading">
                    المدن الرئيسية المرتبطة بهذه المحافظة
                  </h2>
                </div>

                {citiesLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="aspect-[3/4] rounded-2xl bg-[#2B1D14]/10" />
                    ))}
                  </div>
                ) : cities.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                    {cities.map((city, i) => (
                      <motion.div
                        key={city.id}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.4, delay: i * 0.06 }}
                        className="group rounded-2xl overflow-hidden border border-[#2B1D14]/10 bg-white/40 shadow-sm hover:shadow-md transition-shadow"
                      >
                        <Link href={`/cities/${city.id}`}>
                          <div className="cursor-pointer">
                            <img
                              src={
                                city.imageUrl ||
                                resolveImage(
                                  city.imageUrl,
                                  placeImages,
                                  city.id
                                )
                              }
                              alt={(language === "en" ? city.name : city.nameArabic || city.name)}
                              className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                            <div className="p-4">
                              <p className="text-xs font-semibold text-[#C79A3E] font-sans">
                                مدينة
                              </p>
                              <h3 className="mt-1 text-lg font-bold text-[#2B1D14] font-heading">
                                {(language === "en" ? city.name : city.nameArabic || city.name)}
                              </h3>
                              <p className="mt-2 text-sm text-[#2B1D14]/70 line-clamp-3 font-sans">
                                {city.description}
                              </p>
                              <div className="mt-3 text-xs text-[#2B1D14]/60 font-sans">
                                {city.places?.length ?? 0} مكان مرتبط
                              </div>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#2B1D14]/50 text-sm font-sans">
                    لا توجد مدن مضافة لهذه المنطقة بعد.
                  </p>
                )}
              </div>

              {/* Places Section */}
              <div>
                <div className="mb-8">
                  <span className="flex items-center gap-1.5 text-xs tracking-[0.25em] text-[#C79A3E] font-semibold uppercase font-sans mb-2">
                    <MapPin size={13} />
                    أماكن تستحق الزيارة
                  </span>
                  <h2 className="text-2xl lg:text-3xl font-bold text-[#2B1D14] font-heading">
                    اضغط على أي صورة لتتعرف عليها أكثر
                  </h2>
                </div>

                {placesLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="aspect-[3/4] rounded-2xl bg-[#2B1D14]/10" />
                    ))}
                  </div>
                ) : places.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                    {places.map((place, i) => (
                      <motion.div
                        key={place.id}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.4, delay: i * 0.06 }}
                      >
                        <FlipCard
                          imageUrl={resolveImage(
                            place.imageUrl,
                            placeImages,
                            place.id
                          )}
                          title={(language === "en" ? place.name : place.nameArabic || place.name)}
                          description={place.description}
                          tag={place.category}
                        />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#2B1D14]/50 text-sm font-sans">
                    لا توجد أماكن مضافة لهذه المنطقة بعد.
                  </p>
                )}
              </div>
            </div>
          </section>

          <MotifDivider count={16} size={16} className="text-[#2B1D14]/15" />

          {/* Navigation Footer */}
          <section className="py-14 text-center">
            <p className="text-[#2B1D14]/60 text-sm mb-4 font-sans">
              هل ترغب باستكشاف منطقة أخرى؟
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#A6432E] hover:opacity-70 transition-opacity font-sans"
            >
              العودة لخريطة سوريا
              <ArrowRight size={14} className="rotate-180" />
            </Link>
          </section>
        </>
      )}
    </div>
  );
}

