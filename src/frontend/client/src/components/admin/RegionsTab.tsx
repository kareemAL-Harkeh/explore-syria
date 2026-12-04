import { TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/LanguageContext";
import { Loader2, Edit, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import type { AdminTabProps } from "./AdminTabTypes";

export function RegionsTab({ adminData, openRegionModal }: AdminTabProps) {
  const { tr } = useLanguage();
  return (
    <TabsContent value="regions">
            {adminData.isLoading ? (
              <Loader2 className="h-8 w-8 animate-spin mx-auto my-20 text-primary" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {adminData.regions.map((r) => (
                  <Card key={r.id} className="border-muted/70">
                    <CardHeader className="p-5 pb-3 flex flex-row items-start justify-between">
                      <div>
                        <CardTitle className="text-lg font-bold flex items-center gap-2">
                          {r.name}{" "}
                          <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                            {r.id}
                          </span>
                        </CardTitle>
                        <CardDescription
                          className="text-primary/80 font-medium text-xs"
                         
                        >
                          {r.nameArabic}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openRegionModal!("edit", r)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() =>
                            confirm(tr("حذف هذه المحافظة؟", "Delete region?")) &&
                            adminData.deleteRegion.mutate(r.id)
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-5 pt-0">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {r.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
  );
}
