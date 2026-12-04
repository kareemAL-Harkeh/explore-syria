// src/components/CraftShowcase.tsx
// New section: "حرفيّون على مرّ العصور" — the crafts Syria is known for.
// Each tile is a placeholder for real photography (see comment below);
// until then it uses a tinted gradient + the ornamental motif so the
// section never looks broken while images are being sourced.

import { motion } from "framer-motion";
import { Link } from "wouter";
import { OrnamentalMotif } from "./OrnamentalMotif";
import { useLanguage } from "@/lib/LanguageContext";
import { craftTexts } from "@/data/craftTexts";

interface Craft {
  slug: string;
  name: string;
  description: string;
  accent: string;
  image: string;
}

const crafts: Craft[] = [
  {
    slug: "mosaic",
    name: "الفسيفساء والموزاييك",
    description:
      "قطع زجاجية وحجرية صغيرة تُركّب يدويًا لتشكّل لوحات هندسية ونباتية.",
    accent: "#0F6E68",
    image:
      "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "damascus-inlay",
    name: "التطعيم الدمشقي",
    description:
      "خشب الجوز المطعّم بالصدف والنحاس، حرفة اشتهرت بها ورش دمشق القديمة.",
    accent: "#A6432E",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "arabic-calligraphy",
    name: "الخط العربي",
    description: "زخرفة الجدران والمخطوطات بخطوط الثلث والكوفي، فن قائم بذاته.",
    accent: "#C79A3E",
    image:
      "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "halab-soap",
    name: "الصابون الحلبي",
    description:
      "زيت الزيتون وغار حلب، يُعصر ويُجفف على الطريقة التقليدية منذ قرون.",
    accent: "#1C2430",
    image:
      "https://images.unsplash.com/photo-1528740561666-dc2479dc08ab?auto=format&fit=crop&w=1200&q=80",
  },
];

export function CraftShowcase() {
  const { language, tr } = useLanguage();
  return (
    <section className="py-16 lg:py-20 bg-[#2B1D14]">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs tracking-[0.25em] text-[#C79A3E] font-semibold uppercase font-sans">
            {tr("صنعة يد", "Handmade")}
          </span>
          <h3 className="text-3xl lg:text-4xl font-bold text-[#F1E7D5] mt-2 font-heading">
            {tr("حرفيّون على مرّ العصور", "Artisans through the ages")}
          </h3>
          <p className="text-[#F1E7D5]/60 mt-3 text-sm leading-relaxed">
            {tr("حرف يدوية ما زالت تُمارَس في أزقة الأسواق القديمة كما كانت قبل مئات السنين", "Handicrafts still practiced in the alleys of the old markets just as they were hundreds of years ago")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {crafts.map((craft, i) => (
            <motion.div
              key={craft.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="group relative overflow-hidden rounded-lg border border-[#F1E7D5]/10 hover-elevate"
            >
              <Link href={`/crafts/${craft.slug}`} className="block">
                <div
                  className="relative aspect-[4/5] overflow-hidden"
                  style={{
                    backgroundImage: `linear-gradient(155deg, ${craft.accent}33, ${craft.accent}0d), url(${craft.image})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C2430]/90 via-[#1C2430]/20 to-transparent" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <OrnamentalMotif
                      size={64}
                      color={craft.accent}
                      className="opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"
                    />
                  </div>

                  <div className="absolute bottom-0 inset-x-0 p-4">
                    <h4 className="font-heading font-bold text-[#F1E7D5] text-base mb-1">
                      {language === "en" ? craftTexts[craft.slug]?.nameEn ?? craft.name : craft.name}
                    </h4>
                    <p className="text-xs text-[#F1E7D5]/70 leading-relaxed">
                      {language === "en" ? craftTexts[craft.slug]?.descEn ?? craft.description : craft.description}
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}


