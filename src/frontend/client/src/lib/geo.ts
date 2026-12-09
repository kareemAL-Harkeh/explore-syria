import type { PlaceDto } from "@/types/dtos";

export interface MapPoint {
  lat: number;
  lng: number;
  /** True when the place has no coordinates of its own and the city centre is used instead. */
  approximate: boolean;
}

const isCoordinate = (value: number | null | undefined): value is number =>
  typeof value === "number" && Number.isFinite(value);

/** The exact position of a place, falling back to its city so maps are never empty. */
export function placeCoordinates(
  place: Pick<PlaceDto, "latitude" | "longitude" | "cityLatitude" | "cityLongitude">,
): MapPoint | null {
  if (isCoordinate(place.latitude) && isCoordinate(place.longitude)) {
    return { lat: place.latitude, lng: place.longitude, approximate: false };
  }
  if (isCoordinate(place.cityLatitude) && isCoordinate(place.cityLongitude)) {
    return { lat: place.cityLatitude, lng: place.cityLongitude, approximate: true };
  }
  return null;
}

/**
 * Markers that share an identical position (several places in one city) would hide each other.
 * Spreads them on a tiny circle around the shared position, keeping the order stable.
 */
export function spreadOverlapping<T extends { point: MapPoint }>(items: T[]): Array<T & { point: MapPoint }> {
  const seen = new Map<string, number>();

  return items.map((item) => {
    const key = `${item.point.lat.toFixed(5)},${item.point.lng.toFixed(5)}`;
    const index = seen.get(key) ?? 0;
    seen.set(key, index + 1);
    if (index === 0) return item;

    const angle = (index * 2 * Math.PI) / 6;
    const radius = 0.004 * Math.ceil(index / 6);
    return {
      ...item,
      point: { ...item.point, lat: item.point.lat + Math.sin(angle) * radius, lng: item.point.lng + Math.cos(angle) * radius },
    };
  });
}
