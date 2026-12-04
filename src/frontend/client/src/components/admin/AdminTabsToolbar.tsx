import { Plus, MapPin, Map, UserCog, Building2, ShieldCheck, FileText, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AdminTabsToolbarProps {
  onAddRegion: () => void;
  onAddCity: () => void;
  onAddPlace: () => void;
  onAddHotel: () => void;
  onAddCarRental: () => void;
}

export function AdminTabsToolbar({ onAddRegion, onAddCity, onAddPlace, onAddHotel, onAddCarRental }: AdminTabsToolbarProps) {
  const { tr } = useLanguage();
  return (
    <div className="flex flex-col gap-3 border-b pb-3 xl:flex-row xl:items-center xl:justify-between">
      <TabsList className="grid h-auto w-full grid-cols-4 gap-1 xl:w-[920px] xl:grid-cols-8">
        <TabsTrigger value="regions" className="flex items-center gap-2"><Map className="h-4 w-4" /> {tr("المحافظات", "Regions")}</TabsTrigger>
        <TabsTrigger value="cities" className="flex items-center gap-2"><Building2 className="h-4 w-4" /> {tr("المدن", "Cities")}</TabsTrigger>
        <TabsTrigger value="places" className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {tr("الأماكن", "Places")}</TabsTrigger>
        <TabsTrigger value="hotels" className="flex items-center gap-2"><Building2 className="h-4 w-4" /> {tr("الفنادق", "Hotels")}</TabsTrigger>
        <TabsTrigger value="car-rentals" className="flex items-center gap-2"><Map className="h-4 w-4" /> {tr("السيارات", "Cars")}</TabsTrigger>
        <TabsTrigger value="users" className="flex items-center gap-2"><UserCog className="h-4 w-4" /> {tr("المستخدمون", "Users")}</TabsTrigger>
        <TabsTrigger value="site-content" className="flex items-center gap-2"><FileText className="h-4 w-4" /> {tr("المحتوى", "Content")}</TabsTrigger>
        <TabsTrigger value="reports" className="flex items-center gap-2"><Flag className="h-4 w-4" /> {tr("البلاغات", "Reports")}</TabsTrigger>
      </TabsList>

      <TabsContent value="regions" className="m-0"><Button size="sm" onClick={onAddRegion} className="gap-2"><Plus className="h-4 w-4" /> {tr("إضافة محافظة", "Add Region")}</Button></TabsContent>
      <TabsContent value="cities" className="m-0"><Button size="sm" onClick={onAddCity} className="gap-2"><Plus className="h-4 w-4" /> {tr("إضافة مدينة", "Add City")}</Button></TabsContent>
      <TabsContent value="places" className="m-0"><Button size="sm" onClick={onAddPlace} className="gap-2"><Plus className="h-4 w-4" /> {tr("إضافة مكان", "Add Place")}</Button></TabsContent>
      <TabsContent value="hotels" className="m-0"><Button size="sm" onClick={onAddHotel} className="gap-2"><Plus className="h-4 w-4" /> {tr("إضافة فندق", "Add Hotel")}</Button></TabsContent>
      <TabsContent value="car-rentals" className="m-0"><Button size="sm" onClick={onAddCarRental} className="gap-2"><Plus className="h-4 w-4" /> {tr("إضافة سيارة", "Add Car")}</Button></TabsContent>
      <TabsContent value="users" className="m-0"><div className="flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" /> {tr("إدارة المستخدمين", "User management")}</div></TabsContent>
    </div>
  );
}
