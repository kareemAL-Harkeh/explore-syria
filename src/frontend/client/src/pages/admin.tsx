import React, { useState } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Edit,
  Trash2,
  AlertCircle,
  Loader2,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

import { useAuth } from "@/lib/auth";
import { useAdminData } from "@/hooks/useAdminData";
import { AdminDataError } from "@/components/admin/AdminDataError";
import { AdminTabsToolbar } from "@/components/admin/AdminTabsToolbar";
import { AdminSiteContent } from "@/components/admin/AdminSiteContent";
import { AdminReportsPanel } from "@/components/admin/AdminReportsPanel";
import { RegionsTab } from "@/components/admin/RegionsTab";
import { CitiesTab } from "@/components/admin/CitiesTab";
import { PlacesTab } from "@/components/admin/PlacesTab";
import { HotelsTab } from "@/components/admin/HotelsTab";
import { CarRentalsTab } from "@/components/admin/CarRentalsTab";
import { UsersTab } from "@/components/admin/UsersTab";

import {
  RegionModal,
  CityModal,
  PlaceModal,
  HotelModal,
  CarRentalModal,
} from "@/components/admin/AdminModals";
import type {
  RegionDto,
  CityDto,
  PlaceDto,
  HotelDto,
  CarRentalDto,
} from "@/types/dtos";

