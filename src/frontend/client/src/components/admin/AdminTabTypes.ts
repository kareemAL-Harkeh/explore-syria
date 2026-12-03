import type { Dispatch, SetStateAction } from "react";
import { useAdminData, type AdminPlacesFilters } from "@/hooks/useAdminData";
import type { RegionDto, CityDto, PlaceDto, HotelDto, CarRentalDto } from "@/types/dtos";

export type AdminData = ReturnType<typeof useAdminData>;
export type PlaceFilters = AdminPlacesFilters;
export type ModalOpen<T> = (mode: "add" | "edit", data?: T) => void;

export interface AdminTabProps {
  adminData: AdminData;
  openRegionModal?: ModalOpen<RegionDto>;
  openCityModal?: ModalOpen<CityDto>;
  openPlaceModal?: ModalOpen<PlaceDto>;
  openHotelModal?: ModalOpen<HotelDto>;
  openCarRentalModal?: ModalOpen<CarRentalDto>;
  placeFilters?: PlaceFilters;
  updatePlaceFilter?: (changes: Partial<PlaceFilters>) => void;
  setPlaceFilters?: Dispatch<SetStateAction<PlaceFilters>>;
}
