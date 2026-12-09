import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Loader2, MapPin, Plus, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/LanguageContext";
import { useSeo } from "@/hooks/useSeo";
import { toast } from "@/hooks/use-toast";
import type { TripDetailDto, TripSummaryDto } from "@/types/dtos";

export default function Trips() {
  const { direction, tr } = useLanguage();
  const { isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");

  useSeo({ title: tr("رحلاتي | Discover Syria", "My trips | Discover Syria"), path: "/trips", noindex: true });

  const { data: trips = [], isLoading, isError, refetch } = useQuery<TripSummaryDto[]>({
    queryKey: ["trips"],
    queryFn: async () => (await apiClient.get<TripSummaryDto[]>("/trips")).data,
    enabled: isAuthenticated,
  });

  const create = useMutation({
    mutationFn: async () => (await apiClient.post<TripDetailDto>("/trips", { title: title.trim(), description: null })).data,
    onSuccess: (trip) => {
      void queryClient.invalidateQueries({ queryKey: ["trips"] });
      setTitle("");
      setLocation(`/trips/${trip.id}`);
    },
    onError: (error) => toast({ title: tr("تعذر إنشاء الرحلة", "Could not create the trip"), description: (error as { detail?: string })?.detail, variant: "destructive" }),
  });

  const formatter = new Intl.DateTimeFormat(direction === "rtl" ? "ar" : "en-US", { year: "numeric", month: "short", day: "numeric" });

  return (
    <main dir={direction} className="min-h-screen bg-[#F1E7D5] px-4 py-12">
      <div className="container mx-auto max-w-5xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#A6432E]">SURA</p>
        <h1 className="font-heading text-4xl font-bold text-[#2B1D14]">{tr("رحلاتي", "My trips")}</h1>
        <p className="mt-3 max-w-2xl text-[#2B1D14]/65">{tr("اجمع الأماكن في أيام، رتّبها، وشاهد مسار رحلتك على الخريطة.", "Group places into days, arrange them and see your route on the map.")}</p>

        {!loading && !isAuthenticated ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[#2B1D14]/25 bg-white/50 p-10 text-center">
            <Route className="mx-auto mb-3 h-10 w-10 text-[#A6432E]" />
            <p className="mb-4 text-[#2B1D14]/75">{tr("سجّل الدخول لتخطيط رحلاتك وحفظها.", "Log in to plan and save your trips.")}</p>
            <Button asChild className="bg-[#A6432E] hover:bg-[#873523]"><Link href="/login">{tr("تسجيل الدخول", "Log in")}</Link></Button>
          </div>
        ) : (
          <>
            <form
              className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#2B1D14]/10 bg-white/60 p-4 sm:flex-row"
              onSubmit={(event) => { event.preventDefault(); if (title.trim()) create.mutate(); }}
            >
              <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder={tr("رحلة جديدة، مثل: ثلاثة أيام في دمشق", "New trip, e.g. Three days in Damascus")} aria-label={tr("اسم الرحلة", "Trip name")} />
              <Button type="submit" disabled={!title.trim() || create.isPending} className="shrink-0 bg-[#A6432E] hover:bg-[#873523]">
                {create.isPending ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Plus className="me-2 h-4 w-4" />}
                {tr("إنشاء رحلة", "Create trip")}
              </Button>
            </form>

            {isLoading && <p className="mt-10 text-center text-[#2B1D14]/60" role="status">{tr("جاري تحميل رحلاتك...", "Loading your trips...")}</p>}
            {isError && (
              <div className="mt-8 rounded-2xl border border-[#A6432E]/20 bg-white/50 p-6 text-center">
                <p className="font-semibold text-[#A6432E]">{tr("تعذر تحميل الرحلات", "Could not load your trips")}</p>
                <Button onClick={() => refetch()} className="mt-3 bg-[#A6432E] hover:bg-[#873523]">{tr("إعادة المحاولة", "Try again")}</Button>
              </div>
            )}
            {!isLoading && !isError && trips.length === 0 && isAuthenticated && (
              <p className="mt-12 text-center text-[#2B1D14]/60">{tr("لا توجد رحلات بعد. أنشئ أول رحلة لك الآن!", "No trips yet. Create your first one now!")}</p>
            )}

            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {trips.map((trip) => (
                <li key={trip.id}>
                  <Link href={`/trips/${trip.id}`} className="block h-full rounded-2xl border border-[#2B1D14]/15 bg-white/65 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <h2 className="font-heading text-xl font-bold text-[#2B1D14]">{trip.title}</h2>
                    {trip.description && <p className="mt-1 line-clamp-2 text-sm text-[#2B1D14]/65">{trip.description}</p>}
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[#2B1D14]/65">
                      <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4 text-[#A6432E]" />{tr(`${trip.stopCount} محطة`, `${trip.stopCount} stops`)}</span>
                      <span className="inline-flex items-center gap-1"><CalendarDays className="h-4 w-4 text-[#0F6E68]" />{tr(`${trip.dayCount} يوم`, `${trip.dayCount} day${trip.dayCount === 1 ? "" : "s"}`)}</span>
                    </div>
                    <p className="mt-3 text-xs text-[#2B1D14]/45">{tr("آخر تعديل", "Updated")} {formatter.format(new Date(trip.updatedAt))}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
