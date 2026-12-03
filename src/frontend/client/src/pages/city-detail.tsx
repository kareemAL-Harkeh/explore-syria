import { useLanguage } from "@/lib/LanguageContext";
// src/pages/CityDetail.tsx
import { apiClient } from "@/lib/apiClient";
import { useEffect, useMemo } from "react";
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

const cityDocumentation: Record<
  string,
  { heading: string; paragraphs: string[] }
> = {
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
  default: {
    heading: "مدينة سورية غنية بالتاريخ والهوية المحلية",
    paragraphs: [
      "هذه المدينة تمثل جزءًا من النسيج الثقافي السوري، وتجمع بين الخصائص العمرانية والتاريخية المحلية التي تميّز كل منطقة من سوريا.",
      "تُعد المدن السورية ذات قيمة فكرية وجغرافية عالية، إذ تؤدي دورًا مهمًا في ربط الموروث الثقافي بالتجربة الحضرية الحديثة.",
      "تجسّد هذه المدينة روح المكان، وتُبرز التأثيرات الاجتماعية والاقتصادية والثقافية التي شكلت هويتها عبر الزمن.",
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
  const { language } = useLanguage();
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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [cityId]);

  const documentation = useMemo(() => {
    if (!city) return cityDocumentation.default;
    return cityDocumentation[city.id] ?? cityDocumentation.default;
  }, [city]);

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
          title: "أماكن جديدة قريبًا",
          description:
            "حالياً لا توجد أماكن مضافة لهذه المدينة، وستظهر أماكن جديدة قريبًا في الجولة القادمة.",
          imageUrl: undefined,
          tag: "قريبًا",
        },
      ];
    }

    return places.slice(0, 6).map((place) => ({
      id: place.id,
      title: (language === "en" ? place.name : place.nameArabic || place.name),
      description: place.description,
      imageUrl: resolveImage(place.imageUrl, placeImages, place.id),
      tag: place.category,
    }));
  }, [cityPlaces]);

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
          <h1 className="font-heading text-3xl text-[#2B1D14]">تعذر تحميل بيانات المدينة</h1>
          <p className="mt-3 text-sm leading-7 text-[#2B1D14]/70">
            {(error as { detail?: string; message?: string })?.detail || (error as { message?: string })?.message || "حدث خطأ أثناء الاتصال بالخادم. تحقق من اتصالك ثم حاول مجدداً."}
          </p>
          <button onClick={() => refetch()} className="mt-6 rounded-full bg-[#A6432E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#873523]">
            إعادة المحاولة
          </button>
          <Link href="/places" className="mr-3 mt-6 inline-flex text-sm text-[#A6432E]">استكشاف الأماكن</Link>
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
            المدينة غير موجودة
          </h1>
          <p className="mt-3 text-sm text-[#2B1D14]/70">
            الرجاء العودة إلى صفحة المحافظة أو استكشاف المدن المتاحة.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 text-[#A6432E]"
          >
            العودة للرئيسية <ArrowRight size={16} className="rotate-180" />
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
      />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <section className="mb-16">
          <div className="mb-10 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C79A3E]">
            <Compass size={13} />
            documentation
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
                  City Profile
                </span>
              </div>

              <div className="space-y-4 text-sm text-[#2B1D14]/80">
                <div className="flex items-center justify-between gap-3 border-b border-[#2B1D14]/10 pb-3">
                  <span className="text-[#2B1D14]/60">الاسم</span>
                  <span className="font-heading text-lg text-[#2B1D14]">
                    {city.nameArabic}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-[#2B1D14]/10 pb-3">
                  <span className="text-[#2B1D14]/60">المحافظة</span>
                  <span className="font-sans text-sm text-[#2B1D14]">
                    {(language === "en" ? city.regionName || city.regionId : city.regionNameArabic || city.regionId)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-[#2B1D14]/10 pb-3">
                  <span className="text-[#2B1D14]/60">نوع الموقع</span>
                  <span className="font-sans text-sm text-[#2B1D14]">
                    مدينة تاريخية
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
            location
          </div>
          <CityMap
            lat={coordinates.lat}
            lng={coordinates.lng}
            cityName={city.name}
            cityNameArabic={city.nameArabic}
          />
        </section>

        <section className="mb-16">
          <div className="mb-8 flex items-center justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C79A3E]">
                <Compass size={13} />
                highlights
              </div>
              <h2 className="font-heading text-3xl text-[#2B1D14]">
                {cityPlaces.length > 0
                  ? "أبرز الأماكن والتجارب"
                  : "أماكن قادمة"}
              </h2>
            </div>
          </div>

          {cityPlaces.length === 0 && (
            <div className="rounded-[1.5rem] border border-dashed border-[#2B1D14]/20 bg-white/35 p-8 text-center shadow-sm">
              <p className="font-heading text-2xl text-[#2B1D14]">
                ستضاف أماكن جديدة قريبًا
              </p>
              <p className="mt-3 text-sm text-[#2B1D14]/70">
                لا توجد أماكن مخصصة لهذه المدينة الآن، وسنضيف محتوى جديد في أقرب
                تحديث.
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
                      عرض تفاصيل المكان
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
              hotels
            </div>
            {isHotelsLoading ? (
              <div className="text-sm text-[#2B1D14]/70">جاري تحميل الفنادق...</div>
            ) : isHotelsError ? (
              <div className="rounded-2xl border border-[#A6432E]/20 p-5 text-sm text-[#A6432E]">
                <p>تعذر تحميل الفنادق. لم نعتبر الخطأ قائمة فارغة.</p>
                <button onClick={() => refetchHotels()} className="mt-3 rounded-full border border-[#A6432E] px-4 py-2 font-semibold">إعادة المحاولة</button>
              </div>
            ) : hotels.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#2B1D14]/20 p-5 text-sm text-[#2B1D14]/70">
                لا توجد فنادق مضافة لهذه المدينة بعد.
              </div>
            ) : (
              <div className="space-y-4">
                {hotels.map((hotel) => (
                  <div
                    key={hotel.id}
                    className="rounded-2xl border border-[#2B1D14]/10 bg-[#F9F4ED] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-heading text-2xl text-[#2B1D14]">
                          {(language === "en" ? hotel.name : hotel.nameArabic || hotel.name)}
                        </h3>
                        <p className="mt-1 text-sm text-[#2B1D14]/70">
                          {hotel.name}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#C79A3E]/15 px-2 py-1 text-xs font-semibold text-[#A6432E]">
                        {hotel.starRating} ★
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#2B1D14]/80">
                      {hotel.description}
                    </p>
                    <div className="mt-4 grid gap-2 text-sm text-[#2B1D14]/80 sm:grid-cols-2">
                      <span>{hotel.address}</span>
                      <span>{hotel.phoneNumber}</span>
                      <span>{hotel.pricePerNight.toLocaleString("en-US")} ل.س / ليلة</span>
                    </div>
                    <ServiceContactActions
                      phoneNumber={hotel.phoneNumber}
                      latitude={hotel.geoLocation?.latitude}
                      longitude={hotel.geoLocation?.longitude}
                      address={hotel.address}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[1.75rem] border border-[#2B1D14]/10 bg-white/35 p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C79A3E]">
              <CarFront size={14} />
              car rentals
            </div>
            {isCarRentalsLoading ? (
              <div className="text-sm text-[#2B1D14]/70">جاري تحميل شركات التأجير...</div>
            ) : isCarRentalsError ? (
              <div className="rounded-2xl border border-[#A6432E]/20 p-5 text-sm text-[#A6432E]">
                <p>تعذر تحميل شركات التأجير. لم نعتبر الخطأ قائمة فارغة.</p>
                <button onClick={() => refetchCarRentals()} className="mt-3 rounded-full border border-[#A6432E] px-4 py-2 font-semibold">إعادة المحاولة</button>
              </div>
            ) : carRentals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#2B1D14]/20 p-5 text-sm text-[#2B1D14]/70">
                لا توجد شركات تأجير سيارات لهذه المدينة بعد.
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
                          {car.companyNameArabic || car.companyName}
                        </h3>
                        <p className="mt-1 text-sm text-[#2B1D14]/70">
                          {car.companyName}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#A6432E]/10 px-2 py-1 text-xs font-semibold text-[#A6432E]">
                        {car.hasDriverOption ? "سائق" : "بدون سائق"}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#2B1D14]/80">
                      {car.description}
                    </p>
                    <div className="mt-4 grid gap-2 text-sm text-[#2B1D14]/80 sm:grid-cols-2">
                      <span>{car.address}</span>
                      <span>{car.phoneNumber}</span>
                      <span>{car.dailyRateStartingFrom.toLocaleString("en-US")} ل.س / يوم</span>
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
    </div>
  );
}
