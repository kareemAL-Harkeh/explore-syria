// src/components/TravelerVoices.tsx
// New section: "أصوات من السوق" — short traveler impressions, styled as
// hanging stall cards rather than a generic testimonial carousel.
// Copy is placeholder — replace with real (attributed, permissioned) quotes.

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

interface Voice {
  quote: string;
  name: string;
  origin: string;
}

const voices: Voice[] = [
  {
    quote:
      "دخلت الجامع الأموي وما حسيت حالي سائح، حسيت حالي جزء من قصة مستمرة من ١٣٠٠ سنة.",
    name: "لينا",
    origin: "زارت دمشق",
  },
  {
    quote: "أعمدة تدمر بالغروب منظر ما بينوصف بالكلام، لازم تشوفه بعينك.",
    name: "كريم",
    origin: "زار تدمر",
  },
  {
    quote: "قعدة على قهوة بسوق المدينة بحلب كانت أحلى من أي مطعم فاخر زرته.",
    name: "سارة",
    origin: "زارت حلب",
  },
];

const voicesEn: Voice[] = [
  { quote: "I walked into the Umayyad Mosque and didn't feel like a tourist. I felt part of a story that has been going on for 1,300 years.", name: "Lina", origin: "Visited Damascus" },
  { quote: "The columns of Palmyra at sunset are beyond words. You have to see them with your own eyes.", name: "Karim", origin: "Visited Palmyra" },
  { quote: "Sitting for coffee in Aleppo's old souk was better than any fancy restaurant I have been to.", name: "Sara", origin: "Visited Aleppo" },
];

export function TravelerVoices() {
  const { language, tr } = useLanguage();
  const items = language === "ar" ? voices : voicesEn;
  return (
    <section className="py-16 lg:py-20 bg-[#F1E7D5] relative">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs tracking-[0.25em] text-[#C79A3E] font-semibold uppercase font-sans">
            {tr("حكايا الزوار", "Visitor stories")}
          </span>
          <h3 className="text-3xl lg:text-4xl font-bold text-[#2B1D14] mt-2 font-heading">
            {tr("أصوات من السوق", "Voices from the market")}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 ">
          {items.map((v, i) => (
            <motion.div
              key={v.name}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              className="bg-white rounded-md p-6 border border-[#2B1D14]/10 shadow-sm relative"
            >
              <Quote className="h-6 w-6 text-[#0F6E68]/40 mb-3" />
              <p className="text-[#2B1D14] leading-relaxed mb-4 text-[15px]">
                {v.quote}
              </p>
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold text-[#2B1D14] font-sans">
                  {v.name}
                </span>
                <span className="text-[#2B1D14]/50">· {v.origin}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}


