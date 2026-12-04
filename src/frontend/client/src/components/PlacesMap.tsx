import { useLanguage } from "@/lib/LanguageContext";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { PlaceDto } from "@/types/dtos";
import { pairName, placeName } from "@/lib/localize";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const placeMarker = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface PlacesMapProps {
  places: PlaceDto[];
}

export function PlacesMap({ places }: PlacesMapProps) {
  const { language, tr } = useLanguage();
  const locatedPlaces = places.filter(
    (place) => Number.isFinite(place.latitude) && Number.isFinite(place.longitude),
  );

  if (locatedPlaces.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#2B1D14]/20 bg-white/50 p-8 text-center text-sm leading-7 text-[#2B1D14]/65">
        {tr("لا تتوفر إحداثيات جغرافية للأماكن الظاهرة حالياً. أضف خط العرض والطول من لوحة الإدارة حتى تظهر على الخريطة.", "No geographic coordinates are available for the places shown. Add latitude and longitude from the admin panel so they appear on the map.")}
      </div>
    );
  }

  const center: [number, number] = [
    locatedPlaces.reduce((sum, place) => sum + (place.latitude ?? 0), 0) / locatedPlaces.length,
    locatedPlaces.reduce((sum, place) => sum + (place.longitude ?? 0), 0) / locatedPlaces.length,
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-[#2B1D14]/15 shadow-sm">
      <MapContainer center={center} zoom={7} scrollWheelZoom={false} className="h-[520px] w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {locatedPlaces.map((place) => (
          <Marker key={place.id} position={[place.latitude!, place.longitude!]} icon={placeMarker}>
            <Popup>
              <div className="min-w-36 text-start" dir={language === "ar" ? "rtl" : "ltr"}>
                <strong>{placeName(place, language)}</strong>
                <p className="my-1 text-xs">{pairName(place.cityName, place.cityNameArabic, language)}</p>
                <a className="text-xs font-semibold text-[#A6432E]" href={`/places/${encodeURIComponent(place.id)}`}>
                  {tr("عرض التفاصيل", "View details")}
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
