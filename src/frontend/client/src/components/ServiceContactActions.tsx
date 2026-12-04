import { ExternalLink, Phone } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

interface ServiceContactActionsProps {
  phoneNumber?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
}

export function ServiceContactActions({ phoneNumber, latitude, longitude, address }: ServiceContactActionsProps) {
  const { tr } = useLanguage();
  const phoneHref = phoneNumber?.trim().replace(/[^\d+]/g, "");
  const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude);
  const mapHref = hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
    : address?.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
      : undefined;

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {phoneHref && (
        <a href={`tel:${phoneHref}`} className="inline-flex items-center gap-2 rounded-full bg-[#A6432E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#873523]">
          <Phone className="h-3.5 w-3.5" /> {tr("اتصال", "Call")}
        </a>
      )}
      {mapHref && (
        <a href={mapHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[#2B1D14]/20 px-4 py-2 text-xs font-semibold text-[#2B1D14] transition hover:bg-[#2B1D14]/5">
          <ExternalLink className="h-3.5 w-3.5" /> {tr("الاتجاهات على الخريطة", "Directions on map")}
        </a>
      )}
    </div>
  );
}
