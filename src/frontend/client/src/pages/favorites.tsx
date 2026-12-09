import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Heart, Hotel as HotelIcon, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FavoriteButton } from "@/components/FavoriteButton";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/LanguageContext";
import { categoryLabel, pairName, placeName } from "@/lib/localize";
import { resolveImage } from "@/data/localImages";
import { useSeo } from "@/hooks/useSeo";
import type { FavoritesDto } from "@/types/dtos";

export default function Favorites() {
  const { direction, language, tr } = useLanguage();
  const { isAuthenticated, loading } = useAuth();

  useSeo({ title: tr("مفضلتي | Discover Syria", "My favourites | Discover Syria"), path: "/favorites", noindex: true });

  const { data, isLoading, isError, refetch } = useQuery<FavoritesDto>({
    queryKey: ["favorites", "all"],
    queryFn: async () => (await apiClient.get<FavoritesDto>("/favorites")).data,
    enabled: isAuthenticated,
  });

  const places = data?.places ?? [];
  const hotels = data?.hotels ?? [];

  return (
    <main dir={direction} className="min-h-screen bg-[#F1E7D5] px-4 py-12">
      <div className="container mx-auto max-w-7xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#A6432E]">SURA</p>
        <h1 className="font-heading text-4xl font-bold text-[#2B1D14]">{tr("مفضلتي", "My favourites")}</h1>
        <p className="mt-3 text-[#2B1D14]/65">{tr("الأماكن والفنادق التي حفظتها لتعود إليها لاحقاً.", "The places and hotels you saved to come back to.")}</p>

        {!loading && !isAuthenticated && (
          <div className="mt-10 rounded-2xl border border-dashed border-[#2B1D14]/25 bg-white/50 p-10 text-center">
            <Heart className="mx-auto mb-3 h-10 w-10 text-[#A6432E]" />
            <p className="mb-4 text-[#2B1D14]/75">{tr("سجّل الدخول لحفظ أماكنك وفنادقك المفضلة.", "Log in to save your favourite places and hotels.")}</p>
            <Button asChild className="bg-[#A6432E] hover:bg-[#873523]"><Link href="/login">{tr("تسجيل الدخول", "Log in")}</Link></Button>
          </div>
        )}

        {isLoading && <p className="mt-12 text-center text-[#2B1D14]/60" role="status">{tr("جاري التحميل...", "Loading...")}</p>}
        {isError && (
          <div className="mt-8 rounded-2xl border border-[#A6432E]/20 bg-white/50 p-6 text-center">
            <p className="font-semibold text-[#A6432E]">{tr("تعذر تحميل المفضلة", "Could not load your favourites")}</p>
            <Button onClick={() => refetch()} className="mt-3 bg-[#A6432E] hover:bg-[#873523]">{tr("إعادة المحاولة", "Try again")}</Button>
          </div>
        )}

        {data && places.length === 0 && hotels.length === 0 && (
          <div className="mt-12 text-center text-[#2B1D14]/65">
            <p>{tr("لم تحفظ أي شيء بعد. اضغط على القلب في أي مكان أو فندق لإضافته.", "You have not saved anything yet. Tap the heart on any place or hotel.")}</p>
            <Button asChild className="mt-4 bg-[#A6432E] hover:bg-[#873523]"><Link href="/places">{tr("استكشف الأماكن", "Explore places")}</Link></Button>
          </div>
        )}

        {places.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 flex items-center gap-2 font-heading text-2xl font-bold text-[#2B1D14]"><MapPin className="h-5 w-5 text-[#A6432E]" />{tr("الأماكن", "Places")} <span className="text-base font-normal text-[#2B1D14]/50">({places.length})</span></h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {places.map((place) => {
                const image = resolveImage(place.imageUrl, {}, place.id);
                return (
                  <article key={place.id} className="group relative overflow-hidden rounded-2xl border border-[#2B1D14]/15 bg-white/65 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                    <FavoriteButton kind="places" id={place.id} className="absolute end-3 top-3 z-10" />
                    <Link href={`/places/${encodeURIComponent(place.id)}`} className="block">
                      {image ? <img src={image} alt={placeName(place, language)} loading="lazy" className="h-48 w-full object-cover" /> : <div className="flex h-48 items-center justify-center bg-[#2B1D14] text-[#C79A3E]"><MapPin className="h-10 w-10" /></div>}
                      <div className="p-5">
                        <p className="mb-1 text-xs font-semibold text-[#A6432E]">{categoryLabel(place.category, language)}</p>
                        <h3 className="font-heading text-xl font-bold text-[#2B1D14] group-hover:text-[#A6432E]">{placeName(place, language)}</h3>
                        <p className="mt-3 flex items-center gap-1 text-sm text-[#2B1D14]/60"><MapPin className="h-3.5 w-3.5" />{pairName(place.cityName, place.cityNameArabic, language, tr("سوريا", "Syria"))}</p>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {hotels.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 flex items-center gap-2 font-heading text-2xl font-bold text-[#2B1D14]"><HotelIcon className="h-5 w-5 text-[#A6432E]" />{tr("الفنادق", "Hotels")} <span className="text-base font-normal text-[#2B1D14]/50">({hotels.length})</span></h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {hotels.map((hotel) => (
                <article key={hotel.id} className="relative overflow-hidden rounded-2xl border border-[#2B1D14]/15 bg-white/65 shadow-sm">
                  <FavoriteButton kind="hotels" id={hotel.id} className="absolute end-3 top-3 z-10" />
                  <Link href={`/cities/${encodeURIComponent(hotel.cityId)}#hotel-${encodeURIComponent(hotel.id)}`} className="block">
                    {hotel.imageUrl ? <img src={hotel.imageUrl} alt={pairName(hotel.name, hotel.nameArabic, language)} loading="lazy" className="h-44 w-full object-cover" /> : <div className="flex h-44 items-center justify-center bg-[#2B1D14] text-[#C79A3E]"><HotelIcon className="h-10 w-10" /></div>}
                    <div className="p-5">
                      <p className="mb-1 text-xs font-semibold text-[#C79A3E]">{"★".repeat(Math.max(0, Math.min(5, hotel.starRating)))}</p>
                      <h3 className="font-heading text-lg font-bold text-[#2B1D14]">{pairName(hotel.name, hotel.nameArabic, language)}</h3>
                      <p className="mt-2 text-sm text-[#2B1D14]/60">{pairName(hotel.cityName, hotel.cityName, language)}</p>
                      <p className="mt-2 text-sm font-semibold text-[#2B1D14]/80">{hotel.pricePerNight.toLocaleString("en-US")} {tr("ل.س / ليلة", "SYP / night")}</p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
