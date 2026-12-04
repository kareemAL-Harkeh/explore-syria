import type { Language } from "@/lib/LanguageContext";
import { regionContent, cityContent, placeContent } from "@/data/geoContent";

type Named = { id?: string; name?: string | null; nameArabic?: string | null };

const categoryLabels: Record<string, { ar: string; en: string }> = {
  historical: { ar: "تاريخي", en: "Historical" },
  archaeological: { ar: "أثري", en: "Archaeological" },
  nature: { ar: "طبيعة", en: "Nature" },
  cultural: { ar: "ثقافي", en: "Cultural" },
  religious: { ar: "ديني", en: "Religious" },
  museum: { ar: "متحف", en: "Museum" },
  general: { ar: "وجهة سياحية", en: "Tourist destination" },
};

export function categoryLabel(category: string | null | undefined, lang: Language): string {
  const key = (category ?? "general").toLowerCase();
  return categoryLabels[key]?.[lang] ?? category ?? categoryLabels.general[lang];
}

export function regionName(r: Named, lang: Language): string {
  if (lang === "ar") return r.nameArabic || r.name || "";
  return (r.id && regionContent[r.id]?.nameEn) || r.name || r.nameArabic || "";
}
export function cityName(c: Named, lang: Language): string {
  if (lang === "ar") return c.nameArabic || c.name || "";
  return (c.id && cityContent[c.id]?.nameEn) || c.name || c.nameArabic || "";
}
export function placeName(p: Named, lang: Language): string {
  if (lang === "ar") return p.nameArabic || p.name || "";
  return (p.id && placeContent[p.id]?.nameEn) || p.name || p.nameArabic || "";
}
/** Name for a related region/city given only its DTO name fields (no id). */
export function pairName(en: string | null | undefined, ar: string | null | undefined, lang: Language, fallback = ""): string {
  return (lang === "ar" ? ar || en : en || ar) || fallback;
}

export function regionDescription(r: { id?: string; description?: string | null }, lang: Language): string {
  const c = r.id ? regionContent[r.id] : undefined;
  return (lang === "ar" ? c?.descAr : c?.descEn) ?? r.description ?? "";
}
export function cityDescription(c: { id?: string; description?: string | null }, lang: Language): string {
  const x = c.id ? cityContent[c.id] : undefined;
  if (lang === "ar") return x?.descAr ?? c.description ?? "";
  return c.description ?? "";
}
export function placeDescription(p: { id?: string; description?: string | null }, lang: Language): string {
  const x = p.id ? placeContent[p.id] : undefined;
  if (lang === "ar") return x?.descAr ?? p.description ?? "";
  return p.description ?? "";
}
export function regionHighlights(r: { id?: string; highlights?: string[] | null }, lang: Language): string[] {
  const c = r.id ? regionContent[r.id] : undefined;
  return (lang === "ar" ? c?.highlightsAr : c?.highlightsEn) ?? r.highlights ?? [];
}
