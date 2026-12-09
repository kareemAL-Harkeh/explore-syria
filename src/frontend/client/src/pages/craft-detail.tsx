import { Link, useRoute } from "wouter";
import { ArrowLeft, MapPin, Sparkles, Star } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useSeo } from "@/hooks/useSeo";
import { SITE_NAME, buildTitle } from "@/lib/seo";

const craftDetails = [
  {
    slug: "mosaic",
    name: "الفسيفساء والموزاييك",
    image:
      "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80",
    region: "دمشق، حلب، حمص",
    intro:
      "فنّ دقيق يجمع بين الزجاج والحجر والطين في أشكال هندسية ونباتية تعكس عبق الحضارات التي مرت على أرض سوريا.",
    story:
      "تتزّين بواسطتها الفساحات الداخلية، جدران القصور، والبيوت القديمة، وتعدّ من أبرز ملامح العمارة السورية التي حافظت على هوية المكان عبر الزمن.",
    notes: [
      "تأليف أحجام صغيرة في تصميمات هندسية دقيقة",
      "استخدام ألوان متوازنة تعكس ضوء المدينة الشرقية",
      "حضور بارز في القصور والبيوت التراثية",
    ],
  },
  {
    slug: "damascus-inlay",
    name: "التطعيم الدمشقي",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
    region: "دمشق القديمة",
    intro:
      "حرفة خشبية تُطعم بالأصداف والنحاس والخشب، وتنقل إلى الأبواب والأثاث طابع دمشق المعماري المميز.",
    story:
      "ظهرت الورش في أزقة دمشق القديمة واشتُهرت بصنع الصناديق، المداخل، والمفروشات ذات التفاصيل الدقيقة التي تروي قصص الحرفيين.",
    notes: [
      "تطعيم الخشب بالصدف والنحاس",
      "اتصال مباشر بجمال ورش دمشق القديمة",
      "إبداع في الأبواب والأثاث والزخرفة المنزلية",
    ],
  },
  {
    slug: "arabic-calligraphy",
    name: "الخط العربي",
    image:
      "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80",
    region: "المدن التاريخية السورية",
    intro:
      "فنّ يلتقي بين الجمال والهوية، حيث يتحول الخط إلى زخرفة معماريّة تحمل معنىً ورائحةً وثقافةً في آنٍ واحد.",
    story:
      "كان الخط العربي يزين الجدران والمساجد والمخطوطات في كل مكان سوري، ويُعدّ أحد أهم أشكال التعبير البصري في الإرث الثقافي السوري.",
    notes: [
      "تنوع في الخطوط كالثُلث والكوفي",
      "زخرفة الجدران والمخطوطات والقصور",
      "ارتباط وثيق بالمساجد والهوية السورية",
    ],
  },
  {
    slug: "halab-soap",
    name: "الصابون الحلبي",
    image:
      "https://images.unsplash.com/photo-1528740561666-dc2479dc08ab?auto=format&fit=crop&w=1200&q=80",
    region: "حلب",
    intro:
      "صناعة تقليدية تعتمد على الزيتون والغر، وتُنتج في حلب نمطًا فريدًا من العناية والهوية الشعبية.",
    story:
      "يُصنع الصابون الحلبي يدوياً بطريقة موروثة، ويُمثل جزءًا من حياة المدينة وحضارتها، خاصة في الأسواق والبيوت التقليدية.",
    notes: [
      "استعمال مكونات طبيعية مثل الزيتون",
      "إنتاج يدوي قائم على تقاليد الحرفيين",
      "رمز من رموز الهوية الحلبية",
    ],
  },
];

