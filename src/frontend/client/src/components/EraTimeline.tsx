// src/components/EraTimeline.tsx
// New section: "رحلة عبر الزمن" — a horizontal timeline of the civilizations
// that shaped Syria. This is one of the few places a numbered/ordered
// treatment is actually earned: it's a real chronology, not a decorative 1-2-3.

import { motion } from "framer-motion";
import { OrnamentalMotif } from "./OrnamentalMotif";
import { useLanguage } from "@/lib/LanguageContext";

interface Era {
  period: string; // e.g. "٣٠٠٠ ق.م"
  title: string;
  description: string;
}

const eras: Era[] = [
  {
    period: "٣٠٠٠ ق.م",
    title: "الآراميون والكنعانيون",
    description: "أولى الحضارات التي أسست المدن على ضفاف الفرات والساحل، ووضعت أبجدية أوغاريت.",
  },
  {
    period: "٦٤ ق.م",
    title: "العصر الروماني",
    description: "أعمدة تدمر وبصرى وجرش شاهدة على مدن رومانية ازدهرت على طرق القوافل.",
  },
  {
    period: "٦٦١ م",
    title: "العصر الأموي",
    description: "دمشق عاصمة أول امبراطورية إسلامية كبرى، وبناء الجامع الأموي بزخارفه الذهبية.",
  },
  {
    period: "١٥١٦ م",
    title: "العصر العثماني",
    description: "الخانات والأسواق المسقوفة والحمّامات التي شكّلت نسيج المدن القديمة كما نعرفها اليوم.",
  },
  {
    period: "اليوم",
    title: "سوريا المعاصرة",
    description: "إرث حي في الحرف اليدوية والموسيقى والمطبخ، بانتظار من يكتشفه من جديد.",
  },
];

const erasEn: Era[] = [
  { period: "3000 BCE", title: "Arameans and Canaanites", description: "The first civilizations to found cities on the Euphrates and the coast, and the creators of the Ugarit alphabet." },
  { period: "64 BCE", title: "The Roman Era", description: "The columns of Palmyra, Bosra and Jerash bear witness to Roman cities that flourished along the caravan routes." },
  { period: "661 CE", title: "The Umayyad Era", description: "Damascus, capital of the first great Islamic empire, and the building of the Umayyad Mosque with its golden mosaics." },
  { period: "1516 CE", title: "The Ottoman Era", description: "The khans, covered markets and bathhouses that shaped the fabric of the old cities as we know them today." },
  { period: "Today", title: "Contemporary Syria", description: "A living heritage in handicrafts, music and cuisine, waiting to be discovered anew." },
];

export function EraTimeline() {
  const { language, tr } = useLanguage();
  const items = language === "ar" ? eras : erasEn;
  return (
    <section className="py-16 lg:py-20 bg-[#F1E7D5] relative overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs tracking-[0.25em] text-[#C79A3E] font-semibold uppercase font-sans">
            {tr("خمسة آلاف عام", "Five thousand years")}
          </span>
          <h3 className="text-3xl lg:text-4xl font-bold text-[#2B1D14] mt-2 font-heading">
            {tr("رحلة عبر الزمن", "A journey through time")}
          </h3>
        </div>

        <div className="relative">
          {/* connecting line */}
          <div className="hidden lg:block absolute top-8 inset-x-0 h-px bg-[#2B1D14]/15" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-4">
            {items.map((era, i) => (
              <motion.div
                key={era.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.5, delay: i * 0.12 }}
                className="relative text-center px-2"
              >
                <div className="relative z-10 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#A6432E] text-[#F1E7D5] shadow-md">
                  <OrnamentalMotif size={30} color="currentColor" />
                </div>
                <p className="text-sm font-semibold text-[#0F6E68] mb-1 font-sans">
                  {era.period}
                </p>
                <h4 className="font-bold text-[#2B1D14] mb-2 font-heading text-lg">
                  {era.title}
                </h4>
                <p className="text-sm text-[#2B1D14]/70 leading-relaxed">
                  {era.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}


