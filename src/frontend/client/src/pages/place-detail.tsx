import { useLanguage } from "@/lib/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
import { ArrowRight, MapPin, Compass, RotateCw } from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { CityMap } from "@/components/CityMap";
import { resolveImage } from "@/data/localImages";
import { categoryLabel, pairName, placeDescription, placeName } from "@/lib/localize";
import { FavoriteButton } from "@/components/FavoriteButton";
import { AddToTripButton } from "@/components/AddToTripButton";
import { ReviewsSection } from "@/components/ReviewsSection";
import { useSeo } from "@/hooks/useSeo";
import { SITE_NAME, buildTitle } from "@/lib/seo";
import type { PlaceDto } from "@/types/dtos";

export default function PlaceDetail() {
  const { language, tr } = useLanguage();
  const params = useParams<{ id: string }>();
  const placeId = params.id;
  const { data: place, isLoading, isError, error, refetch } = useQuery<PlaceDto>({
    queryKey: ["place", placeId],
    enabled: Boolean(placeId),
    queryFn: async () => (await apiClient.get<PlaceDto>(`/places/${encodeURIComponent(placeId!)}`)).data,
  });

  useSeo({
    title: place
      ? buildTitle(placeName(place, language), pairName(place.cityName, place.cityNameArabic, language), SITE_NAME)
      : buildTitle(tr("المكان", "Place"), SITE_NAME),
    description: place?.description,
    path: `/places/${encodeURIComponent(placeId ?? "")}`,
    image: place?.imageUrl,
    type: "article",
    jsonLd: place
      ? {
          "@context": "https://schema.org",
          "@type": "TouristAttraction",
          name: place.name,
          alternateName: place.nameArabic,
          description: place.description,
          address: { "@type": "PostalAddress", addressLocality: place.cityName ?? undefined, addressCountry: "SY" },
          ...(Number.isFinite(place.latitude) && Number.isFinite(place.longitude)
            ? { geo: { "@type": "GeoCoordinates", latitude: place.latitude, longitude: place.longitude } }
            : {}),
        }
      : null,
  });

  if (isLoading) {
    return <main className="min-h-screen bg-[#F1E7D5] px-4 py-24"><div className="mx-auto max-w-5xl animate-pulse space-y-5"><div className="h-80 rounded-3xl bg-[#2B1D14]/10"/><div className="h-8 w-1/3 rounded bg-[#2B1D14]/10"/><div className="h-5 w-2/3 rounded bg-[#2B1D14]/10"/></div></main>;
  }

  if (isError) {
    return (
      <main className="min-h-screen bg-[#F1E7D5] px-4 py-24">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#A6432E]/20 bg-white/60 p-8 text-center">
          <h1 className="font-heading text-3xl text-[#2B1D14]">{tr("تعذر تحميل تفاصيل المكان", "Could not load place details")}</h1>
          <p className="mt-3 text-sm leading-7 text-[#2B1D14]/70">{(error as { detail?: string; message?: string })?.detail || (error as { message?: string })?.message || tr("حدث خطأ أثناء الاتصال بالخادم.", "A server connection error occurred.")}</p>
          <Button onClick={() => refetch()} className="mt-5 bg-[#A6432E] hover:bg-[#873523]"><RotateCw className="me-2 h-4 w-4"/>{tr("إعادة المحاولة", "Try again")}</Button>
        </div>
      </main>
    );
  }

  if (!place) {
    return <main className="min-h-screen bg-[#F1E7D5] px-4 py-24 text-center"><h1 className="font-heading text-3xl text-[#2B1D14]">{tr("المكان غير موجود", "Place not found")}</h1><Link href="/places" className="mt-5 inline-flex items-center gap-2 text-[#A6432E]">{tr("العودة إلى دليل الأماكن", "Back to the places guide")} <ArrowRight className="h-4 w-4 rtl:rotate-180"/></Link></main>;
  }

  const hasCoordinates = Number.isFinite(place.latitude) && Number.isFinite(place.longitude);
  const heroImage = resolveImage(place.imageUrl, {}, place.id);
  const title = placeName(place, language);
  const secondary = language === "ar" ? place.name : place.nameArabic;
  const cityLabel = pairName(place.cityName, place.cityNameArabic, language, tr("سوريا", "Syria"));
  const regionLabel = pairName(place.regionName, place.regionNameArabic, language);
  const notSpecified = tr("غير محدد", "Not specified");

  return (
    <main className="min-h-screen bg-[#F1E7D5] text-[#2B1D14]">
      <section className="relative isolate flex min-h-[48vh] items-end overflow-hidden bg-[#2B1D14]">
        {heroImage && <img src={heroImage} alt={title} className="absolute inset-0 -z-20 h-full w-full object-cover"/>}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1C1712] via-[#1C1712]/55 to-[#1C1712]/10"/>
        <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-28 sm:px-6 lg:px-8">
          <Link href="/places" className="mb-6 inline-flex items-center gap-2 text-sm text-[#F1E7D5]/80 hover:text-white"><ArrowRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180"/> {tr("العودة إلى الأماكن", "Back to places")}</Link>
          <span className="mb-3 block text-sm font-semibold text-[#D6AD5D]">{categoryLabel(place.category, language)}</span>
          <h1 className="font-heading text-4xl font-bold text-[#F1E7D5] md:text-6xl">{title}</h1>
          {secondary && secondary !== title && <p className="mt-3 text-lg text-[#F1E7D5]/70">{secondary}</p>}
          <p className="mt-5 flex items-center gap-2 text-sm text-[#F1E7D5]/75"><MapPin className="h-4 w-4"/>{cityLabel}{regionLabel ? `${language === "ar" ? "، " : ", "}${regionLabel}` : ""}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <FavoriteButton kind="places" id={place.id} variant="pill" className="!bg-white/90" />
            <AddToTripButton placeId={place.id} className="!bg-white/90" />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_0.6fr] lg:px-8">
        <section>
          <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A6432E]"><Compass className="h-4 w-4"/> {tr("عن الوجهة", "About the destination")}</div>
          <h2 className="font-heading text-3xl">{tr("اكتشف هذا المكان", "Discover this place")}</h2>
          <p className="mt-5 whitespace-pre-line text-base leading-9 text-[#2B1D14]/75">{placeDescription(place, language)}</p>
          {hasCoordinates && <section className="mt-10"><h2 className="mb-5 flex items-center gap-2 font-heading text-2xl"><MapPin className="h-5 w-5 text-[#A6432E]"/> {tr("الموقع على الخريطة", "Location on the map")}</h2><CityMap lat={place.latitude!} lng={place.longitude!} cityName={place.name} cityNameArabic={place.nameArabic} displayName={title}/></section>}
          <div className="mt-12"><ReviewsSection kind="places" targetId={place.id} /></div>
        </section>
        <aside className="h-fit rounded-3xl border border-[#2B1D14]/10 bg-white/55 p-6 shadow-sm">
          <h2 className="font-heading text-2xl">{tr("معلومات المكان", "Place information")}</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-4 border-b border-[#2B1D14]/10 pb-3"><dt className="text-[#2B1D14]/55">{tr("المحافظة", "Governorate")}</dt><dd className="text-end font-semibold">{regionLabel || notSpecified}</dd></div>
            <div className="flex items-start justify-between gap-4 border-b border-[#2B1D14]/10 pb-3"><dt className="text-[#2B1D14]/55">{tr("المدينة", "City")}</dt><dd className="text-end font-semibold">{pairName(place.cityName, place.cityNameArabic, language) || notSpecified}</dd></div>
            <div className="flex items-start justify-between gap-4 border-b border-[#2B1D14]/10 pb-3"><dt className="text-[#2B1D14]/55">{tr("التصنيف", "Category")}</dt><dd className="text-end font-semibold">{categoryLabel(place.category, language)}</dd></div>
            <div className="flex items-start justify-between gap-4"><dt className="text-[#2B1D14]/55">{tr("الإحداثيات", "Coordinates")}</dt><dd className="text-end font-semibold" dir="ltr">{hasCoordinates ? `${place.latitude!.toFixed(4)}, ${place.longitude!.toFixed(4)}` : tr("غير متوفرة", "Not available")}</dd></div>
          </dl>
          {place.cityId && <Link href={`/cities/${encodeURIComponent(place.cityId)}`} className="mt-6 inline-flex w-full items-center justify-center rounded-full border border-[#A6432E]/35 px-4 py-3 text-sm font-semibold text-[#A6432E] transition hover:bg-[#A6432E]/5">{tr("استكشف المدينة", "Explore the city")}</Link>}
        </aside>
      </div>
    </main>
  );
}
