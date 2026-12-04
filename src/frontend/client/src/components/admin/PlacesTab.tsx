import { TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/LanguageContext";
import { Loader2, Edit, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import type { AdminTabProps } from "./AdminTabTypes";

export function PlacesTab({ adminData, openPlaceModal, placeFilters, updatePlaceFilter, setPlaceFilters }: AdminTabProps) {
  const { tr } = useLanguage();
  return (
    <TabsContent value="places">
            <div className="mb-5 grid gap-3 rounded-lg border bg-card p-4 md:grid-cols-[2fr_1fr_1fr_1fr]">
              <div className="relative">
                <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  value={placeFilters!.searchTerm}
                  onChange={(event) =>
                    updatePlaceFilter!({ searchTerm: event.target.value })
                  }
                  placeholder={tr("ابحث بالاسم أو الوصف", "Search name, Arabic name, or description")}
                  className="pr-9"
                />
              </div>
              <Select
                value={placeFilters!.cityId || "all"}
                onValueChange={(value) =>
                  updatePlaceFilter!({ cityId: value === "all" ? "" : value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={tr("كل المدن", "All cities")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{tr("كل المدن", "All cities")}</SelectItem>
                  {adminData.cities.map((city) => (
                    <SelectItem key={city.id} value={city.id}>
                      {city.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={placeFilters!.category || "all"}
                onValueChange={(value) =>
                  updatePlaceFilter!({ category: value === "all" ? "" : value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={tr("كل التصنيفات", "All categories")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{tr("كل التصنيفات", "All categories")}</SelectItem>
                  <SelectItem value="historical">{tr("تاريخي", "Historical")}</SelectItem>
                  <SelectItem value="archaeological">{tr("أثري", "Archaeological")}</SelectItem>
                  <SelectItem value="nature">{tr("طبيعة", "Nature")}</SelectItem>
                  <SelectItem value="cultural">{tr("ثقافي", "Cultural")}</SelectItem>
                  <SelectItem value="religious">{tr("ديني", "Religious")}</SelectItem>
                  <SelectItem value="museum">{tr("متحف", "Museum")}</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={`${placeFilters!.sortBy}-${placeFilters!.sortOrder}`}
                onValueChange={(value) => {
                  const [sortBy, sortOrder] = value.split("-") as [
                    "name" | "category",
                    "asc" | "desc",
                  ];
                  updatePlaceFilter!({ sortBy, sortOrder });
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name-asc">Name: A-Z</SelectItem>
                  <SelectItem value="name-desc">Name: Z-A</SelectItem>
                  <SelectItem value="category-asc">Category: A-Z</SelectItem>
                  <SelectItem value="category-desc">Category: Z-A</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {adminData.placesIsLoading ? (
              <Loader2 className="h-8 w-8 animate-spin mx-auto my-20 text-primary" />
            ) : adminData.places.length === 0 ? (
              <p className="py-16 text-center text-muted-foreground">
                {tr("لا توجد أماكن مطابقة لهذه المرشحات.", "No places match these filters.")}
              </p>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  {adminData.places.map((p) => (
                    <Card key={p.id} className="border-muted/70">
                      <CardHeader className="p-5 pb-2 flex flex-row items-start justify-between">
                        <div>
                          <CardTitle className="text-lg font-bold">
                            {p.name}
                          </CardTitle>
                          <CardDescription
                            className="text-primary/80 text-xs"
                           
                          >
                            {p.nameArabic}
                          </CardDescription>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openPlaceModal!("edit", p)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() =>
                              confirm(tr("حذف هذا المكان؟", "Delete place?")) &&
                              adminData.deletePlace.mutate(p.id)
                            }
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="p-5 pt-0">
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {p.description}
                        </p>
                        <p className="mt-2 text-xs text-primary">
                          {p.category} {p.cityName ? `· ${p.cityName}` : ""}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                {adminData.placesPage &&
                  adminData.placesPage.totalPages > 1 && (
                    <div className="mt-6 flex items-center justify-center gap-4">
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() =>
                          setPlaceFilters!((current) => ({
                            ...current,
                            pageNumber: current.pageNumber - 1,
                          }))
                        }
                        disabled={!adminData.placesPage.hasPreviousPage}
                        aria-label={tr("الصفحة السابقة", "Previous page")}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        Page {adminData.placesPage.pageNumber} of{" "}
                        {adminData.placesPage.totalPages}
                      </span>
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() =>
                          setPlaceFilters!((current) => ({
                            ...current,
                            pageNumber: current.pageNumber + 1,
                          }))
                        }
                        disabled={!adminData.placesPage.hasNextPage}
                        aria-label={tr("الصفحة التالية", "Next page")}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
              </>
            )}
          </TabsContent>
  );
}
