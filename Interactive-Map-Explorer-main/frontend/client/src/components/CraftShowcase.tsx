// src/components/CraftShowcase.tsx
// New section: "حرفيّون على مرّ العصور" — the crafts Syria is known for.
// Each tile is a placeholder for real photography (see comment below);
// until then it uses a tinted gradient + the ornamental motif so the
// section never looks broken while images are being sourced.

import { motion } from "framer-motion";
import { OrnamentalMotif } from "./OrnamentalMotif";

interface Craft {
  name: string;
  description: string;
  accent: string; // tailwind-safe hex used for the tile wash
}

const crafts: Craft[] = [
  {
    name: "الفسيفساء والموزاييك",
    description: "قطع زجاجية وحجرية صغيرة تُركّب يدويًا لتشكّل لوحات هندسية ونباتية.",
    accent: "#0F6E68",
  },
  {
    name: "التطعيم الدمشقي",
    description: "خشب الجوز المطعّم بالصدف والنحاس، حرفة اشتهرت بها ورش دمشق القديمة.",
    accent: "#A6432E",
  },
  {
    name: "الخط العربي",
    description: "زخرفة الجدران والمخطوطات بخطوط الثلث والكوفي، فن قائم بذاته.",
    accent: "#C79A3E",
  },
  {
    name: "الصابون الحلبي",
    description: "زيت الزيتون وغار حلب، يُعصر ويُجفف على الطريقة التقليدية منذ قرون.",
    accent: "#1C2430",
  },
];

export function CraftShowcase() {
  return (
    <section className="py-16 lg:py-20 bg-[#2B1D14]" dir="rtl">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs tracking-[0.25em] text-[#C79A3E] font-semibold uppercase font-[El_Messiri]">
            صنعة يد
          </span>
          <h3 className="text-3xl lg:text-4xl font-bold text-[#F1E7D5] mt-2 font-[Reem_Kufi]">
            حرفيّون على مرّ العصور
          </h3>
          <p className="text-[#F1E7D5]/60 mt-3 text-sm leading-relaxed">
            حرف يدوية ما زالت تُمارَس في أزقة الأسواق القديمة كما كانت قبل مئات السنين
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {crafts.map((craft, i) => (
            <motion.div
              key={craft.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="group relative rounded-lg overflow-hidden border border-[#F1E7D5]/10 hover-elevate"
            >
              {/* Placeholder wash — swap for real photography of the craft in progress */}
              <div
                className="aspect-[4/5] flex items-center justify-center relative"
                style={{
                  background: `linear-gradient(155deg, ${craft.accent}33, ${craft.accent}0d)`,
                }}
              >
                <OrnamentalMotif
                  size={64}
                  color={craft.accent}
                  className="opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"
                />
                <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-[#1C2430]/90 to-transparent">
                  <h4 className="font-[Reem_Kufi] font-bold text-[#F1E7D5] text-base mb-1">
                    {craft.name}
                  </h4>
                  <p className="text-xs text-[#F1E7D5]/70 leading-relaxed">
                    {craft.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
