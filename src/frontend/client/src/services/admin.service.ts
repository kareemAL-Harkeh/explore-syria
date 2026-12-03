import { apiClient } from "@/lib/apiClient";
import type {
  PagedResult,
  RegionDto,
  CityDto,
  PlaceDto,
  UserManagementDto,
  HotelDto,
  CarRentalDto,
} from "@/types/dtos";

export const adminService = {
  // Regions
  getRegions: () => apiClient.get<RegionDto[]>("/regions"),
  createRegion: (data: Partial<RegionDto>) =>
    apiClient.post<RegionDto>("/regions", data),
  updateRegion: (id: string, data: Partial<RegionDto>) =>
    apiClient.put<RegionDto>(`/regions/${id}`, data),
  deleteRegion: (id: string) => apiClient.delete(`/regions/${id}`),

  // Cities
  getCities: () => apiClient.get<CityDto[]>("/cities"),
  createCity: (data: Partial<CityDto>) =>
    apiClient.post<CityDto>("/cities", data),
  updateCity: (id: string, data: Partial<CityDto>) =>
    apiClient.put<CityDto>(`/cities/${id}`, data),
  deleteCity: (id: string) => apiClient.delete(`/cities/${id}`),

  // Places
  getPlaces: (params?: Record<string, string | number>) =>
    apiClient.get<PagedResult<PlaceDto>>("/places", { params }),
  createPlace: (data: Partial<PlaceDto>) =>
    apiClient.post<PlaceDto>("/places", data),
  updatePlace: (id: string, data: Partial<PlaceDto>) =>
    apiClient.put<PlaceDto>(`/places/${id}`, data),
  deletePlace: (id: string) => apiClient.delete(`/places/${id}`),

  // Hotels
  getHotelsByCity: (cityId: string) =>
    apiClient.get<HotelDto[]>(`/cities/${cityId}/hotels`),
  createHotel: (data: Partial<HotelDto> & { cityId: string }) =>
    apiClient.post<HotelDto>("/hotels", data),

  // Car Rentals
  getCarRentalsByCity: (cityId: string) =>
    apiClient.get<CarRentalDto[]>(`/cities/${cityId}/car-rentals`),
  createCarRental: (data: Partial<CarRentalDto> & { cityId: string }) =>
    apiClient.post<CarRentalDto>("/car-rentals", data),

  // Users
  getUsers: () => apiClient.get<UserManagementDto[]>("/admin/users"),
  updateUserRole: (userId: string, role: string) =>
    apiClient.patch(`/admin/users/${userId}/role`, { role }),
  deleteUser: (userId: string) => apiClient.delete(`/admin/users/${userId}`),
};
