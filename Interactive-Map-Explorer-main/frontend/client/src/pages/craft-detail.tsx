import { Link, useRoute } from "wouter";
import { ArrowLeft, MapPin, Sparkles, Star } from "lucide-react";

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

export default function CraftDetailPage() {
  const [match, params] = useRoute("/crafts/:slug");
  const craft = craftDetails.find((item) => item.slug === params?.slug);

  if (!match || !craft) {
    return (
      <main className="min-h-screen bg-[#F1E7D5] px-4 py-20" dir="rtl">
        <div className="mx-auto max-w-xl rounded-2xl border border-[#2B1D14]/10 bg-white/70 p-8 text-center shadow-sm">
          <p className="font-[El_Messiri] text-xl text-[#2B1D14]">
            هذه المهنة غير موجودة
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#2B1D14] px-5 py-2 text-sm font-semibold text-[#F1E7D5]"
          >
            العودة إلى الرئيسية
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F1E7D5] text-[#2B1D14]" dir="rtl">
      <section className="relative overflow-hidden bg-[#2B1D14] text-[#F1E7D5]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(199,154,62,0.25),transparent_40%)]" />

        <div className="relative container mx-auto px-4 py-14 lg:py-20">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[#F1E7D5]/80 hover:text-[#F1E7D5]"
          >
            <ArrowLeft className="h-4 w-4" />
            العودة إلى الصفحة الرئيسية
          </Link>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C79A3E]/40 bg-[#C79A3E]/10 px-3 py-1 text-xs tracking-[0.2em] text-[#C79A3E] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                حرفة سورية
              </span>

              <h1 className="mt-5 font-[Reem_Kufi] text-4xl font-bold leading-tight lg:text-5xl">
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
            <h2 className="font-[Reem_Kufi] text-3xl font-bold text-[#2B1D14]">
              قصة هذه المهنة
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
                <p className="font-[El_Messiri] text-lg text-[#2B1D14]">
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
