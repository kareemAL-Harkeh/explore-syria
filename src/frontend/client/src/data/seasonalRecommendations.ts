// src/data/seasonalRecommendations.ts
export interface RecommendationItem {
  name: string;
  description: string;
  tag: string;
}

export const summerRecommendations: RecommendationItem[] = [
  {
    name: "اللاذقية",
    description: "شواطئ رملية وأجواء ساحلية منعشة تهرب من حر الصيف.",
    tag: "ساحل",
  },
  {
    name: "صلنفة",
    description: "مصيف جبلي بين الغابات الكثيفة، مناخ معتدل طوال الصيف.",
    tag: "جبال",
  },
  {
    name: "كسب",
    description: "قرية حدودية جبلية بمناظر خضراء وهواء بارد نسبيًا.",
    tag: "طبيعة",
  },
  {
    name: "أرواد",
    description: "الجزيرة السورية الوحيدة المأهولة، نزهة بحرية قصيرة من طرطوس.",
    tag: "جزيرة",
  },
];

export const winterRecommendations: RecommendationItem[] = [
  {
    name: "بلودان والزبداني",
    description: "تساقط ثلوج ومصايف شتوية قريبة من دمشق، أجواء بيت الجبل.",
    tag: "ثلوج",
  },
  {
    name: "قلعة الحصن",
    description: "إطلالة ضبابية شتوية على أشهر قلعة صليبية بالعالم.",
    tag: "أثري",
  },
  {
    name: "حمّامات دمشق التاريخية",
    description: "تجربة دفء تقليدية بين الحجر القديم، مثالية بأيام البرد.",
    tag: "تراث",
  },
  {
    name: "معلولا",
    description: "قرية تتحدث الآرامية، أجواء هادئة بين الصخور المتساقطة عليها الثلج أحيانًا.",
    tag: "قرية",
  },
];
