// src/pages/Home.tsx
import { useState, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  MapPin,
  Star,
  ArrowRight,
  Compass,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { SyriaMap } from "@/components/SyriaMap";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { OrnamentalMotif, MotifDivider } from "@/components/OrnamentalMotif";
import { EraTimeline } from "@/components/EraTimeline";
import { CraftShowcase } from "@/components/CraftShowcase";
import { TravelerVoices } from "@/components/TravelerVoices";
import { ScrollytellingSection } from "@/components/scrollytelling/ScrollytellingSection";
import { SeasonalRecommendations } from "@/components/SeasonalRecommendations";
import type { HeroStoryDto, SeasonalRecommendationDto } from "@/types/dtos";
import { apiClient } from "@/lib/apiClient";
import { resolveImages, regionImages } from "@/data/localImages";
import { Link, useLocation } from "wouter";
import type { RegionDto } from "@/types/dtos";
import { useLanguage } from "@/lib/LanguageContext";
import { regionDescription, regionName } from "@/lib/localize";

export default function Home() {
  const { t, tr, direction, language } = useLanguage();
  const [, setLocation] = useLocation();
  const [selectedRegion] = useState<string | null>(null);
  const [featuredIndex, setFeaturedIndex] = useState<number>(0);

  // Fetching regions from API with TanStack Query
  const { data: regions = [], isLoading: regionsLoading } = useQuery<
    RegionDto[]
  >({
    queryKey: ["/api/regions"],
  });

  const { data: heroStories = [] } = useQuery<HeroStoryDto[]>({
    queryKey: ["api", "content", "hero-stories"],
  });
  const { data: summerRecommendations = [] } = useQuery<
    SeasonalRecommendationDto[]
  >({
    queryKey: ["api", "content", "seasonal-recommendations", "summer"],
    queryFn: async () =>
      (await apiClient.get("/content/seasonal-recommendations?season=summer"))
        .data,
  });
  const { data: winterRecommendations = [] } = useQuery<
    SeasonalRecommendationDto[]
  >({
    queryKey: ["api", "content", "seasonal-recommendations", "winter"],
    queryFn: async () =>
      (await apiClient.get("/content/seasonal-recommendations?season=winter"))
        .data,
  });

  const handleRegionClick = useCallback(
    (regionId: string) => {
      setLocation(`/regions/${regionId}`);
    },
    [setLocation],
  );

  // Derived memoized states for computational performance
  const featuredRegions = useMemo(() => regions.slice(0, 4), [regions]);

  // Stable reference: a new array on every render would make the GSAP hero rebuild its pin
  // (and jump the scroll position) each time anything on this page re-rendered.
  const stories = useMemo(
    () =>
      heroStories.map((story) => ({
        ...story,
        title: t(story.title),
        description: t(story.description),
        imageUrl: story.imageUrl ?? undefined,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [heroStories, language],
  );

  const featuredRegion = useMemo(() => {
    if (!featuredRegions.length) return undefined;
    return featuredRegions[featuredIndex] || featuredRegions[0];
  }, [featuredRegions, featuredIndex]);

  const featuredImage = useMemo(() => {
    if (!featuredRegion) return undefined;

    // Fallback static assets array mapped conditionally to preserve visual identity
    const staticFallbackImages = [
      "/assets/111.webp",
      "/assets/22.webp",
      "/assets/33.webp",
    ];

    const resolved = resolveImages(
      featuredRegion.imageUrl,
      regionImages,
      featuredRegion.id,
    );
    return (
      staticFallbackImages[featuredIndex] ||
      (resolved && resolved.length > 0 ? resolved[0] : undefined)
    );
  }, [featuredRegion, featuredIndex]);

  const showPreviousFeatured = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (!featuredRegions.length) return;
      setFeaturedIndex(
        (current) =>
          (current - 1 + featuredRegions.length) % featuredRegions.length,
      );
    },
    [featuredRegions.length],
  );

  const showNextFeatured = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (!featuredRegions.length) return;
      setFeaturedIndex((current) => (current + 1) % featuredRegions.length);
    },
    [featuredRegions.length],
  );

  return (
    <div className="min-h-screen bg-[#F1E7D5]" dir={direction}>
      <main>
        {/* ---------- NEW: GSAP scrollytelling intro — sits above the original hero, nothing removed below ---------- */}
        {heroStories.length > 0 && (
          <ScrollytellingSection stories={stories} />
        )}

        {/* ---------- HERO — a courtyard, not a banner ---------- */}
        <section className="relative -mt-px overflow-hidden bg-[#2B1D14] py-16 lg:py-24">
          {/* Ambient rotating khatam star, oversized and faint — the signature motif */}
          <div className="absolute -top-1/4 left-1/2 -translate-x-1/2 opacity-[0.07] text-[#C79A3E] pointer-events-none">
            <OrnamentalMotif size={900} spin />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#2B1D14]/20 to-[#2B1D14]" />

          <div className="container mx-auto px-4 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-3xl mx-auto mb-12"
            >
              <Badge
                variant="secondary"
                className="mb-4 bg-[#C79A3E]/15 text-[#C79A3E] border border-[#C79A3E]/30"
                data-testid="badge-welcome"
              >
                <Star className="h-3 w-3 me-1" />
                {t("Welcome to Syria")}
              </Badge>
              <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-[#F1E7D5] mb-4 leading-tight font-heading">
                {t("Cradle of civilizations")}
                <span className="text-[#C79A3E] block sm:inline">
                  {" "}
                  {t("awaits you")}
                </span>
              </h2>
              <p className="text-[#F1E7D5]/70 text-base sm:text-lg leading-relaxed">
                {t("From the columns of Palmyra to the alleys of Old Damascus, journey through thousands of years of castles, covered markets, and UNESCO World Heritage sites.")}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#0F6E68]/10 via-transparent to-[#A6432E]/10 rounded-2xl blur-3xl -z-10" />
              <div className="bg-[#F1E7D5]/95 backdrop-blur-sm rounded-2xl border-2 border-[#C79A3E]/30 p-4 sm:p-8 shadow-2xl">
                {regionsLoading ? (
                  <div className="w-full max-w-4xl mx-auto aspect-[5/4]">
                    <Skeleton className="w-full h-full rounded-xl" />
                  </div>
                ) : (
                  <SyriaMap
                    regions={regions}
                    selectedRegion={selectedRegion}
                    onRegionClick={handleRegionClick}
                    onRegionHover={() => {}}
                  />
                )}
                <p
                  className="text-center text-sm text-[#2B1D14]/70 mt-4 font-sans"
                  data-testid="text-map-instruction"
                >
                  <MapPin className="inline h-4 w-4 me-1" />
                  {t("Click any region to discover its treasures")}
                </p>
              </div>
            </motion.div>
          </div>

          <MotifDivider
            count={16}
            size={18}
            className="mt-14 text-[#C79A3E]/40"
          />
        </section>

        {/* ---------- FEATURED DESTINATIONS — full-width image gallery ---------- */}
        <section className="bg-[#F1E7D5] py-16 lg:py-20">
          <div className="container mx-auto px-4">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <h3 className="text-2xl lg:text-3xl font-bold text-[#2B1D14] mt-1 mb-10 font-heading">
                  {t("Featured destinations")}
                </h3>
              </div>
            </div>
          </div>

          {regionsLoading ? (
            <Skeleton className="h-[100svh] min-h-[560px] w-full rounded-none" />
          ) : featuredRegion ? (
            <motion.div
              key={featuredRegion.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45 }}
              className="group relative isolate min-h-[100svh] w-full overflow-hidden bg-[#2B1D14]"
              data-testid={`featured-region-${featuredRegion.id}`}
            >
              {featuredImage ? (
                <img
                  src={featuredImage}
                  alt={regionName(featuredRegion, language)}
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#A6432E99,#2B1D14_72%)]">
                  <OrnamentalMotif
                    size={420}
                    color="#C79A3E"
                    className="opacity-20"
                  />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C2430] via-[#1C2430]/35 to-transparent pointer-events-none" />

              <Link
                href={`/regions/${featuredRegion.id}`}
                className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#C79A3E]"
                aria-label={`${tr("استكشف", "Explore")} ${regionName(featuredRegion, language)}`}
              >
                <span className="absolute bottom-8 end-6 max-w-2xl text-start text-[#F1E7D5] sm:bottom-12 sm:end-10 pointer-events-auto">
                  <span className="mb-3 block font-sans text-sm font-semibold text-[#C79A3E]">
                    {featuredIndex + 1} / {featuredRegions.length}
                  </span>
                  <span className="mb-3 block font-heading text-3xl font-bold leading-tight sm:text-5xl">
                    {regionName(featuredRegion, language)}
                  </span>
                  <span className="block max-w-xl text-sm leading-7 text-[#F1E7D5]/80 sm:text-base">
                    {regionDescription(featuredRegion, language)}
                  </span>
                </span>
              </Link>

              <div className="absolute inset-x-3 top-1/2 z-20 flex -translate-y-1/2 items-center justify-between sm:inset-x-6 pointer-events-none">
                <button
                  type="button"
                  onClick={showPreviousFeatured}
                  className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F1E7D5]/40 bg-[#1C2430]/45 text-[#F1E7D5] shadow-lg backdrop-blur-sm transition hover:border-[#C79A3E] hover:bg-[#C79A3E] hover:text-[#2B1D14] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3E]"
                  aria-label={tr("الوجهة السابقة", "Previous destination")}
                  data-testid="featured-previous"
                >
                  <ChevronRight className="h-5 w-5 ltr:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={showNextFeatured}
                  className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F1E7D5]/40 bg-[#1C2430]/45 text-[#F1E7D5] shadow-lg backdrop-blur-sm transition hover:border-[#C79A3E] hover:bg-[#C79A3E] hover:text-[#2B1D14] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A3E]"
                  aria-label={tr("الوجهة التالية", "Next destination")}
                  data-testid="featured-next"
                >
                  <ChevronLeft className="h-5 w-5 ltr:rotate-180" />
                </button>
              </div>

              <div className="absolute left-1/2 top-6 z-20 flex -translate-x-1/2 gap-2 sm:top-10 pointer-events-auto">
                {featuredRegions.map((region, index) => (
                  <button
                    key={region.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFeaturedIndex(index);
                    }}
                    className={`h-1.5 rounded-full transition-all ${index === featuredIndex ? "w-9 bg-[#C79A3E]" : "w-3 bg-[#F1E7D5]/55 hover:bg-[#F1E7D5]"}`}
                    aria-label={`${tr("عرض", "View")} ${regionName(region, language)}`}
                    aria-current={index === featuredIndex ? "true" : undefined}
                  />
                ))}
              </div>
            </motion.div>
          ) : null}
        </section>

        {/* ---------- NEW: summer recommendations ---------- */}
        <SeasonalRecommendations
          season="summer"
          title={t("Where to go in summer")}
          subtitle={t("Coastal and mountain escapes, from the beach to the cool mountain air.")}
          items={summerRecommendations}
        />

        {/* ---------- NEW: winter recommendations ---------- */}
        <SeasonalRecommendations
          season="winter"
          title={t("Where to go in winter")}
          subtitle={t("Snowy landscapes and cozy traditions for those who love Syria in the colder season.")}
          items={winterRecommendations}
        />

        {/* ---------- NEW: historical timeline ---------- */}
        <EraTimeline />

        {/* ---------- NEW: crafts ---------- */}
        <CraftShowcase />

        {/* ---------- NEW: traveler voices ---------- */}
        <TravelerVoices />

        {/* ---------- CTA — lantern glow ---------- */}
        <section className="py-16 lg:py-20 bg-[#F1E7D5]">
          <div className="container mx-auto px-4">
            <div className="relative rounded-2xl p-10 lg:p-14 text-center overflow-hidden bg-[#1C2430]">
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.08] text-[#C79A3E]">
                <OrnamentalMotif size={500} />
              </div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(199,154,62,0.25),transparent_60%)]" />
              <div className="relative">
                <Compass className="h-8 w-8 text-[#C79A3E] mx-auto mb-4" />
                <h3 className="text-2xl lg:text-3xl font-bold text-[#F1E7D5] mb-4 font-heading">
                  {t("Ready to discover Syria?")}
                </h3>
                <p className="text-[#F1E7D5]/70 mb-8 max-w-xl mx-auto">
                  {t("Start your journey through centuries of history, breathtaking landscapes, and warm Levantine hospitality.")}
                </p>
                <Button
                  asChild
                  size="lg"
                  className="font-semibold bg-[#C79A3E] text-[#2B1D14] hover:bg-[#C79A3E]/90"
                  data-testid="button-start-journey"
                >
                  <Link href="/places">
                    {t("Start exploring")}
                    <ArrowRight className="h-4 w-4 ms-2 rtl:rotate-180" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
