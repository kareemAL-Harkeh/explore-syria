import { useLanguage } from "@/lib/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReactSVG } from "react-svg";

interface SubMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  regionId: string | null;
  regionNameArabic?: string;
}

export function SubMapModal({ isOpen, onClose, regionId, regionNameArabic }: SubMapModalProps) {
  const { language } = useLanguage();
  if (!regionId) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop الخارجي */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-md z-[60]"
            onClick={onClose}
          />

          {/* جسد المودال في منتصف الشاشة */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="fixed inset-x-4 top-[10%] mx-auto max-w-3xl bg-card border border-card-border shadow-2xl rounded-2xl z-[70] flex flex-col max-h-[80vh]"
          >
            {/* الهيدر */}
            <div className="flex items-center justify-between p-4 border-b border-card-border">
              <h3 className="text-lg font-serif font-semibold text-foreground">
                {language === "en" ? `Administrative districts of ${regionNameArabic || regionId}` : `التقسيم الإداري لنواحي ${regionNameArabic || regionId}`}
              </h3>
              <Button size="icon" variant="ghost" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* حاوية الخريطة الفرعية المصدرة من mapshaper */}
            <div className="p-6 flex-1 overflow-auto flex items-center justify-center min-h-[400px]">
              <div className="w-full h-full max-h-[500px] flex items-center justify-center">
                <ReactSVG
                  src={`/assets/maps/${regionId}.svg`}
                  beforeInjection={(svg) => {
                    svg.setAttribute("style", "width: 100%; height: 100%; max-height: 450px;");
                    
                    // إنشاء مجموعة <g> مخصصة للنصوص لضمان بقائها فوق الـ paths دائماً
                    const textGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
                    textGroup.setAttribute("id", "sub-district-labels");
                    svg.appendChild(textGroup);

                    const paths = svg.querySelectorAll("path");
                    paths.forEach((path) => {
                      // إزالة أي تنسيقات مدمجة لعدم تضارب الكلاسات
                      path.removeAttribute("fill");
                      path.removeAttribute("stroke");

                      // 🎨 جعل الألوان أغمق وأوضح بكثير
                      path.classList.add(
                        "fill-muted-foreground/45",     // تغميق لون المساحة للنواحي بشكل ملحوظ
                        "stroke-card",                  // خطوط فاصلة واضحة بلون بطاقة النظام
                        "stroke-[1.5]",
                        "hover:fill-primary/65",        // جعل الـ Hover أغمق وأعمق لتبايُن ممتاز
                        "transition-all",
                        "duration-200",
                        "cursor-pointer"
                      );
                      
                      // جلب اسم الناحية من الخاصية name أو id المتاحة بداخل ملف الـ SVG
                      const subDistrictName = path.getAttribute("name") || path.id || "ناحية فرعية";

                      // 📝 حساب مركز الناحية الجغرافية لحقن النص في المنتصف تماماً
                      setTimeout(() => {
                        try {
                          const bbox = (path as SVGGraphicsElement).getBBox();
                          if (bbox.width > 0 && bbox.height > 0) {
                            const x = bbox.x + bbox.width / 2;
                            const y = bbox.y + bbox.height / 2;

                            const textElement = document.createElementNS("http://www.w3.org/2000/svg", "text");
                            textElement.setAttribute("x", x.toString());
                            textElement.setAttribute("y", y.toString());
                            textElement.setAttribute("text-anchor", "middle");
                            textElement.setAttribute("dominant-baseline", "central");
                            
                            // كلاسات Tailwind لتنسيق الخط بلون واضح ومقاوم للخلفيات الداكنة/الفاتحة
                            textElement.setAttribute(
                              "class", 
                              "text-[10px] font-semibold fill-foreground pointer-events-none select-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] dark:drop-shadow-[0_1px_2px_rgba(255,255,255,0.4)]"
                            );
                            textElement.textContent = subDistrictName;

                            textGroup.appendChild(textElement);
                          }
                        } catch (e) {
                          // تلافي أي أخطاء في حال كان الـ SVG لم يستقر عرضه بالكامل بعد
                        }
                      }, 50);

                      path.addEventListener("click", () => {
                        alert(`تم اختيار ناحية: ${subDistrictName}`);
                      });
                    });
                  }}
                  fallback={() => (
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      <span className="h-2 w-2 bg-primary rounded-full animate-ping" />
                      جاري تحميل الخريطة التفصيلية...
                    </div>
                  )}
                />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}