import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useLanguage } from "@/lib/LanguageContext";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface CityMapProps {
  lat: number;
  lng: number;
  cityName: string;
  cityNameArabic: string;
  displayName?: string;
}

export function CityMap({ lat, lng, cityName, cityNameArabic, displayName }: CityMapProps) {
  const { language, direction } = useLanguage();
  const mainName = displayName ?? (language === "ar" ? cityNameArabic : cityName);
  const subName = language === "ar" ? cityName : cityNameArabic;
  return (
    <div className="overflow-hidden rounded-[1.25rem] border-2 border-[#C79A3E]/30 bg-[#F1E7D5] shadow-[0_12px_40px_rgba(43,29,20,0.08)]">
      <MapContainer
        center={[lat, lng]}
        zoom={11}
        scrollWheelZoom={false}
        className="h-[400px] w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[lat, lng]}>
          <Popup>
            <div dir={direction} className="text-start">
              <div className="font-heading text-sm text-[#2B1D14]">
                {mainName}
              </div>
              {subName && subName !== mainName && <div className="text-xs text-[#2B1D14]/70">{subName}</div>}
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

