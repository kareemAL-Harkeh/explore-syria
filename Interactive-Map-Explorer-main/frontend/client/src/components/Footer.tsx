// src/components/Footer.tsx
import { Link } from "wouter";
import {
  Compass,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
} from "lucide-react";
import { OrnamentalMotif, MotifDivider } from "@/components/OrnamentalMotif";

const quickLinks = [
  { label: "الرئيسية", href: "/" },
  { label: "من نحن", href: "/about" },
  { label: "القصص", href: "/posts" },
  { label: "تسجيل الدخول", href: "/login" },
];

// روابط استكشافية — بلايسهولدر (href="#") لحد ما تصير عندكن صفحات مخصصة لكل منطقة
const exploreLinks = ["دمشق", "حلب", "تدمر", "اللاذقية", "قلعة الحصن"];

const socialLinks = [
  { icon: Facebook, label: "فيسبوك", href: "#" },
  { icon: Instagram, label: "إنستغرام", href: "#" },
  { icon: Twitter, label: "إكس (تويتر)", href: "#" },
  { icon: Youtube, label: "يوتيوب", href: "#" },
];

export function Footer() {
  return (
    <footer
      className="border-t-2 border-[#C79A3E]/20 bg-[#2B1D14] pt-14 pb-8"
      dir="rtl"
    >
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pb-12">
          {/* العمود ١: الهوية والوصف */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#A6432E] to-[#A6432E]/70 flex items-center justify-center shrink-0">
                <Compass className="h-5 w-5 text-[#F1E7D5]" />
              </div>
              <span className="font-bold text-[#F1E7D5] font-[Reem_Kufi] text-lg">
                SURA
              </span>
            </div>
            <p className="text-sm text-[#F1E7D5]/60 leading-relaxed max-w-sm font-[El_Messiri]">
              منصة مجتمعية بنجمع فيها كنوز سوريا السياحية بمكان واحد — من أعمدة
              تدمر لأزقة دمشق القديمة، ومن قلاع الشمال لشواطئ الساحل. هدفنا
              نخلّي كل زاوية بهالبلد قصة تستاهل تُروى.
            </p>
            <div className="flex items-center gap-2 mt-5 text-sm text-[#F1E7D5]/50">
              <Mail size={15} className="text-[#C79A3E]" />
              <span dir="ltr">hello@discover-syria.example</span>
            </div>
          </div>

          {/* العمود ٢: روابط سريعة */}
          <div>
            <h4 className="text-sm font-bold text-[#C79A3E] tracking-[0.15em] uppercase mb-4 font-[El_Messiri]">
              روابط سريعة
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#F1E7D5]/70 hover:text-[#F1E7D5] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* العمود ٣: وجهات مقترحة */}
          <div>
            <h4 className="text-sm font-bold text-[#C79A3E] tracking-[0.15em] uppercase mb-4 font-[El_Messiri]">
              وجهات مقترحة
            </h4>
            <ul className="space-y-2.5">
              {exploreLinks.map((place) => (
                <li key={place}>
                  <a
                    href="#"
                    className="text-sm text-[#F1E7D5]/70 hover:text-[#F1E7D5] transition-colors flex items-center gap-1.5"
                  >
                    <MapPin size={12} className="text-[#0F6E68]" />
                    {place}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* السوشال ميديا */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-10">
          <p className="text-sm text-[#F1E7D5]/50 font-[El_Messiri]">
            تابعونا لآخر القصص والوجهات المكتشفة حديثًا
          </p>
          <div className="flex items-center gap-2">
            {socialLinks.map(({ icon: Icon, label, href }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="w-9 h-9 rounded-full border border-[#F1E7D5]/15 flex items-center justify-center text-[#F1E7D5]/70 hover:text-[#2B1D14] hover:bg-[#C79A3E] hover:border-[#C79A3E] transition-colors"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <MotifDivider count={20} size={14} className="mb-8 text-[#C79A3E]/30" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#F1E7D5]/40">
            © {new Date().getFullYear()} اكتشف سوريا — جميع الحقوق محفوظة
          </p>
          <p className="text-sm text-[#F1E7D5]/50 flex items-center gap-1.5">
            <OrnamentalMotif size={14} color="#C79A3E" />
            استكشفوا جمال سوريا وتراثها العريق
          </p>
        </div>
      </div>
    </footer>
  );
}
