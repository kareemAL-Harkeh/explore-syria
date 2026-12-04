import { TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/LanguageContext";
import { Loader2, Edit, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import type { AdminTabProps } from "./AdminTabTypes";

export function HotelsTab({ adminData, openHotelModal }: AdminTabProps) {
  const { tr } = useLanguage();
  return (
    <TabsContent value="hotels">
            {adminData.isLoading ? (
              <Loader2 className="h-8 w-8 animate-spin mx-auto my-20 text-primary" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {adminData.hotels.map((hotel) => (
                  <Card key={hotel.id} className="border-muted/70">
                    <CardHeader className="p-5 pb-2 flex flex-row items-start justify-between">
                      <div>
                        <CardTitle className="text-lg font-bold">
                          {hotel.name}
                        </CardTitle>
                        <CardDescription
                          className="text-primary/80 text-xs"
                         
                        >
                          {hotel.nameArabic}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openHotelModal!("edit", hotel)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-5 pt-0 space-y-2 text-sm text-muted-foreground">
                      <p>{hotel.description}</p>
                      <p className="font-medium text-foreground">
                        ⭐ {hotel.starRating} / 5
                      </p>
                      <p>{hotel.address}</p>
                      <p>{hotel.phoneNumber}</p>
                      <p>{hotel.pricePerNight} {tr("ل.س / ليلة", "SYP / night")}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
  );
}
