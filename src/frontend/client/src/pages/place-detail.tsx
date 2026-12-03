import { useLanguage } from "@/lib/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
import { ArrowRight, MapPin, Compass, RotateCw } from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { CityMap } from "@/components/CityMap";
import { resolveImage } from "@/data/localImages";
import type { PlaceDto } from "@/types/dtos";

const categoryLabels: Record<string, string> = {
  historical: "تاريخي",
  archaeological: "أثري",
  nature: "طبيعة",
  cultural: "ثقافي",
  general: "وجهة سياحية",
};

export default function PlaceDetail() {
  const { language } = useLanguage();
  const params = useParams<{ id: string }>();
  const placeId = params.id;
  const { data: place, isLoading, isError, error, refetch } = useQuery<PlaceDto>({
    queryKey: ["place", placeId],
    enabled: Boolean(placeId),
    queryFn: async () => (await apiClient.get<PlaceDto>(`/places/${encodeURIComponent(placeId!)}`)).data,
  });

  if (isLoading) {
    return <main className="min-h-screen bg-[#F1E7D5] px-4 py-24"><div className="mx-auto max-w-5xl animate-pulse space-y-5"><div className="h-80 rounded-3xl bg-[#2B1D14]/10"/><div className="h-8 w-1/3 rounded bg-[#2B1D14]/10"/><div className="h-5 w-2/3 rounded bg-[#2B1D14]/10"/></div></main>;
  }

  if (isError) {
    return (
      <main className="min-h-screen bg-[#F1E7D5] px-4 py-24">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#A6432E]/20 bg-white/60 p-8 text-center">
          <h1 className="font-heading text-3xl text-[#2B1D14]">تعذر تحميل تفاصيل المكان</h1>
          <p className="mt-3 text-sm leading-7 text-[#2B1D14]/70">{(error as { detail?: string; message?: string })?.detail || (error as { message?: string })?.message || "حدث خطأ أثناء الاتصال بالخادم."}</p>
          <Button onClick={() => refetch()} className="mt-5 bg-[#A6432E] hover:bg-[#873523]"><RotateCw className="ml-2 h-4 w-4"/>إعادة المحاولة</Button>
        </div>
      </main>
    );
  }

  if (!place) {
    return <main className="min-h-screen bg-[#F1E7D5] px-4 py-24 text-center"><h1 className="font-heading text-3xl text-[#2B1D14]">المكان غير موجود</h1><Link href="/places" className="mt-5 inline-flex items-center gap-2 text-[#A6432E]">العودة إلى دليل الأماكن <ArrowRight className="h-4 w-4"/></Link></main>;
  }

  const hasCoordinates = Number.isFinite(place.latitude) && Number.isFinite(place.longitude);
  const heroImage = resolveImage(place.imageUrl, {}, place.id);

  return (
    <main className="min-h-screen bg-[#F1E7D5] text-[#2B1D14]">
      <section className="relative isolate flex min-h-[48vh] items-end overflow-hidden bg-[#2B1D14]">
        {heroImage && <img src={heroImage} alt={(language === "en" ? place.name : place.nameArabic || place.name)} className="absolute inset-0 -z-20 h-full w-full object-cover"/>}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1C1712] via-[#1C1712]/55 to-[#1C1712]/10"/>
        <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-28 sm:px-6 lg:px-8">
          <Link href="/places" className="mb-6 inline-flex items-center gap-2 text-sm text-[#F1E7D5]/80 hover:text-white"><ArrowRight className="h-4 w-4"/> العودة إلى الأماكن</Link>
          <span className="mb-3 block text-sm font-semibold text-[#D6AD5D]">{categoryLabels[place.category?.toLowerCase()] || place.category}</span>
          <h1 className="font-heading text-4xl font-bold text-[#F1E7D5] md:text-6xl">{(language === "en" ? place.name : place.nameArabic || place.name)}</h1>
          {place.nameArabic && place.name && place.nameArabic !== place.name && <p className="mt-3 text-lg text-[#F1E7D5]/70">{place.name}</p>}
          <p className="mt-5 flex items-center gap-2 text-sm text-[#F1E7D5]/75"><MapPin className="h-4 w-4"/>{(language === "en" ? place.cityName || "Syria" : place.cityNameArabic || place.cityName || "سوريا")}{(language === "en" ? (place.regionName ? `, ${place.regionName}` : "") : (place.regionNameArabic ? `، ${place.regionNameArabic}` : ""))}</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_0.6fr] lg:px-8">
        <section>
          <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A6432E]"><Compass className="h-4 w-4"/> عن الوجهة</div>
          <h2 className="font-heading text-3xl">اكتشف هذا المكان</h2>
          <p className="mt-5 whitespace-pre-line text-base leading-9 text-[#2B1D14]/75">{place.description}</p>
          {hasCoordinates && <section className="mt-10"><h2 className="mb-5 flex items-center gap-2 font-heading text-2xl"><MapPin className="h-5 w-5 text-[#A6432E]"/> الموقع على الخريطة</h2><CityMap lat={place.latitude!} lng={place.longitude!} cityName={place.name} cityNameArabic={(language === "en" ? place.name : place.nameArabic || place.name)}/></section>}
        </section>
        <aside className="h-fit rounded-3xl border border-[#2B1D14]/10 bg-white/55 p-6 shadow-sm">
          <h2 className="font-heading text-2xl">معلومات المكان</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-4 border-b border-[#2B1D14]/10 pb-3"><dt className="text-[#2B1D14]/55">المحافظة</dt><dd className="text-left font-semibold">{(language === "en" ? place.regionName || "Not specified" : place.regionNameArabic || place.regionName || "غير محدد")}</dd></div>
            <div className="flex items-start justify-between gap-4 border-b border-[#2B1D14]/10 pb-3"><dt className="text-[#2B1D14]/55">المدينة</dt><dd className="text-left font-semibold">{(language === "en" ? place.cityName || "Not specified" : place.cityNameArabic || place.cityName || "غير محدد")}</dd></div>
            <div className="flex items-start justify-between gap-4 border-b border-[#2B1D14]/10 pb-3"><dt className="text-[#2B1D14]/55">التصنيف</dt><dd className="text-left font-semibold">{categoryLabels[place.category?.toLowerCase()] || place.category}</dd></div>
            <div className="flex items-start justify-between gap-4"><dt className="text-[#2B1D14]/55">الإحداثيات</dt><dd className="text-left font-semibold">{hasCoordinates ? `${place.latitude!.toFixed(4)}, ${place.longitude!.toFixed(4)}` : "غير متوفرة"}</dd></div>
          </dl>
          {place.cityId && <Link href={`/cities/${encodeURIComponent(place.cityId)}`} className="mt-6 inline-flex w-full items-center justify-center rounded-full border border-[#A6432E]/35 px-4 py-3 text-sm font-semibold text-[#A6432E] transition hover:bg-[#A6432E]/5">استكشف المدينة</Link>}
        </aside>
      </div>
    </main>
  );
}