export default function AdminPage() {
  const { tr } = useLanguage();
  const { user, isAuthenticated: isAuth, loading: authLoading } = useAuth();
  const userRole = user?.role ?? null;
  const [placeFilters, setPlaceFilters] = useState({
    searchTerm: "",
    cityId: "",
    category: "",
    sortBy: "name" as "name" | "category",
    sortOrder: "asc" as "asc" | "desc",
    pageNumber: 1,
    pageSize: 10,
  });
  const adminData = useAdminData(placeFilters);

  const updatePlaceFilter = (changes: Partial<typeof placeFilters>) => {
    setPlaceFilters((current) => ({ ...current, ...changes, pageNumber: 1 }));
  };

  // Dialog States
  const [regionModal, setRegionModal] = useState<{
    open: boolean;
    mode: "add" | "edit";
    data?: RegionDto;
  }>({ open: false, mode: "add" });
  const [cityModal, setCityModal] = useState<{
    open: boolean;
    mode: "add" | "edit";
    data?: CityDto;
  }>({ open: false, mode: "add" });
  const [placeModal, setPlaceModal] = useState<{
    open: boolean;
    mode: "add" | "edit";
    data?: PlaceDto;
  }>({ open: false, mode: "add" });
  const [hotelModal, setHotelModal] = useState<{
    open: boolean;
    mode: "add" | "edit";
    data?: HotelDto;
  }>({ open: false, mode: "add" });
  const [carRentalModal, setCarRentalModal] = useState<{
    open: boolean;
    mode: "add" | "edit";
    data?: CarRentalDto;
  }>({ open: false, mode: "add" });

  // Form States
  const [regionForm, setRegionForm] = useState({
    id: "",
    name: "",
    nameArabic: "",
    description: "",
    highlights: "",
  });
  const [cityForm, setCityForm] = useState({
    id: "",
    regionId: "",
    name: "",
    nameArabic: "",
    description: "",
  });
  const [placeForm, setPlaceForm] = useState({
    id: "",
    regionId: "",
    cityId: "none",
    name: "",
    nameArabic: "",
    description: "",
    category: "general",
    imageUrl: "",
    latitude: "",
    longitude: "",
  });
  const [hotelForm, setHotelForm] = useState({
    id: "",
    cityId: "",
    name: "",
    nameArabic: "",
    description: "",
    starRating: "3",
    address: "",
    phoneNumber: "",
    pricePerNight: "",
    latitude: "",
    longitude: "",
    imageUrl: "",
  });
  const [carRentalForm, setCarRentalForm] = useState({
    id: "",
    cityId: "",
    companyName: "",
    companyNameArabic: "",
    description: "",
    address: "",
    phoneNumber: "",
    dailyRateStartingFrom: "",
    hasDriverOption: false,
    latitude: "",
    longitude: "",
  });

  // Open Handlers
  const openRegionModal = (mode: "add" | "edit", data?: RegionDto) => {
    setRegionForm({
      id: data?.id || "",
      name: data?.name || "",
      nameArabic: data?.nameArabic || "",
      description: data?.description || "",
      highlights: data?.highlights?.join(", ") || "",
    });
    setRegionModal({ open: true, mode, data });
  };

  const openCityModal = (mode: "add" | "edit", data?: CityDto) => {
    setCityForm({
      id: data?.id || "",
      regionId: data?.regionId || adminData.regions[0]?.id || "",
      name: data?.name || "",
      nameArabic: data?.nameArabic || "",
      description: data?.description || "",
    });
    setCityModal({ open: true, mode, data });
  };

  const openPlaceModal = (mode: "add" | "edit", data?: PlaceDto) => {
    setPlaceForm({
      id: data?.id || "",
      regionId:
        data?.regionId ||
        adminData.cities.find((c) => c.id === data?.cityId)?.regionId ||
        adminData.regions[0]?.id ||
        "",
      cityId: data?.cityId || "none",
      name: data?.name || "",
      nameArabic: data?.nameArabic || "",
      description: data?.description || "",
      category: data?.category || "general",
      imageUrl: data?.imageUrl || "",
      latitude: data?.latitude != null ? String(data.latitude) : "",
      longitude: data?.longitude != null ? String(data.longitude) : "",
    });
    setPlaceModal({ open: true, mode, data });
  };

  const openHotelModal = (mode: "add" | "edit", data?: HotelDto) => {
    setHotelForm({
      id: data?.id || "",
      cityId: data?.cityId || adminData.cities[0]?.id || "",
      name: data?.name || "",
      nameArabic: data?.nameArabic || "",
      description: data?.description || "",
      starRating: String(data?.starRating ?? 3),
      address: data?.address || "",
      phoneNumber: data?.phoneNumber || "",
      pricePerNight: String(data?.pricePerNight ?? ""),
      latitude: String(data?.geoLocation?.latitude ?? ""),
      longitude: String(data?.geoLocation?.longitude ?? ""),
      imageUrl: data?.imageUrl || "",
    });
    setHotelModal({ open: true, mode, data });
  };

  const openCarRentalModal = (mode: "add" | "edit", data?: CarRentalDto) => {
    setCarRentalForm({
      id: data?.id || "",
      cityId: data?.cityId || adminData.cities[0]?.id || "",
      companyName: data?.companyName || "",
      companyNameArabic: data?.companyNameArabic || "",
      description: data?.description || "",
      address: data?.address || "",
      phoneNumber: data?.phoneNumber || "",
      dailyRateStartingFrom: String(data?.dailyRateStartingFrom ?? ""),
      hasDriverOption: data?.hasDriverOption ?? false,
      latitude: String(data?.geoLocation?.latitude ?? ""),
      longitude: String(data?.geoLocation?.longitude ?? ""),
    });
    setCarRentalModal({ open: true, mode, data });
  };

  // Submit Handlers
  const handleSaveRegion = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId =
      regionModal.mode === "add"
        ? regionForm.name.toLowerCase().replace(/\s+/g, "-")
        : regionForm.id;
    await adminData.saveRegion.mutateAsync({
      id: regionModal.mode === "edit" ? targetId : undefined,
      data: {
        id: targetId,
        name: regionForm.name,
        nameArabic: regionForm.nameArabic || regionForm.name,
        description: regionForm.description,
        highlights: regionForm.highlights
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
    });
    setRegionModal({ open: false, mode: "add" });
  };

  const handleSaveCity = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId =
      cityModal.mode === "add"
        ? `${cityForm.regionId}-${cityForm.name.toLowerCase().replace(/\s+/g, "-")}`
        : cityForm.id;
    await adminData.saveCity.mutateAsync({
      id: cityModal.mode === "edit" ? targetId : undefined,
      data: {
        id: targetId,
        regionId: cityForm.regionId,
        name: cityForm.name,
        nameArabic: cityForm.nameArabic || cityForm.name,
        description: cityForm.description,
      },
    });
    setCityModal({ open: false, mode: "add" });
  };

  const handleSavePlace = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId =
      placeModal.mode === "add"
        ? `${placeForm.regionId}-${placeForm.name.toLowerCase().replace(/\s+/g, "-")}`
        : placeForm.id;
    await adminData.savePlace.mutateAsync({
      id: placeModal.mode === "edit" ? targetId : undefined,
      data: {
        id: targetId,
        regionId: placeForm.regionId,
        cityId: placeForm.cityId === "none" ? undefined : placeForm.cityId,
        name: placeForm.name,
        nameArabic: placeForm.nameArabic || placeForm.name,
        description: placeForm.description,
        category: placeForm.category,
        imageUrl: placeForm.imageUrl.trim() || null,
        latitude: placeForm.latitude.trim() === "" ? null : Number(placeForm.latitude),
        longitude: placeForm.longitude.trim() === "" ? null : Number(placeForm.longitude),
      },
    });
    setPlaceModal({ open: false, mode: "add" });
  };

  const handleSaveHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminData.saveHotel.mutateAsync({
      isEdit: hotelModal.mode === "edit",
      data: {
        id: hotelModal.mode === "edit" ? hotelForm.id : undefined,
        cityId: hotelForm.cityId,
        name: hotelForm.name,
        nameArabic: hotelForm.nameArabic || hotelForm.name,
        description: hotelForm.description,
        starRating: Number(hotelForm.starRating),
        address: hotelForm.address,
        phoneNumber: hotelForm.phoneNumber,
        pricePerNight: Number(hotelForm.pricePerNight),
        latitude: Number(hotelForm.latitude),
        longitude: Number(hotelForm.longitude),
        imageUrl: hotelForm.imageUrl.trim() || null,
      },
    });
    setHotelModal({ open: false, mode: "add" });
  };

  const handleSaveCarRental = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminData.saveCarRental.mutateAsync({
      isEdit: carRentalModal.mode === "edit",
      data: {
        id: carRentalModal.mode === "edit" ? carRentalForm.id : undefined,
        cityId: carRentalForm.cityId,
        companyName: carRentalForm.companyName,
        companyNameArabic: carRentalForm.companyNameArabic || carRentalForm.companyName,
        description: carRentalForm.description,
        address: carRentalForm.address,
        phoneNumber: carRentalForm.phoneNumber,
        dailyRateStartingFrom: Number(carRentalForm.dailyRateStartingFrom),
        hasDriverOption: carRentalForm.hasDriverOption,
        latitude: Number(carRentalForm.latitude),
        longitude: Number(carRentalForm.longitude),
      },
    });
    setCarRentalModal({ open: false, mode: "add" });
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!isAuth || userRole !== "Admin") {
    return (
      <div className="min-h-screen bg-slate-50/50 flex items-center justify-center p-4 dark:bg-zinc-950">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-xl text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-4">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {tr("يلزم صلاحية المسؤول", "Admin Access Required")}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {tr("يجب تسجيل الدخول بصلاحيات المسؤول لتعديل البيانات الجغرافية والمستخدمين.", "You must be signed in with administrator privileges to modify geographic data and users.")}
          </p>
          <Button asChild className="mt-6 w-full">
            <Link href="/login">{tr("الانتقال إلى تسجيل الدخول", "Go to login")}</Link>
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/40 dark:bg-zinc-950/40 py-10">
      <main className="container mx-auto px-4 max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              {tr("لوحة التحكم", "Control Panel")}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {tr("إدارة المحافظات والمدن والأماكن والفنادق والمستخدمين ومحتوى الموقع.", "Manage governorates, cities, places, hotels, users and site content.")}
            </p>
          </div>
        </div>

        {adminData.hasError && <AdminDataError onRetry={() => void adminData.refetchAll()} />}

        <Tabs defaultValue="regions" className="space-y-6">
          <AdminTabsToolbar
            onAddRegion={() => openRegionModal("add")}
            onAddCity={() => openCityModal("add")}
            onAddPlace={() => openPlaceModal("add")}
            onAddHotel={() => openHotelModal("add")}
            onAddCarRental={() => openCarRentalModal("add")}
          />

          {/* Regions Tab */}
          <RegionsTab adminData={adminData} openRegionModal={openRegionModal} />

          {/* Cities Tab */}
          <CitiesTab adminData={adminData} openCityModal={openCityModal} />

          {/* Places Tab */}
          <PlacesTab adminData={adminData} openPlaceModal={openPlaceModal} placeFilters={placeFilters} updatePlaceFilter={updatePlaceFilter} setPlaceFilters={setPlaceFilters} />

          {/* Hotels Tab */}
          <HotelsTab adminData={adminData} openHotelModal={openHotelModal} />

          {/* Car Rentals Tab */}
          <CarRentalsTab adminData={adminData} openCarRentalModal={openCarRentalModal} />

          <TabsContent value="site-content">
            <AdminSiteContent />
          </TabsContent>

          <TabsContent value="reports">
            <AdminReportsPanel />
          </TabsContent>

          {/* Users Tab */}
          <UsersTab adminData={adminData} />
        </Tabs>

        {/* Modals Component Placement */}
        <RegionModal
          open={regionModal.open}
          mode={regionModal.mode}
          form={regionForm}
          setForm={setRegionForm}
          onClose={() => setRegionModal({ open: false, mode: "add" })}
          onSubmit={handleSaveRegion}
          isPending={adminData.saveRegion.isPending}
        />
        <CityModal
          open={cityModal.open}
          mode={cityModal.mode}
          regions={adminData.regions}
          form={cityForm}
          setForm={setCityForm}
          onClose={() => setCityModal({ open: false, mode: "add" })}
          onSubmit={handleSaveCity}
          isPending={adminData.saveCity.isPending}
        />
        <PlaceModal
          open={placeModal.open}
          mode={placeModal.mode}
          regions={adminData.regions}
          cities={adminData.cities}
          form={placeForm}
          setForm={setPlaceForm}
          onClose={() => setPlaceModal({ open: false, mode: "add" })}
          onSubmit={handleSavePlace}
          isPending={adminData.savePlace.isPending}
        />
        <HotelModal
          open={hotelModal.open}
          mode={hotelModal.mode}
          cities={adminData.cities}
          form={hotelForm}
          setForm={setHotelForm}
          onClose={() => setHotelModal({ open: false, mode: "add" })}
          onSubmit={handleSaveHotel}
          isPending={adminData.saveHotel.isPending}
        />
        <CarRentalModal
          open={carRentalModal.open}
          mode={carRentalModal.mode}
          cities={adminData.cities}
          form={carRentalForm}
          setForm={setCarRentalForm}
          onClose={() => setCarRentalModal({ open: false, mode: "add" })}
          onSubmit={handleSaveCarRental}
          isPending={adminData.saveCarRental.isPending}
        />
      </main>
    </div>
  );
}
