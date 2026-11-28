import React, { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { jwtDecode } from "jwt-decode";
import {
  Plus,
  Edit,
  Trash2,
  MapPin,
  Map,
  AlertCircle,
  Loader2,
  UserCog,
  Building2,
  ShieldCheck,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

import { getToken, isAuthenticated } from "@/lib/auth";
import { useAdminData } from "@/hooks/useAdminData";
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

function getUserRole(): string | null {
  const token = getToken();
  if (!token) return null;
  try {
    const decoded: Record<string, any> = jwtDecode(token);
    return (
      decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
      decoded.role ||
      null
    );
  } catch {
    return null;
  }
}

export default function AdminPage() {
  const isAuth = isAuthenticated();
  const userRole = getUserRole();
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
      },
    });
    setPlaceModal({ open: false, mode: "add" });
  };

  const handleSaveHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminData.saveHotel.mutateAsync({
      cityId: hotelForm.cityId,
      data: {
        id: hotelForm.id,
        name: hotelForm.name,
        nameArabic: hotelForm.nameArabic || hotelForm.name,
        description: hotelForm.description,
        starRating: Number(hotelForm.starRating),
        address: hotelForm.address,
        phoneNumber: hotelForm.phoneNumber,
        pricePerNight: Number(hotelForm.pricePerNight),
        geoLocation: {
          latitude: Number(hotelForm.latitude),
          longitude: Number(hotelForm.longitude),
        },
      },
    });
    setHotelModal({ open: false, mode: "add" });
  };

  const handleSaveCarRental = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminData.saveCarRental.mutateAsync({
      cityId: carRentalForm.cityId,
      data: {
        id: carRentalForm.id,
        companyName: carRentalForm.companyName,
        companyNameArabic:
          carRentalForm.companyNameArabic || carRentalForm.companyName,
        description: carRentalForm.description,
        address: carRentalForm.address,
        phoneNumber: carRentalForm.phoneNumber,
        dailyRateStartingFrom: Number(carRentalForm.dailyRateStartingFrom),
        hasDriverOption: carRentalForm.hasDriverOption,
        geoLocation: {
          latitude: Number(carRentalForm.latitude),
          longitude: Number(carRentalForm.longitude),
        },
      },
    });
    setCarRentalModal({ open: false, mode: "add" });
  };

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
            Admin Access Required
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            You must be authenticated with administrator privileges to modify
            geographic assets and users.
          </p>
          <Button asChild className="mt-6 w-full">
            <Link href="/login">Go to Login Dashboard</Link>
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
              Control Panel
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage interactive map nodes, territorial data structures, and
              users.
            </p>
          </div>
        </div>

        <Tabs defaultValue="regions" className="space-y-6">
          <div className="flex items-center justify-between border-b pb-3">
            <TabsList className="grid grid-cols-6 w-[760px]">
              <TabsTrigger value="regions" className="flex items-center gap-2">
                <Map className="h-4 w-4" /> Regions
              </TabsTrigger>
              <TabsTrigger value="cities" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" /> Cities
              </TabsTrigger>
              <TabsTrigger value="places" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> Places
              </TabsTrigger>
              <TabsTrigger value="hotels" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" /> Hotels
              </TabsTrigger>
              <TabsTrigger
                value="car-rentals"
                className="flex items-center gap-2"
              >
                <Map className="h-4 w-4" /> Cars
              </TabsTrigger>
              <TabsTrigger value="users" className="flex items-center gap-2">
                <UserCog className="h-4 w-4" /> Users
              </TabsTrigger>
            </TabsList>

            <TabsContent value="regions" className="m-0">
              <Button
                size="sm"
                onClick={() => openRegionModal("add")}
                className="gap-2"
              >
                <Plus className="h-4 w-4" /> Add Region
              </Button>
            </TabsContent>
            <TabsContent value="cities" className="m-0">
              <Button
                size="sm"
                onClick={() => openCityModal("add")}
                className="gap-2"
              >
                <Plus className="h-4 w-4" /> Add City
              </Button>
            </TabsContent>
            <TabsContent value="places" className="m-0">
              <Button
                size="sm"
                onClick={() => openPlaceModal("add")}
                className="gap-2"
              >
                <Plus className="h-4 w-4" /> Add Place
              </Button>
            </TabsContent>
            <TabsContent value="hotels" className="m-0">
              <Button
                size="sm"
                onClick={() => openHotelModal("add")}
                className="gap-2"
              >
                <Plus className="h-4 w-4" /> Add Hotel
              </Button>
            </TabsContent>
            <TabsContent value="car-rentals" className="m-0">
              <Button
                size="sm"
                onClick={() => openCarRentalModal("add")}
                className="gap-2"
              >
                <Plus className="h-4 w-4" /> Add Car
              </Button>
            </TabsContent>
            <TabsContent value="users" className="m-0">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" /> User management
              </div>
            </TabsContent>
          </div>

          {/* Regions Tab */}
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
                          dir="rtl"
                        >
                          {r.nameArabic}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openRegionModal("edit", r)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() =>
                            confirm("Delete region?") &&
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

          {/* Cities Tab */}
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
                          dir="rtl"
                        >
                          {city.nameArabic}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openCityModal("edit", city)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() =>
                            confirm("Delete city?") &&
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

          {/* Places Tab */}
          <TabsContent value="places">
            <div className="mb-5 grid gap-3 rounded-lg border bg-card p-4 md:grid-cols-[2fr_1fr_1fr_1fr]">
              <div className="relative">
                <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  value={placeFilters.searchTerm}
                  onChange={(event) =>
                    updatePlaceFilter({ searchTerm: event.target.value })
                  }
                  placeholder="Search name, Arabic name, or description"
                  className="pr-9"
                />
              </div>
              <Select
                value={placeFilters.cityId || "all"}
                onValueChange={(value) =>
                  updatePlaceFilter({ cityId: value === "all" ? "" : value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="All cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All cities</SelectItem>
                  {adminData.cities.map((city) => (
                    <SelectItem key={city.id} value={city.id}>
                      {city.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={placeFilters.category || "all"}
                onValueChange={(value) =>
                  updatePlaceFilter({ category: value === "all" ? "" : value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  <SelectItem value="historical">Historical</SelectItem>
                  <SelectItem value="archaeological">Archaeological</SelectItem>
                  <SelectItem value="nature">Nature</SelectItem>
                  <SelectItem value="cultural">Cultural</SelectItem>
                  <SelectItem value="religious">Religious</SelectItem>
                  <SelectItem value="museum">Museum</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={`${placeFilters.sortBy}-${placeFilters.sortOrder}`}
                onValueChange={(value) => {
                  const [sortBy, sortOrder] = value.split("-") as [
                    "name" | "category",
                    "asc" | "desc",
                  ];
                  updatePlaceFilter({ sortBy, sortOrder });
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
                No places match these filters.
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
                            dir="rtl"
                          >
                            {p.nameArabic}
                          </CardDescription>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openPlaceModal("edit", p)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() =>
                              confirm("Delete place?") &&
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
                          setPlaceFilters((current) => ({
                            ...current,
                            pageNumber: current.pageNumber - 1,
                          }))
                        }
                        disabled={!adminData.placesPage.hasPreviousPage}
                        aria-label="Previous page"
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
                          setPlaceFilters((current) => ({
                            ...current,
                            pageNumber: current.pageNumber + 1,
                          }))
                        }
                        disabled={!adminData.placesPage.hasNextPage}
                        aria-label="Next page"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
              </>
            )}
          </TabsContent>

          {/* Hotels Tab */}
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
                          dir="rtl"
                        >
                          {hotel.nameArabic}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openHotelModal("edit", hotel)}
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
                      <p>{hotel.pricePerNight} SYP / night</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Car Rentals Tab */}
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
                          onClick={() => openCarRentalModal("edit", car)}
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

          {/* Users Tab */}
          <TabsContent value="users">
            {adminData.isLoading ? (
              <Loader2 className="h-8 w-8 animate-spin mx-auto my-20 text-primary" />
            ) : (
              <div className="grid gap-4">
                {adminData.users.map((user) => (
                  <Card key={user.id} className="border-muted/70">
                    <CardContent className="p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h3 className="font-semibold">
                          {user.fullName || user.username}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 md:min-w-[200px]">
                        <Select
                          value={user.userRole}
                          onValueChange={(role) =>
                            adminData.updateUserRole.mutate({
                              userId: user.id,
                              role,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="User">User</SelectItem>
                            <SelectItem value="Admin">Admin</SelectItem>
                            <SelectItem value="Influencer">
                              Influencer
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            confirm("Delete user?") &&
                            adminData.deleteUser.mutate(user.id)
                          }
                        >
                          Delete User
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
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
