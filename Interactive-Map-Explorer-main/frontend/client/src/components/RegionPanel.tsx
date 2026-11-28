import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, Compass, Camera, History, Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ReactSVG } from "react-svg";

interface Region {
  id: string;
  name: string;
  nameArabic: string;
  description: string;
  imageUrl?: string | null;
  highlights: string[];
}

interface Place {
  id: string;
  name: string;
  nameArabic?: string | null;
  description: string;
  category: string;
}

interface RegionPanelProps {
  region: Region | null;
  places: Place[];
  isOpen: boolean;
  onClose: () => void;
  isLoading?: boolean;
}

const categoryIcons: Record<string, typeof MapPin> = {
  historical: History,
  nature: Compass,
  cultural: Camera,
  archaeological: MapPin,
};

const categoryColors: Record<string, string> = {
  historical:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  nature:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  cultural:
    "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300",
  archaeological:
    "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
};

export function RegionPanel({
  region,
  places,
  isOpen,
  onClose,
  isLoading,
}: RegionPanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
            data-testid="region-panel-backdrop"
          />
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-card border-l border-card-border shadow-2xl z-50 flex flex-col"
            data-testid="region-panel"
          >
            {/* الهيدر */}
            <div className="flex items-center justify-between p-4 border-b border-card-border">
              <div>
                {region ? (
                  <>
                    <h2 className="text-xl font-serif font-semibold text-foreground">
                      {region.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {region.nameArabic}
                    </p>
                  </>
                ) : (
                  <div className="space-y-2">
                    <div className="h-6 w-32 bg-muted animate-pulse rounded" />
                    <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                  </div>
                )}
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={onClose}
                data-testid="button-close-panel"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* محتوى البانيل القابل للتمرير */}
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-6">
                {isLoading ? (
                  <div className="space-y-4">
                    <div className="h-40 bg-muted animate-pulse rounded-md" />
                    <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                    <div className="h-4 bg-muted animate-pulse rounded w-1/2" />
                  </div>
                ) : region ? (
                  <>
                    {/* صورة المحافظة */}
                    {region.imageUrl && (
                      <div className="relative overflow-hidden rounded-md aspect-video bg-muted">
                        <img
                          src={region.imageUrl}
                          alt={region.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      </div>
                    )}

                    {/* معلومات عن المحافظة */}
                    <div className="space-y-2">
                      <h3
                        className="text-sm font-semibold text-foreground flex items-center gap-2"
                        data-testid="text-about-heading"
                      >
                        <Compass className="h-4 w-4 text-primary" />
                        About This Region
                      </h3>
                      <p
                        className="text-sm text-muted-foreground leading-relaxed"
                        data-testid="text-region-description"
                      >
                        {region.description}
                      </p>
                    </div>

                    {/* 🌟 قسم الخريطة الإدارية (النواحي) مدمج ومُنسّق مباشرة هنا */}
                    <div className="space-y-3 pt-2 border-t border-border/60">
                      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <Map className="h-4 w-4 text-primary" />
                        التقسيم الإداري والنواحي
                      </h3>

                      <div className="relative w-full h-[280px] bg-muted/30 rounded-xl border border-border/80 p-3 flex items-center justify-center overflow-hidden group">
                        <ReactSVG
                          src={`/assets/maps/${region.id}.svg`}
                          className="w-full h-full flex items-center justify-center"
                          beforeInjection={(svg) => {
                            // إعداد الـ SVG ليكون متجاوباً تماماً مع أبعاد الحاوية
                            svg.setAttribute(
                              "style",
                              "width: 100%; height: 100%; max-height: 260px;",
                            );

                            // إنشاء مجموعة <g> مخصصة للنصوص لضمان بقائها فوق الـ paths دائماً
                            const textGroup = document.createElementNS(
                              "http://www.w3.org/2000/svg",
                              "g",
                            );
                            textGroup.setAttribute(
                              "id",
                              "inline-sub-district-labels",
                            );
                            svg.appendChild(textGroup);

                            const paths = svg.querySelectorAll("path");
                            paths.forEach((path) => {
                              // إزالة أي تنسيقات مدمجة لعدم تضارب الكلاسات الجديدة
                              path.removeAttribute("fill");
                              path.removeAttribute("stroke");

                              // 🎨 جعل الألوان أغمق وأوضح بكثير لتناسب البانيل الجانبي
                              path.classList.add(
                                "fill-muted-foreground/45", // تغميق لون المساحة الأساسي
                                "stroke-card", // حدود نظيفة بلون بطاقة النظام لتبايُن ممتاز
                                "stroke-[1.5]", // سماكة الخطوط الفاصلة
                                "hover:fill-primary/65", // الـ Hover أغمق وأعمق عند تمرير الماوس
                                "transition-all",
                                "duration-200",
                                "cursor-pointer",
                              );

                              // جلب اسم الناحية
                              const subDistrictName =
                                path.getAttribute("name") ||
                                path.id ||
                                "ناحية فرعية";

                              // 📝 حساب مركز الناحية الجغرافية وحقن النص
                              setTimeout(() => {
                                try {
                                  const bbox = (
                                    path as SVGGraphicsElement
                                  ).getBBox();
                                  if (bbox.width > 0 && bbox.height > 0) {
                                    const x = bbox.x + bbox.width / 2;
                                    const y = bbox.y + bbox.height / 2;

                                    const textElement =
                                      document.createElementNS(
                                        "http://www.w3.org/2000/svg",
                                        "text",
                                      );
                                    textElement.setAttribute("x", x.toString());
                                    textElement.setAttribute("y", y.toString());
                                    textElement.setAttribute(
                                      "text-anchor",
                                      "middle",
                                    );
                                    textElement.setAttribute(
                                      "dominant-baseline",
                                      "central",
                                    );

                                    // تنسيق الخط مع تأثير ظل ليكون مقروءاً في الـ Dark والـ Light Mode
                                    textElement.setAttribute(
                                      "class",
                                      "text-[9px] font-semibold fill-foreground pointer-events-none select-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] dark:drop-shadow-[0_1px_2px_rgba(255,255,255,0.4)]",
                                    );
                                    textElement.textContent = subDistrictName;

                                    textGroup.appendChild(textElement);
                                  }
                                } catch (e) {
                                  // تخطي أي استثناءات أثناء استقرار الـ DOM
                                }
                              }, 50);

                              // حدث النقر على الناحية
                              path.addEventListener("click", () => {
                                alert(`تم اختيار ناحية: ${subDistrictName}`);
                              });
                            });
                          }}
                          fallback={() => (
                            <div className="text-xs text-muted-foreground flex items-center gap-2 animate-pulse">
                              <div className="h-2 w-2 bg-primary rounded-full" />
                              جاري تحميل الخريطة الإدارية...
                            </div>
                          )}
                        />
                      </div>
                    </div>

                    {/* الـ Highlights */}
                    {region.highlights && region.highlights.length > 0 && (
                      <div className="pt-2 border-t border-border/60">
                        <h3
                          className="text-sm font-semibold text-foreground mb-3"
                          data-testid="text-highlights-heading"
                        >
                          Highlights
                        </h3>
                        <div
                          className="flex flex-wrap gap-2"
                          data-testid="highlights-container"
                        >
                          {region.highlights.map(
                            (highlight: string, index: number) => (
                              <Badge
                                key={index}
                                variant="secondary"
                                className="text-xs"
                                data-testid={`badge-highlight-${index}`}
                              >
                                {highlight}
                              </Badge>
                            ),
                          )}
                        </div>
                      </div>
                    )}

                    {/* الأماكن السياحية للزيارة */}
                    {places.length > 0 && (
                      <div className="pt-2 border-t border-border/60">
                        <h3
                          className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2"
                          data-testid="text-places-heading"
                        >
                          <MapPin className="h-4 w-4 text-primary" />
                          Places to Visit
                        </h3>
                        <div className="space-y-3">
                          {places.map((place) => {
                            const IconComponent =
                              categoryIcons[place.category] || MapPin;
                            const colorClass =
                              categoryColors[place.category] ||
                              categoryColors.historical;

                            return (
                              <motion.div
                                key={place.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-3 bg-muted/50 rounded-md border border-border hover-elevate cursor-pointer"
                                data-testid={`place-card-${place.id}`}
                              >
                                <div className="flex items-start gap-3">
                                  <div
                                    className={`p-2 rounded-md ${colorClass}`}
                                  >
                                    <IconComponent className="h-4 w-4" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h4 className="font-medium text-sm text-foreground truncate">
                                        {place.name}
                                      </h4>
                                      {place.nameArabic && (
                                        <span className="text-xs text-muted-foreground">
                                          {place.nameArabic}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-2">
                                      {place.description}
                                    </p>
                                    <Badge
                                      variant="outline"
                                      className="mt-2 text-xs capitalize"
                                    >
                                      {place.category}
                                    </Badge>
                                  </div>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            </ScrollArea>

            {/* الفوتر */}
            <div className="p-4 border-t border-card-border bg-card">
              {region ? (
                <Button
                  asChild
                  className="w-full"
                  variant="default"
                  data-testid="button-view-details"
                >
                  <Link href={`/regions/${region.id}`}>View Details</Link>
                </Button>
              ) : (
                <Button className="w-full" variant="default" disabled>
                  View Details
                </Button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
