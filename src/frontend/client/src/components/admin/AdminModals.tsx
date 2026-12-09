import React from "react";
import { useLanguage } from "@/lib/LanguageContext";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { ImageUploadField } from "@/components/ImageUploadField";
import type { RegionDto, CityDto, PlaceDto } from "@/types/dtos";

interface HotelModalProps {
  open: boolean;
  mode: "add" | "edit";
  cities: CityDto[];
  form: {
    id: string;
    cityId: string;
    name: string;
    nameArabic: string;
    description: string;
    starRating: string;
    address: string;
    phoneNumber: string;
    pricePerNight: string;
    latitude: string;
    longitude: string;
    imageUrl: string;
  };
  setForm: React.Dispatch<React.SetStateAction<any>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isPending: boolean;
}

export function HotelModal({
  open,
  mode,
  cities,
  form,
  setForm,
  onClose,
  onSubmit,
  isPending,
}: HotelModalProps) {
  const { tr } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? tr("إضافة فندق", "Add hotel") : tr("تعديل فندق", "Edit hotel")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <Select
            value={form.cityId}
            onValueChange={(val) => setForm({ ...form, cityId: val })}
          >
            <SelectTrigger>
              <SelectValue placeholder={tr("اختر المدينة", "Select city")} />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city.id} value={city.id}>
                  {city.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder={tr("اسم الفندق (بالإنكليزية)", "Hotel name (English)")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder={tr("اسم الفندق بالعربي", "Hotel name (Arabic)")}
            value={form.nameArabic}
            onChange={(e) => setForm({ ...form, nameArabic: e.target.value })}
            required
           
          />
          <Textarea
            placeholder={tr("الوصف", "Description")}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              type="number"
              min={1}
              max={5}
              placeholder={tr("عدد النجوم", "Star rating")}
              value={form.starRating}
              onChange={(e) => setForm({ ...form, starRating: e.target.value })}
              required
            />
            <Input
              type="number"
              min={0}
              step="0.01"
              placeholder={tr("السعر لليلة", "Price per night")}
              value={form.pricePerNight}
              onChange={(e) =>
                setForm({ ...form, pricePerNight: e.target.value })
              }
              required
            />
          </div>
          <Input
            placeholder={tr("العنوان", "Address")}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
          />
          <Input
            placeholder={tr("رقم الهاتف", "Phone number")}
            value={form.phoneNumber}
            onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            required
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              type="number"
              step="0.000001"
              placeholder={tr("خط العرض", "Latitude")}
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              required
            />
            <Input
              type="number"
              step="0.000001"
              placeholder={tr("خط الطول", "Longitude")}
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold">{tr("صورة الفندق", "Hotel photo")}</p>
            <ImageUploadField kind="hotels" value={form.imageUrl} onChange={(url) => setForm({ ...form, imageUrl: url })} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {tr("حفظ الفندق", "Save Hotel")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface CarRentalModalProps {
  open: boolean;
  mode: "add" | "edit";
  cities: CityDto[];
  form: {
    id: string;
    cityId: string;
    companyName: string;
    companyNameArabic: string;
    description: string;
    address: string;
    phoneNumber: string;
    dailyRateStartingFrom: string;
    hasDriverOption: boolean;
    latitude: string;
    longitude: string;
  };
  setForm: React.Dispatch<React.SetStateAction<any>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isPending: boolean;
}

export function CarRentalModal({
  open,
  mode,
  cities,
  form,
  setForm,
  onClose,
  onSubmit,
  isPending,
}: CarRentalModalProps) {
  const { tr } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? tr("إضافة شركة تأجير", "Add car rental") : tr("تعديل شركة تأجير", "Edit car rental")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <Select
            value={form.cityId}
            onValueChange={(val) => setForm({ ...form, cityId: val })}
          >
            <SelectTrigger>
              <SelectValue placeholder={tr("اختر المدينة", "Select city")} />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city.id} value={city.id}>
                  {city.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder={tr("اسم الشركة (بالإنكليزية)", "Company name (English)")}
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            required
          />
          <Input
            placeholder={tr("اسم الشركة بالعربي", "Company name (Arabic)")}
            value={form.companyNameArabic}
            onChange={(e) =>
              setForm({ ...form, companyNameArabic: e.target.value })
            }
            required
           
          />
          <Textarea
            placeholder={tr("الوصف", "Description")}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              type="number"
              min={0}
              step="0.01"
              placeholder={tr("السعر اليومي ابتداءً من", "Daily rate from")}
              value={form.dailyRateStartingFrom}
              onChange={(e) =>
                setForm({ ...form, dailyRateStartingFrom: e.target.value })
              }
              required
            />
            <div className="flex items-center gap-2 rounded-md border p-3 text-sm">
              <input
                type="checkbox"
                checked={form.hasDriverOption}
                onChange={(e) =>
                  setForm({ ...form, hasDriverOption: e.target.checked })
                }
              />
              {tr("خيار السائق متاح", "Driver option available")}
            </div>
          </div>
          <Input
            placeholder={tr("العنوان", "Address")}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
          />
          <Input
            placeholder={tr("رقم الهاتف", "Phone number")}
            value={form.phoneNumber}
            onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            required
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              type="number"
              step="0.000001"
              placeholder={tr("خط العرض", "Latitude")}
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              required
            />
            <Input
              type="number"
              step="0.000001"
              placeholder={tr("خط الطول", "Longitude")}
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {tr("حفظ شركة التأجير", "Save Car Rental")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface RegionModalProps {
  open: boolean;
  mode: "add" | "edit";
  form: {
    id: string;
    name: string;
    nameArabic: string;
    description: string;
    highlights: string;
  };
  setForm: React.Dispatch<React.SetStateAction<any>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isPending: boolean;
}

export function RegionModal({
  open,
  mode,
  form,
  setForm,
  onClose,
  onSubmit,
  isPending,
}: RegionModalProps) {
  const { tr } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? tr("إضافة محافظة", "Add governorate") : tr("تعديل محافظة", "Edit governorate")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <Input
            placeholder={tr("اسم المحافظة (بالإنكليزية)", "Governorate name (English)")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder={tr("اسم المحافظة بالعربي", "Governorate name (Arabic)")}
            value={form.nameArabic}
            onChange={(e) => setForm({ ...form, nameArabic: e.target.value })}
            required
           
          />
          <Textarea
            placeholder={tr("وصف المحافظة...", "Governorate description...")}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <Input
            placeholder={tr("أبرز المعالم (مفصولة بفواصل)", "Highlights (comma separated)")}
            value={form.highlights}
            onChange={(e) => setForm({ ...form, highlights: e.target.value })}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {tr("حفظ المحافظة", "Save Region")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface CityModalProps {
  open: boolean;
  mode: "add" | "edit";
  regions: RegionDto[];
  form: {
    id: string;
    regionId: string;
    name: string;
    nameArabic: string;
    description: string;
  };
  setForm: React.Dispatch<React.SetStateAction<any>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isPending: boolean;
}

export function CityModal({
  open,
  mode,
  regions,
  form,
  setForm,
  onClose,
  onSubmit,
  isPending,
}: CityModalProps) {
  const { tr } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? tr("إضافة مدينة", "Add city") : tr("تعديل مدينة", "Edit city")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <Select
            value={form.regionId}
            onValueChange={(val) => setForm({ ...form, regionId: val })}
          >
            <SelectTrigger>
              <SelectValue placeholder={tr("اختر المحافظة", "Select governorate")} />
            </SelectTrigger>
            <SelectContent>
              {regions.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder={tr("اسم المدينة (بالإنكليزية)", "City name (English)")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder={tr("اسم المدينة بالعربي", "City name (Arabic)")}
            value={form.nameArabic}
            onChange={(e) => setForm({ ...form, nameArabic: e.target.value })}
            required
           
          />
          <Textarea
            placeholder={tr("الوصف...", "Description...")}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {tr("حفظ المدينة", "Save City")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface PlaceModalProps {
  open: boolean;
  mode: "add" | "edit";
  regions: RegionDto[];
  cities: CityDto[];
  form: {
    id: string;
    regionId: string;
    cityId: string;
    name: string;
    nameArabic: string;
    description: string;
    category: string;
    imageUrl: string;
    latitude: string;
    longitude: string;
  };
  setForm: React.Dispatch<React.SetStateAction<any>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isPending: boolean;
}

export function PlaceModal({
  open,
  mode,
  regions,
  cities,
  form,
  setForm,
  onClose,
  onSubmit,
  isPending,
}: PlaceModalProps) {
  const filteredCities = cities.filter((c) => c.regionId === form.regionId);

  const { tr } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? tr("إضافة مكان", "Add place") : tr("تعديل مكان", "Edit place")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <Select
            value={form.regionId}
            onValueChange={(val) =>
              setForm({ ...form, regionId: val, cityId: "none" })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder={tr("اختر المحافظة", "Select governorate")} />
            </SelectTrigger>
            <SelectContent>
              {regions.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {form.regionId && (
            <Select
              value={form.cityId}
              onValueChange={(val) => setForm({ ...form, cityId: val })}
            >
              <SelectTrigger>
                <SelectValue placeholder={tr("اختر المدينة (اختياري)", "Select city (optional)")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">-- None --</SelectItem>
                {filteredCities.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Input
            placeholder={tr("اسم المكان (بالإنكليزية)", "Place name (English)")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder={tr("اسم المكان بالعربي", "Place name (Arabic)")}
            value={form.nameArabic}
            onChange={(e) => setForm({ ...form, nameArabic: e.target.value })}
            required
           
          />
          <Textarea
            placeholder={tr("الوصف...", "Description...")}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />

          <Select
            value={form.category}
            onValueChange={(val) => setForm({ ...form, category: val })}
          >
            <SelectTrigger>
              <SelectValue placeholder={tr("التصنيف", "Category")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="general">{tr("وجهة عامة", "General landmark")}</SelectItem>
              <SelectItem value="historical">
                Historical Citadel/Ruins
              </SelectItem>
              <SelectItem value="religious">{tr("موقع ديني", "Religious site")}</SelectItem>
              <SelectItem value="nature">{tr("طبيعة ومناظر", "Nature & views")}</SelectItem>
              <SelectItem value="museum">{tr("متحف", "Museum")}</SelectItem>
            </SelectContent>
          </Select>

          <div className="grid gap-4 md:grid-cols-2">
            <Input
              type="number"
              step="0.000001"
              min={-90}
              max={90}
              placeholder={tr("خط العرض (اختياري)", "Latitude (optional)")}
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
            />
            <Input
              type="number"
              step="0.000001"
              min={-180}
              max={180}
              placeholder={tr("خط الطول (اختياري)", "Longitude (optional)")}
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold">{tr("صورة المكان", "Place photo")}</p>
            <ImageUploadField kind="places" value={form.imageUrl} onChange={(url) => setForm({ ...form, imageUrl: url })} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {tr("حفظ المكان", "Save Place")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
