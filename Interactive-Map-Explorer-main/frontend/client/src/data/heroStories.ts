// src/data/heroStories.ts
export interface HeroStory {
  id: number;
  title: string;
  description: string;
  accent: string; // لون التلوين للطبقة المرئية — بيستخدم بس إذا ما في imageUrl (fallback)
  imageUrl?: string; // مسار من public/assets، مثال: "/assets/damascus.jpg"
}

export const heroStories: HeroStory[] = [
  {
    id: 1,
    title: "دمشق، حيث يبدأ التاريخ",
    description:
      "أقدم عاصمة مأهولة في العالم، بأزقتها الحجرية وجامعها الأموي الذي يتوسط نبض المدينة القديمة منذ آلاف السنين.",
    accent: "#A6432E",
    imageUrl: "/assets/maps/1.webp", // 🌟 حط اسم الملف الفعلي عندك بمجلد public/assets
  },
  {
    id: 2,
    title: "تدمر، عروس الصحراء",
    description:
      "أعمدة رومانية شامخة وسط الصحراء، شاهدة على واحدة من أعظم الحضارات التي عرفها الشرق القديم على طريق الحرير.",
    accent: "#C79A3E",
    imageUrl: "/assets/maps/2.webp",
  },
  {
    id: 3,
    title: "الساحل السوري، حيث يلتقي الجبل بالبحر",
    description:
      "من قلعة صلاح الدين المطلة على الغابات إلى شواطئ اللاذقية وطرطوس، طبيعة خضراء تلامس زرقة المتوسط.",
    accent: "#0F6E68",
    imageUrl: "/assets/maps/3.webp",
  },
];
