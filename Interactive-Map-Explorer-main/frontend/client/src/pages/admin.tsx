import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { jwtDecode } from "jwt-decode";
import {
  Plus,
  Edit,
  Trash2,
  MapPin,
  Map,
  AlertCircle,
  Layers,
  Loader2,
  Languages,
  FileText,
  Tag,
  ShieldCheck,
  UserCog,
  Building2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { fetchWithAuth, useAuth } from "@/lib/auth";
import type { Region, Place, City } from "@shared/schema";

// API Fetching Functions
async function fetchRegions(): Promise<Region[]> {
  const res = await fetchWithAuth("/api/regions");
  if (!res.ok) throw new Error("Failed to fetch regions");
  return res.json();
}

async function fetchPlaces(): Promise<Place[]> {
  const res = await fetchWithAuth("/api/places");
  if (!res.ok) throw new Error("Failed to fetch places");
  return res.json();
}

async function fetchCities(): Promise<City[]> {
  const res = await fetchWithAuth("/api/cities");
  if (!res.ok) throw new Error("Failed to fetch cities");
  return res.json();
}

type AdminUser = {
  id: string;
  username: string;
  fullName: string;
  email: string;
  address: string;
  role: string;
  createdAt: string;
};

async function fetchUsers(): Promise<AdminUser[]> {
  const res = await fetchWithAuth("/api/admin/users");
  if (!res.ok) throw new Error("Failed to fetch users");
  return res.json();
}

export default function Admin() {
  const { isAuthenticated, token } = useAuth();
  const qc = useQueryClient();

  let userRole: string | null = null;
  if (isAuthenticated && token) {
    try {
      const decoded: any = jwtDecode(token);
      userRole =
        decoded[
          "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
        ] ||
        decoded.role ||
        null;
    } catch {
      userRole = null;
    }
  }

  // Queries
  const { data: regions = [], isLoading: regionsLoading } = useQuery({
    queryKey: ["/api/regions"],
    queryFn: fetchRegions,
  });
  const { data: places = [], isLoading: placesLoading } = useQuery({
    queryKey: ["/api/places"],
    queryFn: fetchPlaces,
  });
  const { data: cities = [], isLoading: citiesLoading } = useQuery({
    queryKey: ["/api/cities"],
    queryFn: fetchCities,
  });
  const {
    data: users = [],
    isLoading: usersLoading,
    refetch: refetchUsers,
  } = useQuery({ queryKey: ["/api/admin/users"], queryFn: fetchUsers });

  // UI States for Modals
  const [regionModal, setRegionModal] = useState<{
    open: boolean;
    mode: "add" | "edit";
    data?: Partial<Region>;
  }>({ open: false, mode: "add" });
  const [placeModal, setPlaceModal] = useState<{
    open: boolean;
    mode: "add" | "edit";
    data?: Partial<Place>;
  }>({ open: false, mode: "add" });
  const [cityModal, setCityModal] = useState<{
    open: boolean;
    mode: "add" | "edit";
    data?: Partial<City>;
  }>({ open: false, mode: "add" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userActionLoading, setUserActionLoading] = useState<string | null>(
    null,
  );

  // Form Field States
  const [regionForm, setRegionForm] = useState({
    id: "",
    name: "",
    nameArabic: "",
    description: "",
    highlights: "",
  });
  const [placeForm, setPlaceForm] = useState({
    id: "",
    regionId: "",
    cityId: "",
    name: "",
    nameArabic: "",
    description: "",
    category: "general",
  });
  const [cityForm, setCityForm] = useState({
    id: "",
    regionId: "",
    name: "",
    nameArabic: "",
    description: "",
  });

  // Open Region Modal Handler
  const openRegionModal = (mode: "add" | "edit", data?: Region) => {
    if (mode === "edit" && data) {
      setRegionForm({
        id: data.id,
        name: data.name,
        nameArabic: data.nameArabic || "",
        description: data.description || "",
        highlights: data.highlights?.join(", ") || "",
      });
    } else {
      setRegionForm({
        id: "",
        name: "",
        nameArabic: "",
        description: "",
        highlights: "",
      });
    }
    setRegionModal({ open: true, mode, data });
  };

  // Open Place Modal Handler
  const openPlaceModal = (mode: "add" | "edit", data?: Place) => {
    if (mode === "edit" && data) {
      setPlaceForm({
        id: data.id,
        regionId: data.regionId,
        cityId: (data as any).cityId || "",
        name: data.name,
        nameArabic: data.nameArabic || "",
        description: data.description || "",
        category: data.category || "general",
      });
    } else {
      setPlaceForm({
        id: "",
        regionId: regions[0]?.id || "",
        cityId: "",
        name: "",
        nameArabic: "",
        description: "",
        category: "general",
      });
    }
    setPlaceModal({ open: true, mode, data });
  };

  const openCityModal = (mode: "add" | "edit", data?: City) => {
    if (mode === "edit" && data) {
      setCityForm({
        id: data.id,
        regionId: data.regionId,
        name: data.name,
        nameArabic: data.nameArabic || "",
        description: data.description || "",
      });
    } else {
      setCityForm({
        id: "",
        regionId: regions[0]?.id || "",
        name: "",
        nameArabic: "",
        description: "",
      });
    }
    setCityModal({ open: true, mode, data });
  };

  // Actions: Delete
  const doDeleteRegion = async (id: string) => {
    if (
      !confirm(
        "Are you absolutely sure you want to delete this region? All associated places might be affected.",
      )
    )
      return;
    await fetchWithAuth(`/api/regions/${id}`, { method: "DELETE" });
    qc.invalidateQueries({ queryKey: ["/api/regions"] });
  };

  const doDeletePlace = async (id: string) => {
    if (!confirm("Are you sure you want to delete this place?")) return;
    await fetchWithAuth(`/api/places/${id}`, { method: "DELETE" });
    qc.invalidateQueries({ queryKey: ["/api/places"] });
  };

  const doDeleteCity = async (id: string) => {
    if (!confirm("Are you sure you want to delete this city?")) return;
    await fetchWithAuth(`/api/cities/${id}`, { method: "DELETE" });
    qc.invalidateQueries({ queryKey: ["/api/cities"] });
  };

  const handleUserRoleChange = async (userId: string, role: string) => {
    setUserActionLoading(userId);
    try {
      await fetchWithAuth(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      await refetchUsers();
    } finally {
      setUserActionLoading(null);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    setUserActionLoading(userId);
    try {
      await fetchWithAuth(`/api/admin/users/${userId}`, { method: "DELETE" });
      await refetchUsers();
    } finally {
      setUserActionLoading(null);
    }
  };

  // Actions: Save Region (Add/Edit)
  const handleSaveRegion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regionForm.name) return;

    setIsSubmitting(true);
    const targetId =
      regionModal.mode === "add"
        ? regionForm.name.toLowerCase().replace(/\s+/g, "-")
        : regionForm.id;

    const payload = {
      id: targetId,
      name: regionForm.name,
      nameArabic: regionForm.nameArabic || regionForm.name,
      description: regionForm.description,
      highlights: regionForm.highlights
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const url =
      regionModal.mode === "add" ? `/api/regions` : `/api/regions/${targetId}`;
    const method = regionModal.mode === "add" ? "POST" : "PUT";

    await fetchWithAuth(url, { method, body: JSON.stringify(payload) });
    qc.invalidateQueries({ queryKey: ["/api/regions"] });
    setIsSubmitting(false);
    setRegionModal({ open: false, mode: "add" });
  };

  // Actions: Save Place (Add/Edit)
  const handleSavePlace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeForm.name || !placeForm.regionId) return;

    setIsSubmitting(true);
    const targetId =
      placeModal.mode === "add"
        ? `${placeForm.regionId}-${placeForm.name.toLowerCase().replace(/\s+/g, "-")}`
        : placeForm.id;

    const payload = {
      id: targetId,
      regionId: placeForm.regionId,
      cityId: placeForm.cityId || undefined,
      name: placeForm.name,
      nameArabic: placeForm.nameArabic || placeForm.name,
      description: placeForm.description,
      category: placeForm.category,
    };

    const url =
      placeModal.mode === "add" ? `/api/places` : `/api/places/${targetId}`;
    const method = placeModal.mode === "add" ? "POST" : "PUT";

    await fetchWithAuth(url, { method, body: JSON.stringify(payload) });
    qc.invalidateQueries({ queryKey: ["/api/places"] });
    setIsSubmitting(false);
    setPlaceModal({ open: false, mode: "add" });
  };

  const handleSaveCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityForm.name || !cityForm.regionId) return;

    setIsSubmitting(true);
    const targetId =
      cityModal.mode === "add"
        ? `${cityForm.regionId}-${cityForm.name.toLowerCase().replace(/\s+/g, "-")}`
        : cityForm.id;

    const payload = {
      id: targetId,
      regionId: cityForm.regionId,
      name: cityForm.name,
      nameArabic: cityForm.nameArabic || cityForm.name,
      description: cityForm.description,
    };

    const url =
      cityModal.mode === "add" ? `/api/cities` : `/api/cities/${targetId}`;
    const method = cityModal.mode === "add" ? "POST" : "PUT";

    await fetchWithAuth(url, { method, body: JSON.stringify(payload) });
    qc.invalidateQueries({ queryKey: ["/api/cities"] });
    setIsSubmitting(false);
    setCityModal({ open: false, mode: "add" });
  };

  // Guard: Unauthorized Access
  if (!isAuthenticated || userRole !== "Admin") {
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
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Admin Access Required
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            You must be authenticated with administrator privileges to modify
            regions, cities, configurations, and geographic assets.
          </p>
          <Button asChild className="mt-6 w-full shadow-lg shadow-primary/20">
            <Link href="/login">Go to Login Dashboard</Link>
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/40 dark:bg-zinc-950/40 py-10">
      <main className="container mx-auto px-4 max-w-6xl">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Control Panel
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage interactive map nodes, territorial data structures, and
              point-of-interest entities.
            </p>
          </div>
        </div>

        {/* Dynamic Tabs Engine */}
        <Tabs defaultValue="regions" className="space-y-6">
          <div className="flex items-center justify-between border-b pb-3">
            <TabsList className="grid grid-cols-4 w-[560px]">
              <TabsTrigger value="regions" className="flex items-center gap-2">
                <Map className="h-4 w-4" /> Regions
              </TabsTrigger>
              <TabsTrigger value="cities" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" /> Cities
              </TabsTrigger>
              <TabsTrigger value="places" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> Places
              </TabsTrigger>
              <TabsTrigger value="users" className="flex items-center gap-2">
                <UserCog className="h-4 w-4" /> Users
              </TabsTrigger>
            </TabsList>

            <TabsContent value="regions" className="m-0">
              <Button
                size="sm"
                onClick={() => openRegionModal("add")}
                className="gap-2 shadow-sm"
              >
                <Plus className="h-4 w-4" /> Add Region
              </Button>
            </TabsContent>
            <TabsContent value="cities" className="m-0">
              <Button
                size="sm"
                onClick={() => openCityModal("add")}
                className="gap-2 shadow-sm"
              >
                <Plus className="h-4 w-4" /> Add City
              </Button>
            </TabsContent>
            <TabsContent value="places" className="m-0">
              <Button
                size="sm"
                onClick={() => openPlaceModal("add")}
                className="gap-2 shadow-sm"
              >
                <Plus className="h-4 w-4" /> Add Place
              </Button>
            </TabsContent>
            <TabsContent value="users" className="m-0">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" /> Admin-only user
                management
              </div>
            </TabsContent>
          </div>

          {/* Regions Tab Content */}
          <TabsContent value="regions" className="outline-none">
            {regionsLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <motion.div layout className="grid gap-4 sm:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {regions.map((r) => (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card className="overflow-hidden hover:shadow-md transition-all group border-muted/70">
                        <CardHeader className="p-5 pb-3 flex flex-row items-start justify-between gap-4 space-y-0">
                          <div className="space-y-1">
                            <CardTitle className="text-lg font-bold flex items-center gap-2">
                              {r.name}
                              <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                                {r.id}
                              </span>
                            </CardTitle>
                            <CardDescription
                              className="text-primary/80 font-medium text-xs font-sans"
                              dir="rtl"
                            >
                              {r.nameArabic}
                            </CardDescription>
                          </div>
                          <div className="flex gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => openRegionModal("edit", r)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => doDeleteRegion(r.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="p-5 pt-0">
                          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-3">
                            {r.description}
                          </p>
                          {r.highlights && r.highlights.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {r.highlights.map((h, idx) => (
                                <span
                                  key={idx}
                                  className="text-[11px] bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-2 py-0.5 rounded-full font-medium"
                                >
                                  {h}
                                </span>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </TabsContent>

          {/* Cities Tab Content */}
          <TabsContent value="cities" className="outline-none">
            {citiesLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <motion.div layout className="grid gap-4 sm:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {cities.map((city) => (
                    <motion.div
                      key={city.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card className="overflow-hidden hover:shadow-md transition-all group border-muted/70">
                        <CardHeader className="p-5 pb-2 flex flex-row items-start justify-between gap-4 space-y-0">
                          <div className="space-y-1">
                            <CardTitle className="text-lg font-bold flex items-center gap-2">
                              {city.name}
                              <span className="text-[10px] font-normal uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded">
                                City
                              </span>
                            </CardTitle>
                            <CardDescription
                              className="text-primary/80 font-medium text-xs font-sans"
                              dir="rtl"
                            >
                              {city.nameArabic}
                            </CardDescription>
                          </div>
                          <div className="flex gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => openCityModal("edit", city)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => doDeleteCity(city.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="p-5 pt-0 text-sm">
                          <p className="text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                            {city.description}
                          </p>
                          <div className="flex items-center text-xs text-slate-400 font-medium border-t pt-2.5 mt-2">
                            <Map className="h-3.5 w-3.5 mr-1 text-primary/70" />
                            <span className="text-foreground/70">
                              Parent Region:
                            </span>
                            <span className="ml-1.5 font-mono text-primary font-semibold bg-primary/5 px-1.5 py-0.5 rounded">
                              {city.regionId}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </TabsContent>

          {/* Places Tab Content */}
          <TabsContent value="places" className="outline-none">
            {placesLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <motion.div layout className="grid gap-4 sm:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {places.map((p) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card className="overflow-hidden hover:shadow-md transition-all group border-muted/70">
                        <CardHeader className="p-5 pb-2 flex flex-row items-start justify-between gap-4 space-y-0">
                          <div className="space-y-1">
                            <CardTitle className="text-lg font-bold flex items-center gap-2">
                              {p.name}
                              <span className="text-[10px] font-normal uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded">
                                {p.category}
                              </span>
                            </CardTitle>
                            <CardDescription
                              className="text-primary/80 font-medium text-xs font-sans"
                              dir="rtl"
                            >
                              {p.nameArabic}
                            </CardDescription>
                          </div>
                          <div className="flex gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => openPlaceModal("edit", p)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => doDeletePlace(p.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="p-5 pt-0 text-sm">
                          <p className="text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                            {p.description}
                          </p>
                          <div className="flex items-center text-xs text-slate-400 font-medium border-t pt-2.5 mt-2">
                            <Layers className="h-3.5 w-3.5 mr-1 text-primary/70" />
                            <span className="text-foreground/70">
                              Parent Region Key:
                            </span>
                            <span className="ml-1.5 font-mono text-primary font-semibold bg-primary/5 px-1.5 py-0.5 rounded">
                              {p.regionId}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </TabsContent>

          <TabsContent value="users" className="outline-none">
            {usersLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid gap-4">
                {users.map((user) => (
                  <Card key={user.id} className="border-muted/70">
                    <CardContent className="p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">
                            {user.fullName || user.username}
                          </h3>
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                            {user.role}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {user.email}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {user.address || "No address provided"}
                        </p>
                        <p className="text-xs text-slate-400">
                          Created:{" "}
                          {new Date(user.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2 md:min-w-[260px]">
                        <Select
                          value={user.role}
                          onValueChange={(value) =>
                            handleUserRoleChange(user.id, value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select role" />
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
                          onClick={() => handleDeleteUser(user.id)}
                          disabled={userActionLoading === user.id}
                        >
                          {userActionLoading === user.id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="mr-2 h-4 w-4" />
                          )}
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

        {/* ==================== REGION DIALOG MODAL ==================== */}
        <Dialog
          open={regionModal.open}
          onOpenChange={(v) =>
            !v && setRegionModal({ ...regionModal, open: false })
          }
        >
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Map className="h-5 w-5 text-primary" />
                {regionModal.mode === "add"
                  ? "Create Territory Node"
                  : "Edit Territory Node"}
              </DialogTitle>
              <DialogDescription>
                Populate standard fields below. Keys are computed fluidly on
                generation.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveRegion} className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold flex items-center gap-1">
                    <FileText className="h-3 w-3" /> Western Identifier
                  </label>
                  <Input
                    placeholder="e.g. Damascus"
                    value={regionForm.name}
                    onChange={(e) =>
                      setRegionForm({ ...regionForm, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold flex items-center gap-1">
                    <Languages className="h-3 w-3" /> Arabic Identifier
                  </label>
                  <Input
                    placeholder="مثال: دمشق"
                    value={regionForm.nameArabic}
                    onChange={(e) =>
                      setRegionForm({
                        ...regionForm,
                        nameArabic: e.target.value,
                      })
                    }
                    required
                    dir="rtl"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold flex items-center gap-1">
                  <FileText className="h-3 w-3" /> Core Description
                </label>
                <Textarea
                  rows={3}
                  placeholder="Provide extensive description of historical/geographic node metadata..."
                  value={regionForm.description}
                  onChange={(e) =>
                    setRegionForm({
                      ...regionForm,
                      description: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold flex items-center gap-1">
                  <Tag className="h-3 w-3" /> Node Highlights (Comma Separated)
                </label>
                <Input
                  placeholder="Umayyad Mosque, Citadel, Straight Street"
                  value={regionForm.highlights}
                  onChange={(e) =>
                    setRegionForm({ ...regionForm, highlights: e.target.value })
                  }
                />
              </div>
              <DialogFooter className="pt-4 border-t gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRegionModal({ open: false, mode: "add" })}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {regionModal.mode === "add"
                    ? "Commit Node"
                    : "Update Structural Changes"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* ==================== CITY DIALOG MODAL ==================== */}
        <Dialog
          open={cityModal.open}
          onOpenChange={(v) =>
            !v && setCityModal({ ...cityModal, open: false })
          }
        >
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Building2 className="h-5 w-5 text-primary" />
                {cityModal.mode === "add" ? "Create City" : "Edit City"}
              </DialogTitle>
              <DialogDescription>
                Add or update a city linked to a parent region.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveCity} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold flex items-center gap-1">
                  <Map className="h-3 w-3" /> Assign Parent Region
                </label>
                <Select
                  value={cityForm.regionId}
                  onValueChange={(val) =>
                    setCityForm({ ...cityForm, regionId: val })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select parent region" />
                  </SelectTrigger>
                  <SelectContent>
                    {regions.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name} ({r.id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold flex items-center gap-1">
                    <FileText className="h-3 w-3" /> City Name
                  </label>
                  <Input
                    placeholder="e.g. Damascus"
                    value={cityForm.name}
                    onChange={(e) =>
                      setCityForm({ ...cityForm, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold flex items-center gap-1">
                    <Languages className="h-3 w-3" /> Arabic City Name
                  </label>
                  <Input
                    placeholder="مثال: دمشق"
                    value={cityForm.nameArabic}
                    onChange={(e) =>
                      setCityForm({ ...cityForm, nameArabic: e.target.value })
                    }
                    required
                    dir="rtl"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold flex items-center gap-1">
                  <FileText className="h-3 w-3" /> Description
                </label>
                <Textarea
                  rows={3}
                  placeholder="Write the city description..."
                  value={cityForm.description}
                  onChange={(e) =>
                    setCityForm({ ...cityForm, description: e.target.value })
                  }
                  required
                />
              </div>
              <DialogFooter className="pt-4 border-t gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCityModal({ open: false, mode: "add" })}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {cityModal.mode === "add" ? "Save City" : "Update City"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* ==================== PLACE DIALOG MODAL ==================== */}
        <Dialog
          open={placeModal.open}
          onOpenChange={(v) =>
            !v && setPlaceModal({ ...placeModal, open: false })
          }
        >
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <MapPin className="h-5 w-5 text-primary" />
                {placeModal.mode === "add"
                  ? "Anchor Landmark Entity"
                  : "Edit Landmark Entity"}
              </DialogTitle>
              <DialogDescription>
                Establish location variables linked directly within target map
                layouts.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSavePlace} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold flex items-center gap-1">
                  <Map className="h-3 w-3" /> Assign Parent Region
                </label>
                <Select
                  value={placeForm.regionId}
                  onValueChange={(val) =>
                    setPlaceForm({ ...placeForm, regionId: val, cityId: "" })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select context target region" />
                  </SelectTrigger>
                  <SelectContent>
                    {regions.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name} ({r.id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold flex items-center gap-1">
                  <Building2 className="h-3 w-3" /> Linked City (Optional)
                </label>
                <Select
                  value={placeForm.cityId}
                  onValueChange={(val) =>
                    setPlaceForm({ ...placeForm, cityId: val })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={
                        placeForm.regionId
                          ? "Select a city"
                          : "Choose a region first"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No city</SelectItem>
                    {cities
                      .filter((city) => city.regionId === placeForm.regionId)
                      .map((city) => (
                        <SelectItem key={city.id} value={city.id}>
                          {city.name} ({city.nameArabic})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold flex items-center gap-1">
                    <FileText className="h-3 w-3" /> Landmark Title
                  </label>
                  <Input
                    placeholder="e.g. National Museum"
                    value={placeForm.name}
                    onChange={(e) =>
                      setPlaceForm({ ...placeForm, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold flex items-center gap-1">
                    <Languages className="h-3 w-3" /> Arabic Landmark Title
                  </label>
                  <Input
                    placeholder="مثال: المتحف الوطني"
                    value={placeForm.nameArabic}
                    onChange={(e) =>
                      setPlaceForm({ ...placeForm, nameArabic: e.target.value })
                    }
                    required
                    dir="rtl"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold flex items-center gap-1">
                  <Tag className="h-3 w-3" /> Categorization Layer
                </label>
                <Select
                  value={placeForm.category}
                  onValueChange={(val) =>
                    setPlaceForm({ ...placeForm, category: val })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select layer category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Node</SelectItem>
                    <SelectItem value="historical">
                      Historical Context
                    </SelectItem>
                    <SelectItem value="cultural">Cultural Landmark</SelectItem>
                    <SelectItem value="archaeological">
                      Archaeological Site
                    </SelectItem>
                    <SelectItem value="nature">Natural Geolocation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold flex items-center gap-1">
                  <FileText className="h-3 w-3" /> Context Metadata /
                  Description
                </label>
                <Textarea
                  rows={3}
                  placeholder="Elaborate contextual notes for this designated interactive map anchor..."
                  value={placeForm.description}
                  onChange={(e) =>
                    setPlaceForm({ ...placeForm, description: e.target.value })
                  }
                  required
                />
              </div>
              <DialogFooter className="pt-4 border-t gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPlaceModal({ open: false, mode: "add" })}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {placeModal.mode === "add"
                    ? "Anchor Asset"
                    : "Push In-Memory Changes"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
