import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Search, LayoutGrid, Map as MapIcon, RotateCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { usePlaces } from "@/hooks/usePlaces";
import { apiClient } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlacesMap } from "@/components/PlacesMap";
import { FavoriteButton } from "@/components/FavoriteButton";
import { useSeo } from "@/hooks/useSeo";
import { SITE_NAME } from "@/lib/seo";
import { resolveImage } from "@/data/localImages";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CityDto, RegionDto } from "@/types/dtos";
import { useLanguage } from "@/lib/LanguageContext";
import { categoryLabel as catLabel, cityName as localCityName, pairName, placeDescription, placeName, regionName } from "@/lib/localize";

const categories = [
  { value: "historical", label: "تاريخي" },
  { value: "archaeological", label: "أثري" },
  { value: "nature", label: "طبيعة" },
  { value: "cultural", label: "ثقافي" },
  { value: "religious", label: "ديني" },
  { value: "museum", label: "متحف" },
];

export default function Places() {
  const { t, tr, direction, language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [cityId, setCityId] = useState("");
  const [regionId, setRegionId] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "category">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [pageNumber, setPageNumber] = useState(1);
  const [view, setView] = useState<"grid" | "map">("grid");

  const { data: cities = [] } = useQuery<CityDto[]>({
    queryKey: ["cities"],
    queryFn: async () => (await apiClient.get<CityDto[]>("/cities")).data,
  });

  const { data: regions = [] } = useQuery<RegionDto[]>({
    queryKey: ["regions"],
    queryFn: async () => (await apiClient.get<RegionDto[]>("/regions")).data,
  });

  const filters = useMemo(() => ({
    searchTerm,
    cityId,
    regionId,
    category,
    sortBy,
    sortOrder,
    pageNumber,
    pageSize: view === "map" ? 100 : 12,
  }), [searchTerm, cityId, regionId, category, sortBy, sortOrder, pageNumber, view]);
  const { data, isLoading, isError, error, refetch } = usePlaces(filters);

  const updateFilter = (setter: (value: string) => void, value: string) => {
    setter(value);
    setPageNumber(1);
  };

  const places = data?.items ?? [];

  useSeo({
    title: `${tr("الأماكن السياحية في سوريا", "Places to visit in Syria")} | ${SITE_NAME}`,
    description: tr(
      "تصفح المعالم والقلاع والأسواق والمواقع الطبيعية في سوريا مع الصور والخرائط وتقييمات الزوار.",
      "Browse landmarks, castles, souks and natural wonders across Syria with photos, maps and traveller reviews.",
    ),
    path: "/places",
  });

  return (
    <main dir={direction} className="min-h-screen bg-[#F1E7D5] px-4 py-12">
      <div className="container mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#A6432E]">SURA</p>
            <h1 className="font-heading text-4xl font-bold text-[#2B1D14]">{t("الأماكن السياحية")}</h1>
            <p className="mt-3 text-[#2B1D14]/65">{t("اكتشف المعالم والوجهات التي تستحق الزيارة في سوريا.")}</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-[#2B1D14]/15 bg-white/50 p-1">
            <Button type="button" size="sm" variant={view === "grid" ? "default" : "ghost"} onClick={() => { setPageNumber(1); setView("grid"); }} className={view === "grid" ? "bg-[#A6432E] hover:bg-[#873523]" : "text-[#2B1D14]"}>
              <LayoutGrid className="me-2 h-4 w-4"/> {tr("البطاقات", "Cards")}
            </Button>
            <Button type="button" size="sm" variant={view === "map" ? "default" : "ghost"} onClick={() => { setPageNumber(1); setView("map"); }} className={view === "map" ? "bg-[#A6432E] hover:bg-[#873523]" : "text-[#2B1D14]"}>
              <MapIcon className="me-2 h-4 w-4"/> {tr("الخريطة", "Map")}
            </Button>
          </div>
        </div>

        <section className="mb-8 grid gap-3 border-y border-[#2B1D14]/15 py-5 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="relative">
            <Search className="absolute end-3 top-2.5 h-4 w-4 text-[#2B1D14]/50" />
            <Input value={searchTerm} onChange={(event) => updateFilter(setSearchTerm, event.target.value)} placeholder={t("ابحث باسم المكان أو الوصف...")} className="pe-9" aria-label={tr("البحث عن مكان سياحي", "Search tourist places")} />
          </div>
          <Select value={regionId || "all"} onValueChange={(value) => { updateFilter(setRegionId, value === "all" ? "" : value); setCityId(""); }}>
            <SelectTrigger><SelectValue placeholder={t("كل المحافظات")} /></SelectTrigger>
            <SelectContent><SelectItem value="all">{t("كل المحافظات")}</SelectItem>{regions.map((region) => <SelectItem key={region.id} value={region.id}>{regionName(region, language)}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={cityId || "all"} onValueChange={(value) => updateFilter(setCityId, value === "all" ? "" : value)}>
            <SelectTrigger><SelectValue placeholder={t("كل المدن")} /></SelectTrigger>
            <SelectContent><SelectItem value="all">{t("كل المدن")}</SelectItem>{cities.filter((city) => !regionId || city.regionId === regionId).map((city) => <SelectItem key={city.id} value={city.id}>{localCityName(city, language)}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={category || "all"} onValueChange={(value) => updateFilter(setCategory, value === "all" ? "" : value)}>
            <SelectTrigger><SelectValue placeholder={t("كل التصنيفات")} /></SelectTrigger>
            <SelectContent><SelectItem value="all">{t("كل التصنيفات")}</SelectItem>{categories.map((item) => <SelectItem key={item.value} value={item.value}>{t(item.label)}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={`${sortBy}-${sortOrder}`} onValueChange={(value) => { const [nextSort, nextOrder] = value.split("-") as ["name" | "category", "asc" | "desc"]; setSortBy(nextSort); setSortOrder(nextOrder); setPageNumber(1); }}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="name-asc">{t("الاسم: أ إلى ي")}</SelectItem>
              <SelectItem value="name-desc">{t("الاسم: ي إلى أ")}</SelectItem>
              <SelectItem value="category-asc">{t("التصنيف: تصاعدي")}</SelectItem>
              <SelectItem value="category-desc">{t("التصنيف: تنازلي")}</SelectItem>
            </SelectContent>
          </Select>
        </section>

        {isLoading && <div className="py-16 text-center text-[#2B1D14]/60" role="status">{t("جاري تحميل الأماكن السياحية...")}</div>}
        {isError && (
          <div className="my-8 rounded-2xl border border-[#A6432E]/20 bg-white/50 p-8 text-center">
            <p className="font-semibold text-[#A6432E]">{t("تعذر تحميل الأماكن")}</p>
            <p className="mt-2 text-sm text-[#2B1D14]/65">{(error as { detail?: string; message?: string })?.detail || (error as { message?: string })?.message || tr("تحقق من اتصالك بالخادم وحاول مجدداً.", "Check your connection to the server and try again.")}</p>
            <Button onClick={() => refetch()} className="mt-4 bg-[#A6432E] hover:bg-[#873523]"><RotateCw className="me-2 h-4 w-4"/>{t("إعادة المحاولة")}</Button>
          </div>
        )}
        {!isLoading && !isError && places.length === 0 && <div className="py-16 text-center text-[#2B1D14]/60">{t("لا توجد نتائج مطابقة. جرّب تغيير كلمات البحث أو الفلاتر.")}</div>}

        {!isLoading && !isError && places.length > 0 && view === "map" && <PlacesMap places={places}/>}

        {!isLoading && !isError && places.length > 0 && view === "grid" && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((place) => {
              const categoryText = catLabel(place.category, language);
              const imageUrl = resolveImage(place.imageUrl, {}, place.id);
              return (
                <article key={place.id} className="group relative overflow-hidden rounded-2xl border border-[#2B1D14]/15 bg-white/65 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <FavoriteButton kind="places" id={place.id} className="absolute end-3 top-3 z-10" />
                  <Link href={`/places/${encodeURIComponent(place.id)}`} className="block">
                    {imageUrl ? <img src={imageUrl} alt={placeName(place, language)} loading="lazy" className="h-52 w-full object-cover transition duration-500 group-hover:scale-[1.02]" /> : <div className="flex h-52 items-center justify-center bg-[#2B1D14] text-[#C79A3E]"><MapPin className="h-10 w-10" /></div>}
                    <div className="p-5">
                      <p className="mb-2 text-xs font-semibold text-[#A6432E]">{categoryText}</p>
                      <h2 className="font-heading text-xl font-bold text-[#2B1D14] group-hover:text-[#A6432E]">{placeName(place, language)}</h2>
                      {place.nameArabic && place.name && place.nameArabic !== place.name && <p className="mt-1 text-xs text-[#2B1D14]/50">{language === "ar" ? place.name : place.nameArabic}</p>}
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#2B1D14]/70">{placeDescription(place, language)}</p>
                      <p className="mt-4 flex items-center gap-1 text-sm text-[#2B1D14]/60"><MapPin className="h-3.5 w-3.5"/>{pairName(place.cityName, place.cityNameArabic, language, tr("سوريا", "Syria"))}</p>
                      <span className="mt-4 inline-flex text-sm font-semibold text-[#A6432E]">{tr("اكتشف المكان", "Explore place")} <span className="ms-2 rtl:rotate-0 ltr:inline-block">{language === "ar" ? "←" : "→"}</span></span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        {view === "grid" && data && data.totalPages > 1 && <div className="mt-10 flex items-center justify-center gap-4"><Button variant="outline" size="icon" onClick={() => setPageNumber((page) => page - 1)} disabled={!data.hasPreviousPage} aria-label={tr("الصفحة السابقة", "Previous page")}><ChevronRight className="h-4 w-4 ltr:rotate-180" /></Button><span className="text-sm text-[#2B1D14]/70">{tr("صفحة", "Page")} {data.pageNumber} {tr("من", "of")} {data.totalPages}</span><Button variant="outline" size="icon" onClick={() => setPageNumber((page) => page + 1)} disabled={!data.hasNextPage} aria-label={tr("الصفحة التالية", "Next page")}><ChevronLeft className="h-4 w-4 ltr:rotate-180" /></Button></div>}
      </div>
    </main>
  );
}
