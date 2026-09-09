// useAdminData.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminService } from "@/services/admin.service";
import type { PagedResult, RegionDto, CityDto, PlaceDto, UserManagementDto } from "@/types/dtos";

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

  // Queries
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

  const usersQuery = useQuery<UserManagementDto[]>({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      const response = await adminService.getUsers();
      return response.data;
    },
  });

  // Region Mutations
  const saveRegion = useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Partial<RegionDto> }) =>
      id ? adminService.updateRegion(id, data) : adminService.createRegion(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "regions"] }),
  });

  const deleteRegion = useMutation({
    mutationFn: adminService.deleteRegion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "regions"] }),
  });

  // City Mutations
  const saveCity = useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Partial<CityDto> }) =>
      id ? adminService.updateCity(id, data) : adminService.createCity(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "cities"] }),
  });

  const deleteCity = useMutation({
    mutationFn: adminService.deleteCity,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "cities"] }),
  });

  // Place Mutations
  const savePlace = useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Partial<PlaceDto> }) =>
      id ? adminService.updatePlace(id, data) : adminService.createPlace(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "places"] }),
  });

  const deletePlace = useMutation({
    mutationFn: adminService.deletePlace,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "places"] }),
  });

  // User Mutations
  const updateUserRole = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      adminService.updateUserRole(userId, role),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  const deleteUser = useMutation({
    mutationFn: adminService.deleteUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  return {
    regions: regionsQuery.data || [],
    cities: citiesQuery.data || [],
    places: placesQuery.data?.items || [],
    placesPage: placesQuery.data,
    users: usersQuery.data || [],
    isLoading:
      regionsQuery.isLoading ||
      citiesQuery.isLoading ||
      placesQuery.isLoading ||
      usersQuery.isLoading,
    saveRegion,
    deleteRegion,
    saveCity,
    deleteCity,
    placesIsLoading: placesQuery.isLoading,
    savePlace,
    deletePlace,
    updateUserRole,
    deleteUser,
  };
}