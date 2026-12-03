import { TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Loader2, Edit, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import type { AdminTabProps } from "./AdminTabTypes";

export function CarRentalsTab({ adminData, openCarRentalModal }: AdminTabProps) {
  return (
    <TabsContent value="car-rentals">
            {adminData.isLoading ? (
              <Loader2 className="h-8 w-8 animate-spin mx-auto my-20 text-primary" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {adminData.carRentals.map((car) => (
                  <Card key={car.id} className="border-muted/70">
                    <CardHeader className="p-5 pb-2 flex flex-row items-start justify-between">
                      <div>
                        <CardTitle className="text-lg font-bold">
                          {car.companyName}
                        </CardTitle>
                        <CardDescription
                          className="text-primary/80 text-xs"
                          dir="rtl"
                        >
                          {car.companyNameArabic}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openCarRentalModal!("edit", car)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-5 pt-0 space-y-2 text-sm text-muted-foreground">
                      <p>{car.description}</p>
                      <p>{car.address}</p>
                      <p>{car.phoneNumber}</p>
                      <p>{car.dailyRateStartingFrom} SYP / day</p>
                      <p>
                        {car.hasDriverOption
                          ? "Includes driver option"
                          : "Self-drive only"}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
  );
}
