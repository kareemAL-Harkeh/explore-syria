// useAdminData.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminService, type CarRentalPayload, type HotelPayload } from "@/services/admin.service";
import type {
  PagedResult,
  RegionDto,
  CityDto,
  PlaceDto,
  UserManagementDto,
  HotelDto,
  CarRentalDto,
} from "@/types/dtos";

export interface AdminPlacesFilters {
  searchTerm: string;
  cityId: string;
  category: string;
  sortBy: "name" | "category";
  sortOrder: "asc" | "desc";
  pageNumber: number;
  pageSize: number;
}

export function useAdminData(placeFilters: AdminPlacesFilters) {
  const queryClient = useQueryClient();

  const regionsQuery = useQuery<RegionDto[]>({
    queryKey: ["admin", "regions"],
    queryFn: async () => {
      const response = await adminService.getRegions();
      return response.data;
    },
  });

  const citiesQuery = useQuery<CityDto[]>({
    queryKey: ["admin", "cities"],
    queryFn: async () => {
      const response = await adminService.getCities();
      return response.data;
    },
  });

  const placesQuery = useQuery<PagedResult<PlaceDto>>({
    queryKey: ["admin", "places", placeFilters],
    queryFn: async () => {
      const params = Object.fromEntries(
        Object.entries(placeFilters).filter(([, value]) => value !== ""),
      );
      const response = await adminService.getPlaces(params);
      return response.data;
    },
    placeholderData: (previousData) => previousData,
  });

  const hotelsQuery = useQuery<HotelDto[]>({
    queryKey: ["admin", "hotels"],
    queryFn: async () => {
      const cityIds = (citiesQuery.data ?? []).map((city) => city.id);
      if (cityIds.length === 0) return [];

      const results = await Promise.all(
        cityIds.map(async (cityId) => {
          const response = await adminService.getHotelsByCity(cityId);
          return response.data;
        }),
      );

      return results.flat();
    },
    enabled: !!citiesQuery.data && citiesQuery.data.length >= 0,
  });

  const carRentalsQuery = useQuery<CarRentalDto[]>({
    queryKey: ["admin", "car-rentals"],
    queryFn: async () => {
      const cityIds = (citiesQuery.data ?? []).map((city) => city.id);
      if (cityIds.length === 0) return [];

      const results = await Promise.all(
        cityIds.map(async (cityId) => {
          const response = await adminService.getCarRentalsByCity(cityId);
          return response.data;
        }),
      );

      return results.flat();
    },
    enabled: !!citiesQuery.data && citiesQuery.data.length >= 0,
  });

  const usersQuery = useQuery<UserManagementDto[]>({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      const response = await adminService.getUsers();
      return response.data;
    },
  });

  const saveRegion = useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Partial<RegionDto> }) =>
      id
        ? adminService.updateRegion(id, data)
        : adminService.createRegion(data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "regions"] }),
  });

  const deleteRegion = useMutation({
    mutationFn: adminService.deleteRegion,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "regions"] }),
  });

  const saveCity = useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Partial<CityDto> }) =>
      id ? adminService.updateCity(id, data) : adminService.createCity(data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "cities"] }),
  });

  const deleteCity = useMutation({
    mutationFn: adminService.deleteCity,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "cities"] }),
  });

  const savePlace = useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Partial<PlaceDto> }) =>
      id ? adminService.updatePlace(id, data) : adminService.createPlace(data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "places"] }),
  });

  const deletePlace = useMutation({
    mutationFn: adminService.deletePlace,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "places"] }),
  });

  const saveHotel = useMutation({
    mutationFn: ({ data, isEdit }: { data: HotelPayload; isEdit: boolean }) =>
      isEdit && data.id ? adminService.updateHotel(data.id, data) : adminService.createHotel(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "hotels"] });
      void queryClient.invalidateQueries({ queryKey: ["city"] });
    },
  });

  const saveCarRental = useMutation({
    mutationFn: ({ data, isEdit }: { data: CarRentalPayload; isEdit: boolean }) =>
      isEdit && data.id ? adminService.updateCarRental(data.id, data) : adminService.createCarRental(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "car-rentals"] });
      void queryClient.invalidateQueries({ queryKey: ["city"] });
    },
  });

  const updateUserRole = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      adminService.updateUserRole(userId, role),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  const deleteUser = useMutation({
    mutationFn: adminService.deleteUser,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  return {
    regions: regionsQuery.data || [],
    cities: citiesQuery.data || [],
    places: placesQuery.data?.items || [],
    placesPage: placesQuery.data,
    hotels: hotelsQuery.data || [],
    carRentals: carRentalsQuery.data || [],
    users: usersQuery.data || [],
    isLoading:
      regionsQuery.isLoading ||
      citiesQuery.isLoading ||
      placesQuery.isLoading ||
      hotelsQuery.isLoading ||
      carRentalsQuery.isLoading ||
      usersQuery.isLoading,
    hasError:
      regionsQuery.isError ||
      citiesQuery.isError ||
      placesQuery.isError ||
      hotelsQuery.isError ||
      carRentalsQuery.isError ||
      usersQuery.isError,
    refetchAll: async () => {
      await Promise.all([
        regionsQuery.refetch(), citiesQuery.refetch(), placesQuery.refetch(),
        hotelsQuery.refetch(), carRentalsQuery.refetch(), usersQuery.refetch(),
      ]);
    },
    saveRegion,
    deleteRegion,
    saveCity,
    deleteCity,
    placesIsLoading: placesQuery.isLoading,
    savePlace,
    deletePlace,
    saveHotel,
    saveCarRental,
    updateUserRole,
    deleteUser,
  };
}
