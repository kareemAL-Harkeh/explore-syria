import { useEffect } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useLanguage } from "@/lib/LanguageContext";
import { pairName, placeName } from "@/lib/localize";
import { placeCoordinates, spreadOverlapping, type MapPoint } from "@/lib/geo";
import { dayColor, type DaysDraft } from "@/lib/trip";
import type { PlaceDto } from "@/types/dtos";

interface MarkerItem {
  key: string;
  place: PlaceDto;
  day: number;
  order: number;
  point: MapPoint;
}

function numberedIcon(order: number, color: string) {
  return L.divIcon({
    className: "",
    html: `<div style="width:30px;height:30px;border-radius:9999px;background:${color};color:#fff;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font:700 13px/1 system-ui,sans-serif">${order}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14],
  });
}

function FitToMarkers({ points }: { points: Array<[number, number]> }) {
  const map = useMap();
  const signature = points.map((point) => point.join(",")).join(";");

  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) map.setView(points[0], 10);
    else map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 11 });
    // The signature changes exactly when the set of positions changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, map]);

  return null;
}

interface TripMapProps {
  days: DaysDraft;
  /** Zero-based index of the day to highlight; others are dimmed. null shows every day equally. */
  activeDay?: number | null;
}

export function TripMap({ days, activeDay = null }: TripMapProps) {
  const { language, tr } = useLanguage();

  const items: MarkerItem[] = [];
  days.forEach((day, dayIndex) => {
    day.forEach((draft, stopIndex) => {
      const point = placeCoordinates(draft.stop.place);
      if (point) items.push({ key: draft.key, place: draft.stop.place, day: dayIndex + 1, order: stopIndex + 1, point });
    });
  });
  const markers = spreadOverlapping(items);

  if (markers.length === 0) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-2xl border border-dashed border-[#2B1D14]/20 bg-white/50 p-8 text-center text-sm leading-7 text-[#2B1D14]/65">
        {tr("أضف أماكن إلى رحلتك لتظهر على الخريطة.", "Add places to your trip and they will appear on the map.")}
      </div>
    );
  }

  const positions = markers.map((marker): [number, number] => [marker.point.lat, marker.point.lng]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#2B1D14]/15 shadow-sm">
      <MapContainer center={positions[0]} zoom={8} scrollWheelZoom={false} className="h-[420px] w-full lg:h-[560px]">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitToMarkers points={positions} />

        {days.map((_, dayIndex) => {
          const line = markers.filter((marker) => marker.day === dayIndex + 1).map((marker): [number, number] => [marker.point.lat, marker.point.lng]);
          if (line.length < 2) return null;
          const dimmed = activeDay !== null && activeDay !== dayIndex;
          return <Polyline key={dayIndex} positions={line} pathOptions={{ color: dayColor(dayIndex + 1), weight: 4, opacity: dimmed ? 0.2 : 0.8, dashArray: "8 8" }} />;
        })}

        {markers.map((marker) => {
          const dimmed = activeDay !== null && activeDay !== marker.day - 1;
          return (
            <Marker
              key={marker.key}
              position={[marker.point.lat, marker.point.lng]}
              icon={numberedIcon(marker.order, dayColor(marker.day))}
              opacity={dimmed ? 0.35 : 1}
            >
              <Popup>
                <div className="min-w-40 text-start" dir={language === "ar" ? "rtl" : "ltr"}>
                  <p className="text-xs font-semibold" style={{ color: dayColor(marker.day) }}>{tr(`اليوم ${marker.day} · المحطة ${marker.order}`, `Day ${marker.day} · Stop ${marker.order}`)}</p>
                  <strong>{placeName(marker.place, language)}</strong>
                  <p className="my-1 text-xs">{pairName(marker.place.cityName, marker.place.cityNameArabic, language)}</p>
                  {marker.point.approximate && <p className="mb-1 text-[11px] opacity-70">{tr("الموقع تقريبي (مركز المدينة).", "Approximate position (city centre).")}</p>}
                  <a className="text-xs font-semibold text-[#A6432E]" href={`/places/${encodeURIComponent(marker.place.id)}`}>{tr("عرض التفاصيل", "View details")}</a>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
