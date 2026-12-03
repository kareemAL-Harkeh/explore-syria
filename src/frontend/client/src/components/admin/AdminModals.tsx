import React from "react";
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
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? "Create Hotel" : "Edit Hotel"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <Select
            value={form.cityId}
            onValueChange={(val) => setForm({ ...form, cityId: val })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select city" />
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
            placeholder="Hotel Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder="اسم الفندق بالعربي"
            value={form.nameArabic}
            onChange={(e) => setForm({ ...form, nameArabic: e.target.value })}
            required
            dir="rtl"
          />
          <Textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              type="number"
              min={1}
              max={5}
              placeholder="Star rating"
              value={form.starRating}
              onChange={(e) => setForm({ ...form, starRating: e.target.value })}
              required
            />
            <Input
              type="number"
              min={0}
              step="0.01"
              placeholder="Price per night"
              value={form.pricePerNight}
              onChange={(e) =>
                setForm({ ...form, pricePerNight: e.target.value })
              }
              required
            />
          </div>
          <Input
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
          />
          <Input
            placeholder="Phone number"
            value={form.phoneNumber}
            onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            required
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              type="number"
              step="0.000001"
              placeholder="Latitude"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              required
            />
            <Input
              type="number"
              step="0.000001"
              placeholder="Longitude"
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
              Save Hotel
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
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? "Create Car Rental" : "Edit Car Rental"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <Select
            value={form.cityId}
            onValueChange={(val) => setForm({ ...form, cityId: val })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select city" />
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
            placeholder="Company name"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            required
          />
          <Input
            placeholder="اسم الشركة بالعربي"
            value={form.companyNameArabic}
            onChange={(e) =>
              setForm({ ...form, companyNameArabic: e.target.value })
            }
            required
            dir="rtl"
          />
          <Textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              type="number"
              min={0}
              step="0.01"
              placeholder="Daily rate from"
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
              Driver option available
            </div>
          </div>
          <Input
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
          />
          <Input
            placeholder="Phone number"
            value={form.phoneNumber}
            onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            required
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              type="number"
              step="0.000001"
              placeholder="Latitude"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              required
            />
            <Input
              type="number"
              step="0.000001"
              placeholder="Longitude"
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
              Save Car Rental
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
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? "Create Territory Node" : "Edit Territory Node"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <Input
            placeholder="Western Identifier"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder="اسم المنطقة بالعربي"
            value={form.nameArabic}
            onChange={(e) => setForm({ ...form, nameArabic: e.target.value })}
            required
            dir="rtl"
          />
          <Textarea
            placeholder="Core Description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <Input
            placeholder="Node Highlights (Comma Separated)"
            value={form.highlights}
            onChange={(e) => setForm({ ...form, highlights: e.target.value })}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Region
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
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? "Create City" : "Edit City"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <Select
            value={form.regionId}
            onValueChange={(val) => setForm({ ...form, regionId: val })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Parent Region" />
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
            placeholder="City Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder="اسم المدينة بالعربي"
            value={form.nameArabic}
            onChange={(e) => setForm({ ...form, nameArabic: e.target.value })}
            required
            dir="rtl"
          />
          <Textarea
            placeholder="Description..."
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
              Save City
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

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? "Anchor Landmark Entity" : "Edit Landmark Entity"}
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
              <SelectValue placeholder="Assign Parent Region" />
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
                <SelectValue placeholder="Assign City (Optional)" />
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
            placeholder="Landmark Title"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder="اسم المكان بالعربي"
            value={form.nameArabic}
            onChange={(e) => setForm({ ...form, nameArabic: e.target.value })}
            required
            dir="rtl"
          />
          <Textarea
            placeholder="Description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />

          <Select
            value={form.category}
            onValueChange={(val) => setForm({ ...form, category: val })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="general">General Landmark</SelectItem>
              <SelectItem value="historical">
                Historical Citadel/Ruins
              </SelectItem>
              <SelectItem value="religious">Religious Site</SelectItem>
              <SelectItem value="nature">Nature & Views</SelectItem>
              <SelectItem value="museum">Museum</SelectItem>
            </SelectContent>
          </Select>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Place
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
