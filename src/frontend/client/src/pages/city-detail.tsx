import { useLanguage } from "@/lib/LanguageContext";
import { cityName as localCityName, cityDescription, placeName as localPlaceName, placeDescription, pairName, categoryLabel } from "@/lib/localize";
// src/pages/CityDetail.tsx
import { apiClient } from "@/lib/apiClient";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  MapPin,
  Navigation,
  Hotel,
  CarFront,
} from "lucide-react";

import { CityImageCarousel } from "@/components/CityImageCarousel";
import { CityMap } from "@/components/CityMap";
import { FlipCard } from "@/components/FlipCard";
import { ServiceContactActions } from "@/components/ServiceContactActions";
import { MotifDivider, OrnamentalMotif } from "@/components/OrnamentalMotif";
import { resolveImage, resolveImages, placeImages } from "@/data/localImages";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ReviewsSection } from "@/components/ReviewsSection";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSeo } from "@/hooks/useSeo";
import { SITE_NAME, buildTitle } from "@/lib/seo";
import type { PlaceDto, HotelDto, CarRentalDto } from "@/types/dtos";

interface CityDetailData {
  id: string;
  name: string;
  nameArabic: string;
  description: string;
  imageUrl?: string | null;
  regionId: string;
  regionName?: string | null;
  regionNameArabic?: string | null;
  places?: PlaceDto[] | null;
}

const fallbackCityImages: Record<string, string[]> = {
  damascus: [
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1400&q=80",
  ],
  aleppo: [
    "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?auto=format&fit=crop&w=1400&q=80",
  ],
  hama: [
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1400&q=80",
  ],
  default: [
    "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1400&q=80",
  ],
};

type CityDoc = { heading: string; paragraphs: string[] };
const cityDocumentationEn: Record<string, CityDoc> = {
  damascus: {
    heading: "Damascus: capital of history and Syrian identity",
    paragraphs: [
      "Damascus is one of the oldest continuously inhabited cities in the world, combining deep history, a rich culture and a strategic position at the heart of Syria.",
      "The city is known for its ancient landmarks, from the Umayyad Mosque to the souks and the Ottoman-era houses, and it remains one of the great centers of civilization in the Middle East.",
      "Damascus keeps its identity alive through the harmony of inherited history and everyday life in its neighborhoods, alleys, squares and traditional cafés, an essential part of local culture.",
    ],
  },
  aleppo: {
    heading: "Aleppo: a city of castles and living markets",
    paragraphs: [
      "Aleppo is one of the great historic cities of the Middle East, known for its venerable citadel and the old souks that stretch through the heart of the city.",
      "The city blends traditional architecture with commerce, where history meets today's urban rhythm in its varied streets and districts.",
      "Aleppo shows remarkable cultural diversity through its old buildings, its daily life, and the commercial and artistic character that has distinguished it across the ages.",
    ],
  },
};

function genericCityDoc(lang: "ar" | "en", name: string): CityDoc {
  return lang === "ar"
    ? {
        heading: `${name}: مدينة سورية غنية بالتاريخ والهوية المحلية`,
        paragraphs: [
          "تمثل هذه المدينة جزءًا من النسيج الثقافي السوري، وتجمع بين الخصائص العمرانية والتاريخية المحلية التي تميّز كل منطقة من سوريا.",
          "تؤدي المدن السورية دورًا مهمًا في ربط الموروث الثقافي بالتجربة الحضرية الحديثة، ولكل منها قصتها وأماكنها الجديرة بالزيارة.",
          "تجسّد هذه المدينة روح المكان، وتُبرز التأثيرات الاجتماعية والاقتصادية والثقافية التي شكّلت هويتها عبر الزمن.",
        ],
      }
    : {
        heading: `${name}: a Syrian city rich in history and local identity`,
        paragraphs: [
          "This city is part of Syria's cultural fabric, combining the local architectural and historical character that sets each region of the country apart.",
          "Syrian cities play an important role in linking inherited culture with modern urban life, and each has its own story and places worth visiting.",
          "The city embodies the spirit of its place and reflects the social, economic and cultural influences that have shaped its identity over time.",
        ],
      };
}

