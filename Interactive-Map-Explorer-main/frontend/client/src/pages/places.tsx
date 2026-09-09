import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { usePlaces } from "@/hooks/usePlaces";
import { apiClient } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CityDto } from "@/types/dtos";

const categories = ["historical", "archaeological", "nature", "cultural"];

export default function Places() {
  const [searchTerm, setSearchTerm] = useState("");
  const [cityId, setCityId] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "category">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [pageNumber, setPageNumber] = useState(1);

  const { data: cities = [] } = useQuery<CityDto[]>({
    queryKey: ["cities"],
    queryFn: async () => (await apiClient.get<CityDto[]>("/cities")).data,
  });

  const filters = useMemo(() => ({
    searchTerm,
    cityId,
    category,
    sortBy,
    sortOrder,
    pageNumber,
    pageSize: 12,
  }), [searchTerm, cityId, category, sortBy, sortOrder, pageNumber]);
  const { data, isLoading, isError } = usePlaces(filters);

  const updateFilter = (setter: (value: string) => void, value: string) => {
    setter(value);
    setPageNumber(1);
  };

  return (
    <main className="min-h-screen bg-[#F1E7D5] px-4 py-12" dir="rtl">
      <div className="container mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#A6432E]">SURA</p>
          <h1 className="font-heading text-4xl font-bold text-[#2B1D14]">الأماكن السياحية</h1>
          <p className="mt-3 text-[#2B1D14]/65">اكتشف المعالم والوجهات التي تستحق الزيارة في سوريا.</p>
        </div>

        <section className="mb-8 grid gap-3 border-y border-[#2B1D14]/15 py-5 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="relative">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-[#2B1D14]/50" />
            <Input value={searchTerm} onChange={(event) => updateFilter(setSearchTerm, event.target.value)} placeholder="ابحث عن مكان..." className="pr-9" />
          </div>
          <Select value={cityId || "all"} onValueChange={(value) => updateFilter(setCityId, value === "all" ? "" : value)}>
            <SelectTrigger><SelectValue placeholder="كل المدن" /></SelectTrigger>
            <SelectContent><SelectItem value="all">كل المدن</SelectItem>{cities.map((city) => <SelectItem key={city.id} value={city.id}>{city.name}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={category || "all"} onValueChange={(value) => updateFilter(setCategory, value === "all" ? "" : value)}>
            <SelectTrigger><SelectValue placeholder="كل التصنيفات" /></SelectTrigger>
            <SelectContent><SelectItem value="all">كل التصنيفات</SelectItem>{categories.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={`${sortBy}-${sortOrder}`} onValueChange={(value) => { const [nextSort, nextOrder] = value.split("-") as ["name" | "category", "asc" | "desc"]; setSortBy(nextSort); setSortOrder(nextOrder); setPageNumber(1); }}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="name-asc">الاسم: أ إلى ي</SelectItem>
              <SelectItem value="name-desc">الاسم: ي إلى أ</SelectItem>
              <SelectItem value="category-asc">التصنيف: تصاعدي</SelectItem>
              <SelectItem value="category-desc">التصنيف: تنازلي</SelectItem>
            </SelectContent>
          </Select>
        </section>

        {isLoading && <p className="py-12 text-center text-[#2B1D14]/60">جاري تحميل الأماكن...</p>}
        {isError && <p className="py-12 text-center text-[#A6432E]">تعذر تحميل الأماكن حالياً.</p>}
        {!isLoading && !isError && data?.items.length === 0 && <p className="py-12 text-center text-[#2B1D14]/60">لا توجد نتائج مطابقة.</p>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data?.items.map((place) => (
            <article key={place.id} className="overflow-hidden border border-[#2B1D14]/15 bg-white/60 shadow-sm">
              {place.imageUrl ? <img src={place.imageUrl} alt={place.name} className="h-44 w-full object-cover" /> : <div className="flex h-44 items-center justify-center bg-[#2B1D14] text-[#C79A3E]"><MapPin className="h-10 w-10" /></div>}
              <div className="p-5"><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#A6432E]">{place.category}</p><h2 className="font-heading text-xl font-bold text-[#2B1D14]">{place.name}</h2><p className="mt-2 line-clamp-3 text-sm leading-6 text-[#2B1D14]/70">{place.description}</p><p className="mt-4 text-sm text-[#2B1D14]/60">{place.cityName ?? place.cityId}</p></div>
            </article>
          ))}
        </div>

        {data && data.totalPages > 1 && <div className="mt-10 flex items-center justify-center gap-4"><Button variant="outline" size="icon" onClick={() => setPageNumber((page) => page - 1)} disabled={!data.hasPreviousPage} aria-label="الصفحة السابقة"><ChevronRight className="h-4 w-4" /></Button><span className="text-sm text-[#2B1D14]/70">صفحة {data.pageNumber} من {data.totalPages}</span><Button variant="outline" size="icon" onClick={() => setPageNumber((page) => page + 1)} disabled={!data.hasNextPage} aria-label="الصفحة التالية"><ChevronLeft className="h-4 w-4" /></Button></div>}
      </div>
    </main>
  );
}

