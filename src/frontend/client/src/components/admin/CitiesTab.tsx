import { TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/LanguageContext";
import { Loader2, Edit, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import type { AdminTabProps } from "./AdminTabTypes";

export function CitiesTab({ adminData, openCityModal }: AdminTabProps) {
  const { tr } = useLanguage();
  return (
    <TabsContent value="cities">
            {adminData.isLoading ? (
              <Loader2 className="h-8 w-8 animate-spin mx-auto my-20 text-primary" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {adminData.cities.map((city) => (
                  <Card key={city.id} className="border-muted/70">
                    <CardHeader className="p-5 pb-2 flex flex-row items-start justify-between">
                      <div>
                        <CardTitle className="text-lg font-bold">
                          {city.name}
                        </CardTitle>
                        <CardDescription
                          className="text-primary/80 text-xs"
                         
                        >
                          {city.nameArabic}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openCityModal!("edit", city)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() =>
                            confirm(tr("حذف هذه المدينة؟", "Delete city?")) &&
                            adminData.deleteCity.mutate(city.id)
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-5 pt-0">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {city.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
  );
}