const cityDocumentationAr: Record<string, CityDoc> = {
  damascus: {
    heading: "دمشق: عاصمة التاريخ والهوية السورية",
    paragraphs: [
      "دمشق واحدة من أقدم المدن المأهولة في العالم، وتجمع بين عمقها التاريخي وثراء ثقافتها وموقعها الاستراتيجي في قلب سوريا.",
      "تشتهر المدينة بمعالمها القديمة، من الجامع الأموي إلى الأسواق والمباني العثمانية والقرائية، وتُعد من أبرز مراكز الحضارة في الشرق الأوسط.",
      "تستمر دمشق في إبراز هويتها من خلال تناغم الموروث التاريخي مع الحياة اليومية في حيائها، وأزقتها، وساحاتها، والمقاهي الشعبية التي تشكل جزءًا أساسيًا من الثقافة المحلية.",
    ],
  },
  aleppo: {
    heading: "حلب: مدينة القلاع والأسواق المتصلة بالحياة اليومية",
    paragraphs: [
      "حلب من المدن التاريخية الكبرى في الشرق الأوسط، وتُعرف بقلعتها العريقة وأسواقها القديمة الممتدة في قلب المدينة.",
      "تمتاز المدينة بمزيج متين من العمارة التقليدية والتجارية، حيث يلتقي التاريخ مع الحركة الحضرية الحالية في شوارعها وأحياءها المتنوعة.",
      "تُظهر حلب تنوعًا ثقافيًا مميزًا عبر بناءاتها القديمة، وجوانب المعيشة اليومية، والطابع التجاري والفني الذي ميز المدينة عبر العصور.",
    ],
  },
};

const cityCoordinates: Record<string, { lat: number; lng: number }> = {
  damascus: { lat: 33.5138, lng: 36.2765 },
  aleppo: { lat: 36.2021, lng: 37.1343 },
  hama: { lat: 35.1318, lng: 36.7525 },
  latakia: { lat: 35.5317, lng: 35.7908 },
  tartus: { lat: 34.8895, lng: 35.886 },
  idlib: { lat: 35.9306, lng: 36.6339 },
  daraa: { lat: 32.6192, lng: 36.1021 },
  "as-suwayda": { lat: 32.708, lng: 36.5696 },
  quneitra: { lat: 33.1258, lng: 35.8238 },
  "rif-dimashq": { lat: 33.614, lng: 36.2636 },
  homs: { lat: 34.7266, lng: 36.7234 },
  "ar-raqqah": { lat: 35.9474, lng: 39.012 },
  "deir-ez-zor": { lat: 35.332, lng: 40.1407 },
  "al-hasakah": { lat: 36.5019, lng: 40.7484 },
};

