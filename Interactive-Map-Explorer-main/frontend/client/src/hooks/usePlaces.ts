import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import type { PagedResult, PlaceDto } from "@/types/dtos";

export interface PlacesFilters {
  searchTerm?: string;
  cityId?: string;
  regionId?: string;
  category?: string;
  sortBy?: "name" | "category";
  sortOrder?: "asc" | "desc";
  pageNumber: number;
  pageSize: number;
}

export function usePlaces(filters: PlacesFilters) {
  return useQuery<PagedResult<PlaceDto>>({
    queryKey: ["places", filters],
    queryFn: async () => {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== undefined && value !== ""),
      );
      const response = await apiClient.get<PagedResult<PlaceDto>>("/places", { params });
      return response.data;
    },
    placeholderData: (previousData) => previousData,
  });
}