const craftDetailsEn: Record<string, { name: string; region: string; intro: string; story: string; notes: string[] }> = {
  mosaic: {
    name: "Mosaic",
    region: "Damascus, Aleppo, Homs",
    intro: "A delicate art that joins glass, stone and clay into geometric and floral patterns reflecting the civilizations that passed through Syria.",
    story: "It adorns interior courtyards, palace walls and old houses, and is one of the defining features of Syrian architecture that has preserved the identity of the place through time.",
    notes: [
      "Small pieces arranged in precise geometric designs",
      "Balanced colors that reflect the light of the eastern city",
      "A prominent presence in palaces and heritage houses",
    ],
  },
  "damascus-inlay": {
    name: "Damascene inlay",
    region: "Old Damascus",
    intro: "A woodworking craft inlaid with shells, brass and wood, bringing Damascus's distinctive architectural character to doors and furniture.",
    story: "Workshops appeared in the alleys of old Damascus and became famous for chests, doorways and furnishings with fine details that tell the stories of their craftsmen.",
    notes: [
      "Wood inlaid with mother-of-pearl and brass",
      "Directly tied to the beauty of the old Damascus workshops",
      "Creativity in doors, furniture and home decoration",
    ],
  },
  "arabic-calligraphy": {
    name: "Arabic calligraphy",
    region: "Syria's historic cities",
    intro: "An art where beauty meets identity, as writing becomes architectural ornament carrying meaning, fragrance and culture at once.",
    story: "Arabic calligraphy adorned walls, mosques and manuscripts across Syria, and is one of the most important forms of visual expression in Syrian cultural heritage.",
    notes: [
      "A variety of scripts such as Thuluth and Kufic",
      "Decoration of walls, manuscripts and palaces",
      "Closely linked to mosques and Syrian identity",
    ],
  },
  "halab-soap": {
    name: "Aleppo soap",
    region: "Aleppo",
    intro: "A traditional craft based on olive oil and laurel, producing in Aleppo a unique style of care and popular identity.",
    story: "Aleppo soap is made by hand in an inherited method and is part of the life and civilization of the city, especially in its markets and traditional houses.",
    notes: [
      "Natural ingredients such as olive oil",
      "Handmade production rooted in the craftsmen's traditions",
      "A symbol of Aleppine identity",
    ],
  },
};

export default function CraftDetailPage() {
  const [match, params] = useRoute("/crafts/:slug");
  const { language, tr } = useLanguage();
  const base = craftDetails.find((item) => item.slug === params?.slug);
  const craft = base && language === "en" && craftDetailsEn[base.slug] ? { ...base, ...craftDetailsEn[base.slug] } : base;
  useSeo({
    title: buildTitle(craft?.name ?? tr("حرفة", "Craft"), SITE_NAME),
    path: `/crafts/${params?.slug ?? ""}`,
  });

  if (!match || !craft) {
    return (
      <main className="min-h-screen bg-[#F1E7D5] px-4 py-20">
        <div className="mx-auto max-w-xl rounded-2xl border border-[#2B1D14]/10 bg-white/70 p-8 text-center shadow-sm">
          <p className="font-sans text-xl text-[#2B1D14]">
            {tr("هذه المهنة غير موجودة", "This craft was not found")}
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#2B1D14] px-5 py-2 text-sm font-semibold text-[#F1E7D5]"
          >
            {tr("العودة إلى الرئيسية", "Back to home")}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F1E7D5] text-[#2B1D14]">
      <section className="relative overflow-hidden bg-[#2B1D14] text-[#F1E7D5]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(199,154,62,0.25),transparent_40%)]" />

        <div className="relative container mx-auto px-4 py-14 lg:py-20">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[#F1E7D5]/80 hover:text-[#F1E7D5]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {tr("العودة إلى الصفحة الرئيسية", "Back to the home page")}
          </Link>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C79A3E]/40 bg-[#C79A3E]/10 px-3 py-1 text-xs tracking-[0.2em] text-[#C79A3E] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                {tr("حرفة سورية", "Syrian craft")}
              </span>

              <h1 className="mt-5 font-heading text-4xl font-bold leading-tight lg:text-5xl">
                {craft.name}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-8 text-[#F1E7D5]/80">
                {craft.intro}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-2 text-sm text-[#F1E7D5]/85">
                  <MapPin className="h-4 w-4 text-[#C79A3E]" />
                  {craft.region}
                </span>
              </div>
            </div>

            <div className="overflow-hidden rounded-[28px] border border-[#F1E7D5]/10 bg-white/5 shadow-2xl">
              <img
                src={craft.image}
                alt={craft.name}
                className="h-[420px] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-[#2B1D14]/10 bg-white/75 p-8 shadow-sm backdrop-blur-sm">
            <h2 className="font-heading text-3xl font-bold text-[#2B1D14]">
              {tr("قصة هذه المهنة", "The story of this craft")}
            </h2>
            <p className="mt-4 text-base leading-8 text-[#2B1D14]/80">
              {craft.story}
            </p>
          </div>

          <div className="space-y-4">
            {craft.notes.map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-[#2B1D14]/10 bg-[#F1E7D5] p-5 shadow-sm"
              >
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#C79A3E]/15 text-[#A6432E]">
                  <Star className="h-4 w-4" />
                </div>
                <p className="font-sans text-lg text-[#2B1D14]">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}


