// src/components/SeasonalRecommendations.tsx
import { Sun, Snowflake } from "lucide-react";
import { motion } from "framer-motion";
import { OrnamentalMotif } from "@/components/OrnamentalMotif";
import type { SeasonalRecommendationDto } from "@/types/dtos";
import { Link } from "wouter";
import { useLanguage } from "@/lib/LanguageContext";

interface SeasonalRecommendationsProps {
  season: "summer" | "winter";
  title: string;
  subtitle: string;
  items: SeasonalRecommendationDto[];
}

const seasonTheme = {
  summer: {
    icon: Sun,
    accent: "#0F6E68", // فيروزي — بحر وصيف
    bg: "bg-[#F1E7D5]",
    label: { ar: "توصيات الصيف", en: "Summer picks" },
  },
  winter: {
    icon: Snowflake,
    accent: "#1C2430", // ليلي بارد
    bg: "bg-[#E9DAC5]", // ظل أدفأ شوي عن الباركمنت الأساسي، للتمييز البصري بين القسمين
    label: { ar: "توصيات الشتاء", en: "Winter picks" },
  },
} as const;

export function SeasonalRecommendations({
  season,
  title,
  subtitle,
  items,
}: SeasonalRecommendationsProps) {
  const { language, t } = useLanguage();
  const theme = seasonTheme[season];
  const Icon = theme.icon;

  return (
    <section className={`py-13 lg:py-16  ${theme.bg}`}>
      <div className="container mx-auto px-4  ">
        <div className="flex items-center gap-2 mb-2 justify-center">
          <Icon size={16} style={{ color: theme.accent }} />
          <span
            className="text-xs tracking-[0.25em] font-semibold uppercase font-sans"
            style={{ color: theme.accent }}
          >
            {theme.label[language]}
          </span>
        </div>
        <h3 className="text-3xl lg:text-4xl font-bold text-[#2B1D14] mb-4 font-heading text-center">
          {title}
        </h3>
        <p className="text-[#2B1D14]/60 text-sm mb-10 max-w-xl text-center mx-auto leading-relaxed font-sans">
          {subtitle}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="group relative bg-white rounded-xl border-2 border-[#2B1D14]/10 overflow-hidden hover-elevate"
            >
              {/* بديل بصري مؤقت — بدّلوه بصورة حقيقية للمكان لما تجهز */}
              <div
                className="aspect-[4/3] flex items-center justify-center relative overflow-hidden"
                style={{ background: `linear-gradient(155deg, ${theme.accent}33, ${theme.accent}0d)` }}
              >
                {item.imageUrl ? <img src={item.imageUrl} alt={t(item.name)} loading="lazy" className="h-full w-full object-cover" /> : (
                  <OrnamentalMotif size={44} color={theme.accent} className="opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500" />
                )}
              </div>
              <div className="p-4">
                <span
                  className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full inline-block mb-2"
                  style={{
                    backgroundColor: `${theme.accent}15`,
                    color: theme.accent,
                  }}
                >
                  {item.tag ? t(item.tag) : ""}
                </span>
                {item.regionId ? (
                  <Link href={`/regions/${encodeURIComponent(item.regionId)}`} className="font-bold text-[#2B1D14] font-heading mb-1 block hover:text-[#A6432E]">
                    {t(item.name)}
                  </Link>
                ) : (
                  <h4 className="font-bold text-[#2B1D14] font-heading mb-1">{t(item.name)}</h4>
                )}
                <p className="text-xs text-[#2B1D14]/60 leading-relaxed">
                  {t(item.description)}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}


