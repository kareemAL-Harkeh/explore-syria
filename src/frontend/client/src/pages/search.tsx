import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { BedDouble, ChevronLeft, ChevronRight, FileText, Landmark, Map as MapIcon, MapPin, Search as SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/apiClient";
import { useLanguage } from "@/lib/LanguageContext";
import { useSeo } from "@/hooks/useSeo";
import type { SearchItemDto, SearchResponse, SearchType } from "@/types/dtos";

const PAGE_SIZE = 12;
const TYPES: SearchType[] = ["all", "places", "cities", "regions", "hotels", "posts"];

const isSearchType = (value: string | null): value is SearchType => TYPES.includes(value as SearchType);

export default function Search() {
  const { direction, language, tr } = useLanguage();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const query = (params.get("q") ?? "").trim();
  const typeParam = params.get("type");
  const type: SearchType = isSearchType(typeParam) ? typeParam : "all";
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);

  const [draft, setDraft] = useState(query);
  useEffect(() => setDraft(query), [query]);

  useSeo({
    title: query ? `${tr("بحث", "Search")}: ${query} | Discover Syria` : `${tr("بحث", "Search")} | Discover Syria`,
    description: tr("ابحث في الأماكن والمدن والفنادق والقصص في سوريا.", "Search places, cities, hotels and stories across Syria."),
    path: "/search",
    noindex: true,
  });

  const { data, isFetching, isError, refetch } = useQuery<SearchResponse>({
    queryKey: ["search", query, type, page],
    queryFn: async () => (await apiClient.get<SearchResponse>("/search", { params: { q: query, type, page, pageSize: PAGE_SIZE } })).data,
    enabled: query.length >= 2,
    placeholderData: (previous) => previous,
  });

  const go = (next: { q?: string; type?: SearchType; page?: number }) => {
    const target = new URLSearchParams();
    target.set("q", next.q ?? query);
    const nextType = next.type ?? type;
    if (nextType !== "all") target.set("type", nextType);
    if ((next.page ?? 1) > 1) target.set("page", String(next.page));
    setLocation(`/search?${target.toString()}`);
  };

  const labels: Record<SearchType, string> = {
    all: tr("الكل", "All"),
    places: tr("أماكن", "Places"),
    cities: tr("مدن", "Cities"),
    regions: tr("محافظات", "Governorates"),
    hotels: tr("فنادق", "Hotels"),
    posts: tr("قصص", "Stories"),
  };

  const countFor = (key: SearchType) => (data ? (key === "all" ? data.counts.total : data.counts[key]) : null);

  return (
    <main dir={direction} className="min-h-screen bg-[#F1E7D5] px-4 py-12">
      <div className="container mx-auto max-w-5xl">
        <h1 className="font-heading text-4xl font-bold text-[#2B1D14]">{tr("البحث", "Search")}</h1>

        <form className="mt-6 flex gap-2" role="search" onSubmit={(event) => { event.preventDefault(); if (draft.trim()) go({ q: draft.trim(), page: 1 }); }}>
          <div className="relative flex-1">
            <SearchIcon className="absolute end-3 top-3 h-4 w-4 text-[#2B1D14]/50" />
            <Input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={100} placeholder={tr("ابحث عن مكان أو مدينة أو فندق أو قصة...", "Search for a place, city, hotel or story...")} className="h-11 pe-9" autoFocus aria-label={tr("كلمة البحث", "Search term")} />
          </div>
          <Button type="submit" className="h-11 bg-[#A6432E] hover:bg-[#873523]">{tr("بحث", "Search")}</Button>
        </form>

        {query.length < 2 ? (
          <p className="mt-12 text-center text-[#2B1D14]/60">{tr("اكتب حرفين على الأقل لبدء البحث.", "Type at least two characters to start searching.")}</p>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label={tr("نوع النتائج", "Result type")}>
              {TYPES.map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={type === key}
                  onClick={() => go({ type: key, page: 1 })}
                  className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${type === key ? "border-[#A6432E] bg-[#A6432E] text-white" : "border-[#2B1D14]/20 bg-white/60 text-[#2B1D14] hover:bg-white"}`}
                >
                  {labels[key]}{countFor(key) !== null && <span className="ms-1.5 opacity-75">({countFor(key)})</span>}
                </button>
              ))}
            </div>

            {isError && (
              <div className="mt-8 rounded-2xl border border-[#A6432E]/20 bg-white/50 p-6 text-center">
                <p className="font-semibold text-[#A6432E]">{tr("تعذر تنفيذ البحث", "The search failed")}</p>
                <Button onClick={() => refetch()} className="mt-3 bg-[#A6432E] hover:bg-[#873523]">{tr("إعادة المحاولة", "Try again")}</Button>
              </div>
            )}

            {data && !isFetching && data.items.length === 0 && (
              <p className="mt-12 text-center text-[#2B1D14]/60">{tr(`لا توجد نتائج لـ «${query}». جرّب كلمات أخرى.`, `No results for “${query}”. Try different words.`)}</p>
            )}

            <ul className={`mt-6 space-y-3 transition-opacity ${isFetching ? "opacity-60" : ""}`} aria-busy={isFetching}>
              {data?.items.map((item) => <ResultRow key={`${item.type}-${item.id}`} item={item} language={language} />)}
            </ul>

            {data && data.totalPages > 1 && (
              <nav className="mt-8 flex items-center justify-center gap-4" aria-label={tr("ترقيم الصفحات", "Pagination")}>
                <Button variant="outline" size="icon" disabled={data.pageNumber <= 1} onClick={() => go({ page: data.pageNumber - 1 })} aria-label={tr("الصفحة السابقة", "Previous page")}><ChevronRight className="h-4 w-4 ltr:rotate-180" /></Button>
                <span className="text-sm text-[#2B1D14]/70">{tr("صفحة", "Page")} {data.pageNumber} {tr("من", "of")} {data.totalPages}</span>
                <Button variant="outline" size="icon" disabled={data.pageNumber >= data.totalPages} onClick={() => go({ page: data.pageNumber + 1 })} aria-label={tr("الصفحة التالية", "Next page")}><ChevronLeft className="h-4 w-4 ltr:rotate-180" /></Button>
              </nav>
            )}
          </>
        )}
      </div>
    </main>
  );
}

const typeIcon = { place: Landmark, city: MapPin, region: MapIcon, hotel: BedDouble, post: FileText } as const;

function ResultRow({ item, language }: { item: SearchItemDto; language: "ar" | "en" }) {
  const { tr } = useLanguage();
  const Icon = typeIcon[item.type];
  const typeLabel = {
    place: tr("مكان", "Place"),
    city: tr("مدينة", "City"),
    region: tr("محافظة", "Governorate"),
    hotel: tr("فندق", "Hotel"),
    post: tr("قصة", "Story"),
  }[item.type];
  const title = language === "ar" ? item.titleArabic || item.title : item.title || item.titleArabic;
  const subtitle = language === "ar" ? item.subtitleArabic || item.subtitle : item.subtitle || item.subtitleArabic;
  const image = item.imageUrl && (item.imageUrl.startsWith("/") || /^https:\/\//i.test(item.imageUrl)) && !item.imageUrl.startsWith("//") ? item.imageUrl : null;

  return (
    <li>
      <Link href={item.url} className="flex gap-4 rounded-2xl border border-[#2B1D14]/10 bg-white/65 p-3 transition hover:-translate-y-0.5 hover:shadow-md">
        {image ? <img src={image} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-xl object-cover" /> : <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-xl bg-[#2B1D14] text-[#C79A3E]"><Icon className="h-7 w-7" /></div>}
        <div className="min-w-0 flex-1">
          <p className="mb-0.5 flex items-center gap-1 text-xs font-semibold text-[#A6432E]"><Icon className="h-3.5 w-3.5" />{typeLabel}</p>
          <h2 className="truncate font-heading text-lg font-bold text-[#2B1D14]">{title}</h2>
          {subtitle && <p className="text-sm text-[#2B1D14]/60">{subtitle}</p>}
          {item.snippet && <p className="mt-1 line-clamp-2 text-sm text-[#2B1D14]/70">{item.snippet}</p>}
        </div>
      </Link>
    </li>
  );
}
