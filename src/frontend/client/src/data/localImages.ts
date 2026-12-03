// src/data/localImages.ts
//
// 🌟 حل مؤقت لحد ما يزبط سيرفر الصور على الباك.
// حطوا صوركم بمجلد public/assets وسجلوا مساراتها هون، حسب الـ id تبع كل
// Region/Place (نفس الـ id يلي بالـ database، مو الاسم العربي).
//
// المسار دايمًا بيبلش بـ "/assets/..." (بدون "public/" بالمسار نفسه) —
// لأنو أي شي جوا public/ بينخدم من الجذر مباشرة.
//
// أي id ما موجود بالخريطة أو تركتوه فاضي، الكومبوننت رح يرجع تلقائيًا للبديل
// اللوني (fallback) لحد ما تحطوا صورة فعلية.

// صور المناطق (Region) — بتظهر بخلفية الهيرو بصفحة تفاصيل المنطقة
export const regionImages: Record<string, string[]> = {
  damascus: [],
  aleppo: [],
  homs: ["/assets/homs.webp", "/assets/homs1.webp"],
  latakia: [],
  tartus: [],
  hama: [],
  idlib: [],
  "ar-raqqah": [],
  "deir-ez-zor": [],
  "al-hasakah": [],
  "rif-dimashq": [],
  daraa: [],
  "as-suwayda": [],
  quneitra: [],
};

// صور الأماكن (Place) — بتظهر بالفلِپ كاردز بصفحة تفاصيل المنطقة
export const placeImages: Record<string, string> = {
  "damascus-umayyad-mosque": "",
  "damascus-citadel": "",
  "damascus-azm-palace": "",
  "aleppo-citadel": "",
  "aleppo-covered-souks": "",
  "homs-krak-des-chevaliers": "",
  "latakia-ugarit": "",
  "latakia-saladin-castle": "",
  "daraa-bosra-theater": "",
  "hama-norias": "",
  "rif-dimashq-maalula": "",
  "deir-ez-zor-dura-europos": "",
  "as-suwayda-shahba": "",
  "idlib-dead-cities": "",
};

// مثال بعد ما تحطوا الملف الفعلي بمجلد public/assets:
// damascus: "/assets/damascus.jpg",
// "damascus-umayyad-mosque": "/assets/umayyad-mosque.jpg",

// هلبر بسيط: بيرجع صورة الباك إذا موجودة، وإلا يرجع للخريطة المحلية،
// وإلا undefined (يعني الكومبوننت بيستخدم البديل اللوني تلقائيًا)
export function resolveImage(
  backendUrl: string | undefined | null,
  localMap: Record<string, string>,
  id: string,
): string | undefined {
  const isSafeImageSource = (value: string) =>
    (value.startsWith("/") && !value.startsWith("//")) || /^https:\/\//i.test(value) || /^http:\/\/localhost(?::\d+)?\//i.test(value);

  if (backendUrl && isSafeImageSource(backendUrl)) return backendUrl;
  const local = localMap[id];
  return local && isSafeImageSource(local) ? local : undefined;
}

export function resolveImages(
  backendUrl: string | undefined | null,
  localMap: Record<string, string[]>,
  id: string,
): string[] {
  const isSafeImageSource = (value: string) =>
    (value.startsWith("/") && !value.startsWith("//")) || /^https:\/\//i.test(value) || /^http:\/\/localhost(?::\d+)?\//i.test(value);

  if (backendUrl && isSafeImageSource(backendUrl)) return [backendUrl];
  return (localMap[id] ?? []).filter(isSafeImageSource);
}