export default function CityDetail() {
  const { language, tr } = useLanguage();
  const params = useParams<{ id: string }>();
  const cityId = params.id;

  const { data: city, isLoading, isError, error, refetch } = useQuery<CityDetailData>({
    queryKey: ["/api/cities", cityId],
    enabled: !!cityId,
    queryFn: async () => {
      const res = await apiClient.get<CityDetailData>(`/cities/${cityId}`);
      return res.data;
    },
  });

  const {
    data: hotels = [],
    isLoading: isHotelsLoading,
    isError: isHotelsError,
    refetch: refetchHotels,
  } = useQuery<HotelDto[]>({
    queryKey: ["city", cityId, "hotels"],
    enabled: !!cityId,
    queryFn: async () => {
      const res = await apiClient.get<HotelDto[]>(`/cities/${cityId}/hotels`);
      return res.data;
    },
  });

  const {
    data: carRentals = [],
    isLoading: isCarRentalsLoading,
    isError: isCarRentalsError,
    refetch: refetchCarRentals,
  } = useQuery<CarRentalDto[]>({
    queryKey: ["city", cityId, "car-rentals"],
    enabled: !!cityId,
    queryFn: async () => {
      const res = await apiClient.get<CarRentalDto[]>(`/cities/${cityId}/car-rentals`);
      return res.data;
    },
  });

  const [reviewHotel, setReviewHotel] = useState<HotelDto | null>(null);

  useSeo({
    title: city
      ? buildTitle(pairName(city.name, city.nameArabic, language), pairName(city.regionName, city.regionNameArabic, language), SITE_NAME)
      : buildTitle(tr("المدينة", "City"), SITE_NAME),
    description: city?.description,
    path: `/cities/${encodeURIComponent(cityId ?? "")}`,
    image: city?.imageUrl,
    type: "article",
    jsonLd: city
      ? { "@context": "https://schema.org", "@type": "City", name: city.name, alternateName: city.nameArabic, description: city.description }
      : null,
  });

  // Links such as /cities/damascus#hotel-xyz (search results, favourites) scroll to that hotel once the list has loaded.
  useEffect(() => {
    if (isHotelsLoading || hotels.length === 0 || !window.location.hash.startsWith("#hotel-")) return;
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [isHotelsLoading, hotels.length]);

  const documentation = useMemo<CityDoc>(() => {
    if (!city) return genericCityDoc(language, "");
    const docs = language === "ar" ? cityDocumentationAr : cityDocumentationEn;
    const doc = docs[city.id] ?? docs[city.id.replace(/-city$/, "")];
    if (doc) return doc;
    const generic = genericCityDoc(language, localCityName(city, language));
    // Prefer the city's own description as the opening paragraph when available.
    const desc = cityDescription(city, language);
    return desc ? { ...generic, paragraphs: [desc, ...generic.paragraphs.slice(1)] } : generic;
  }, [city, language]);

  const cityImages = useMemo(() => {
    if (!city) return fallbackCityImages.default;
    const localSet =
      fallbackCityImages[city.id] ??
      fallbackCityImages[city.regionId] ??
      fallbackCityImages.default;
    return resolveImages(city.imageUrl, { [city.id]: localSet }, city.id);
  }, [city]);

  const coordinates = useMemo(() => {
    if (!city) return { lat: 33.5138, lng: 36.2765 };
    return (
      cityCoordinates[city.id] ??
      (() => {
        // Prefer the real position of the city's own places over a regional fallback.
        const located = (city.places ?? []).filter((p) => Number.isFinite(p?.latitude) && Number.isFinite(p?.longitude));
        return located.length
          ? {
              lat: located.reduce((s, p) => s + p.latitude!, 0) / located.length,
              lng: located.reduce((s, p) => s + p.longitude!, 0) / located.length,
            }
          : undefined;
      })() ??
      cityCoordinates[city.regionId] ??
      cityCoordinates.damascus
    );
  }, [city]);

  const cityPlaces = useMemo(() => city?.places ?? [], [city]);

  const featuredCards = useMemo(() => {
    const places = cityPlaces.filter(Boolean);

    if (places.length === 0) {
      return [
        {
          id: "coming-soon",
          title: tr("أماكن جديدة قريبًا", "New places coming soon"),
          description: tr(
            "حالياً لا توجد أماكن مضافة لهذه المدينة، وستظهر أماكن جديدة قريبًا.",
            "There are no places added for this city yet. New places will appear soon.",
          ),
          imageUrl: undefined,
          tag: tr("قريبًا", "Soon"),
        },
      ];
    }

    return places.slice(0, 6).map((place) => ({
      id: place.id,
      title: localPlaceName(place, language),
      description: placeDescription(place, language),
      imageUrl: resolveImage(place.imageUrl, placeImages, place.id),
      tag: categoryLabel(place.category, language),
    }));
  }, [cityPlaces, language, tr]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F1E7D5] px-4 py-10">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-[70vh] w-full rounded-3xl bg-[#2B1D14]/10" />
          <div className="h-8 w-56 rounded bg-[#2B1D14]/10" />
          <div className="h-5 w-full rounded bg-[#2B1D14]/10" />
          <div className="h-5 w-5/6 rounded bg-[#2B1D14]/10" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-[#F1E7D5] px-4 py-20">
        <div className="mx-auto max-w-xl rounded-[1.5rem] border border-[#A6432E]/20 bg-white/50 p-8 text-center shadow-sm">
          <OrnamentalMotif size={56} color="#A6432E" className="mx-auto mb-4" />
          <h1 className="font-heading text-3xl text-[#2B1D14]">{tr("تعذر تحميل بيانات المدينة", "Could not load city data")}</h1>
          <p className="mt-3 text-sm leading-7 text-[#2B1D14]/70">
            {(error as { detail?: string; message?: string })?.detail || (error as { message?: string })?.message || tr("حدث خطأ أثناء الاتصال بالخادم. تحقق من اتصالك ثم حاول مجدداً.", "A server connection error occurred. Check your connection and try again.")}
          </p>
          <button onClick={() => refetch()} className="mt-6 rounded-full bg-[#A6432E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#873523]">
            {tr("إعادة المحاولة", "Try again")}
          </button>
          <Link href="/places" className="ms-3 mt-6 inline-flex text-sm text-[#A6432E]">{tr("استكشاف الأماكن", "Explore places")}</Link>
        </div>
      </div>
    );
  }

  if (!city) {
    return (
      <div className="min-h-screen bg-[#F1E7D5] px-4 py-20">
        <div className="mx-auto max-w-xl rounded-[1.5rem] border border-[#2B1D14]/10 bg-white/40 p-8 text-center shadow-sm">
          <OrnamentalMotif size={56} color="#A6432E" className="mx-auto mb-4" />
          <h1 className="font-heading text-3xl text-[#2B1D14]">
            {tr("المدينة غير موجودة", "City not found")}
          </h1>
          <p className="mt-3 text-sm text-[#2B1D14]/70">
            {tr("الرجاء العودة إلى الصفحة الرئيسية أو استكشاف المدن المتاحة.", "Please return to the home page or explore the available cities.")}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 text-[#A6432E]"
          >
            {tr("العودة للرئيسية", "Back to home")} <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1E7D5] text-[#2B1D14]">
      <CityImageCarousel
        images={cityImages}
        cityName={city.name}
        cityNameArabic={city.nameArabic}
        displayName={localCityName(city, language)}
      />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <section className="mb-16">
          <div className="mb-10 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C79A3E]">
            <Compass size={13} />
            {tr("عن المدينة", "About the city")}
          </div>

          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h2 className="font-heading text-3xl text-[#2B1D14] md:text-4xl">
                {documentation.heading}
              </h2>
              <div className="mt-6 space-y-5 text-base leading-8 text-[#2B1D14]/80 font-sans">
                {documentation.paragraphs.map((paragraph, index) => (
                  <p key={`${paragraph}-${index}`}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-[#2B1D14]/10 bg-white/40 p-6 shadow-[0_12px_40px_rgba(43,29,20,0.05)]">
              <div className="mb-4 flex items-center gap-2 text-[#C79A3E]">
                <Navigation size={18} />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                  {tr("بطاقة المدينة", "City profile")}
                </span>
              </div>

              <div className="space-y-4 text-sm text-[#2B1D14]/80">
                <div className="flex items-center justify-between gap-3 border-b border-[#2B1D14]/10 pb-3">
                  <span className="text-[#2B1D14]/60">{tr("الاسم", "Name")}</span>
                  <span className="font-heading text-lg text-[#2B1D14]">
                    {localCityName(city, language)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-[#2B1D14]/10 pb-3">
                  <span className="text-[#2B1D14]/60">{tr("المحافظة", "Governorate")}</span>
                  <span className="font-sans text-sm text-[#2B1D14]">
                    {pairName(city.regionName, city.regionNameArabic, language, city.regionId)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-[#2B1D14]/10 pb-3">
                  <span className="text-[#2B1D14]/60">{tr("نوع الموقع", "Type")}</span>
                  <span className="font-sans text-sm text-[#2B1D14]">
                    {tr("مدينة تاريخية", "Historic city")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <MotifDivider
          count={12}
          size={18}
          className="mb-16 text-[#2B1D14]/20"
          color="#2B1D14"
        />

        <section className="mb-16">
          <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C79A3E]">
            <MapPin size={13} />
            {tr("الموقع", "Location")}
          </div>
          <CityMap
            lat={coordinates.lat}
            lng={coordinates.lng}
            cityName={city.name}
            cityNameArabic={city.nameArabic}
            displayName={localCityName(city, language)}
          />
        </section>

        <section className="mb-16">
          <div className="mb-8 flex items-center justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C79A3E]">
                <Compass size={13} />
                {tr("أبرز المعالم", "Highlights")}
              </div>
              <h2 className="font-heading text-3xl text-[#2B1D14]">
                {cityPlaces.length > 0
                  ? tr("أبرز الأماكن والتجارب", "Top places and experiences")
                  : tr("أماكن قادمة", "Places coming soon")}
              </h2>
            </div>
          </div>

          {cityPlaces.length === 0 && (
            <div className="rounded-[1.5rem] border border-dashed border-[#2B1D14]/20 bg-white/35 p-8 text-center shadow-sm">
              <p className="font-heading text-2xl text-[#2B1D14]">
                {tr("ستضاف أماكن جديدة قريبًا", "New places will be added soon")}
              </p>
              <p className="mt-3 text-sm text-[#2B1D14]/70">
                {tr("لا توجد أماكن مخصصة لهذه المدينة الآن، وسنضيف محتوى جديد في أقرب تحديث.", "There are no places for this city yet. We will add new content in the next update.")}
              </p>
            </div>
          )}

          {cityPlaces.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featuredCards.map((card, index) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.35, delay: index * 0.06 }}
                >
                  <FlipCard
                    imageUrl={card.imageUrl}
                    title={card.title}
                    description={card.description}
                    tag={card.tag}
                    accent="#A6432E"
                  />
                  {card.id !== "coming-soon" && (
                    <Link
                      href={`/places/${encodeURIComponent(card.id)}`}
                      className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-[#A6432E]/35 px-4 py-2.5 text-sm font-semibold text-[#A6432E] transition hover:bg-[#A6432E]/5"
                    >
                      {tr("عرض تفاصيل المكان", "View place details")}
                    </Link>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-16 grid gap-8 lg:grid-cols-2">
          <div className="rounded-[1.75rem] border border-[#2B1D14]/10 bg-white/35 p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C79A3E]">
              <Hotel size={14} />
              {tr("الفنادق", "Hotels")}
            </div>
            {isHotelsLoading ? (
              <div className="text-sm text-[#2B1D14]/70">{tr("جاري تحميل الفنادق...", "Loading hotels...")}</div>
            ) : isHotelsError ? (
              <div className="rounded-2xl border border-[#A6432E]/20 p-5 text-sm text-[#A6432E]">
                <p>{tr("تعذر تحميل الفنادق. حاول مجدداً.", "Could not load hotels. Please try again.")}</p>
                <button onClick={() => refetchHotels()} className="mt-3 rounded-full border border-[#A6432E] px-4 py-2 font-semibold">{tr("إعادة المحاولة", "Try again")}</button>
              </div>
            ) : hotels.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#2B1D14]/20 p-5 text-sm text-[#2B1D14]/70">
                {tr("لا توجد فنادق مضافة لهذه المدينة بعد.", "No hotels have been added for this city yet.")}
              </div>
            ) : (
              <div className="space-y-4">
                {hotels.map((hotel) => (
                  <div
                    key={hotel.id}
                    id={`hotel-${hotel.id}`}
                    className="scroll-mt-28 rounded-2xl border border-[#2B1D14]/10 bg-[#F9F4ED] p-4"
                  >
                    {hotel.imageUrl && (
                      <img src={hotel.imageUrl} alt={pairName(hotel.name, hotel.nameArabic, language)} loading="lazy" className="mb-4 h-44 w-full rounded-xl object-cover" />
                    )}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-heading text-2xl text-[#2B1D14]">
                          {pairName(hotel.name, hotel.nameArabic, language)}
                        </h3>
                        <p className="mt-1 text-sm text-[#2B1D14]/70">
                          {language === "ar" ? hotel.name : hotel.nameArabic}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-full bg-[#C79A3E]/15 px-2 py-1 text-xs font-semibold text-[#A6432E]">
                          {hotel.starRating} ★
                        </span>
                        <FavoriteButton kind="hotels" id={hotel.id} className="border border-[#2B1D14]/10" />
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#2B1D14]/80">
                      {hotel.description}
                    </p>
                    <div className="mt-4 grid gap-2 text-sm text-[#2B1D14]/80 sm:grid-cols-2">
                      <span>{hotel.address}</span>
                      <span>{hotel.phoneNumber}</span>
                      <span>{hotel.pricePerNight.toLocaleString("en-US")} {tr("ل.س / ليلة", "SYP / night")}</span>
                    </div>
                    <ServiceContactActions
                      phoneNumber={hotel.phoneNumber}
                      latitude={hotel.geoLocation?.latitude}
                      longitude={hotel.geoLocation?.longitude}
                      address={hotel.address}
                    />
                    <button
                      type="button"
                      onClick={() => setReviewHotel(hotel)}
                      className="mt-4 rounded-full border border-[#A6432E]/40 px-4 py-2 text-sm font-semibold text-[#A6432E] transition-colors hover:bg-[#A6432E]/10"
                    >
                      {tr("التقييمات والمراجعات", "Ratings & reviews")}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[1.75rem] border border-[#2B1D14]/10 bg-white/35 p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C79A3E]">
              <CarFront size={14} />
              {tr("تأجير السيارات", "Car rentals")}
            </div>
            {isCarRentalsLoading ? (
              <div className="text-sm text-[#2B1D14]/70">{tr("جاري تحميل شركات التأجير...", "Loading car rental companies...")}</div>
            ) : isCarRentalsError ? (
              <div className="rounded-2xl border border-[#A6432E]/20 p-5 text-sm text-[#A6432E]">
                <p>{tr("تعذر تحميل شركات التأجير. حاول مجدداً.", "Could not load car rental companies. Please try again.")}</p>
                <button onClick={() => refetchCarRentals()} className="mt-3 rounded-full border border-[#A6432E] px-4 py-2 font-semibold">{tr("إعادة المحاولة", "Try again")}</button>
              </div>
            ) : carRentals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#2B1D14]/20 p-5 text-sm text-[#2B1D14]/70">
                {tr("لا توجد شركات تأجير سيارات لهذه المدينة بعد.", "No car rental companies have been added for this city yet.")}
              </div>
            ) : (
              <div className="space-y-4">
                {carRentals.map((car) => (
                  <div
                    key={car.id}
                    className="rounded-2xl border border-[#2B1D14]/10 bg-[#F9F4ED] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-heading text-2xl text-[#2B1D14]">
                          {pairName(car.companyName, car.companyNameArabic, language)}
                        </h3>
                        <p className="mt-1 text-sm text-[#2B1D14]/70">
                          {language === "ar" ? car.companyName : car.companyNameArabic}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#A6432E]/10 px-2 py-1 text-xs font-semibold text-[#A6432E]">
                        {car.hasDriverOption ? tr("سائق", "With driver") : tr("بدون سائق", "Self-drive")}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#2B1D14]/80">
                      {car.description}
                    </p>
                    <div className="mt-4 grid gap-2 text-sm text-[#2B1D14]/80 sm:grid-cols-2">
                      <span>{car.address}</span>
                      <span>{car.phoneNumber}</span>
                      <span>{car.dailyRateStartingFrom.toLocaleString("en-US")} {tr("ل.س / يوم", "SYP / day")}</span>
                    </div>
                    <ServiceContactActions
                      phoneNumber={car.phoneNumber}
                      latitude={car.geoLocation?.latitude}
                      longitude={car.geoLocation?.longitude}
                      address={car.address}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Dialog open={reviewHotel !== null} onOpenChange={(open) => { if (!open) setReviewHotel(null); }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto bg-[#F1E7D5] text-[#2B1D14]">
          <DialogHeader>
            <DialogTitle className="font-heading">{reviewHotel ? pairName(reviewHotel.name, reviewHotel.nameArabic, language) : ""}</DialogTitle>
            <DialogDescription>{tr("تقييمات الزوار وصورهم لهذا الفندق.", "Guest ratings and photos for this hotel.")}</DialogDescription>
          </DialogHeader>
          {reviewHotel && <ReviewsSection kind="hotels" targetId={reviewHotel.id} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
