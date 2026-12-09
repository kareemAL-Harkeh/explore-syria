import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CalendarPlus, Loader2, MapPin, Plus, Save, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { TripMap } from "@/components/TripMap";
import { usePlaces } from "@/hooks/usePlaces";
import { useSeo } from "@/hooks/useSeo";
import { toast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/LanguageContext";
import { pairName, placeName } from "@/lib/localize";
import {
  MAX_TRIP_DAYS, MAX_TRIP_STOPS, addDay, buildDaysDraft, countStops, dayColor, moveToAdjacentDay,
  moveWithinDay, removeStop, toStopRequests, trimTrailingDays, type DaysDraft,
} from "@/lib/trip";
import type { PlaceDto, TripDetailDto } from "@/types/dtos";

export default function TripDetail() {
  const { id = "" } = useParams<{ id: string }>();
  const { direction, language, tr } = useLanguage();
  const { isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: trip, isLoading, isError } = useQuery<TripDetailDto>({
    queryKey: ["trip", id],
    queryFn: async () => (await apiClient.get<TripDetailDto>(`/trips/${id}`)).data,
    enabled: isAuthenticated && Boolean(id),
    // The editor holds unsaved changes, so never replace them behind the user's back.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  });

  const [days, setDays] = useState<DaysDraft>([[]]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [activeDay, setActiveDay] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);

  useSeo({ title: `${trip?.title ?? tr("رحلة", "Trip")} | Discover Syria`, path: `/trips/${id}`, noindex: true });

  // Load the server copy into the editor (and reload it after every successful save).
  useEffect(() => {
    if (!trip) return;
    setDays(buildDaysDraft(trip.stops, trip.dayCount));
    setTitle(trip.title);
    setDescription(trip.description ?? "");
  }, [trip]);

  const saved = useMemo(() => JSON.stringify(trip ? toStopRequests(buildDaysDraft(trip.stops, trip.dayCount)) : []), [trip]);
  const current = useMemo(() => JSON.stringify(toStopRequests(days)), [days]);
  const stopsDirty = Boolean(trip) && saved !== current;
  const detailsDirty = Boolean(trip) && (title.trim() !== trip!.title || description.trim() !== (trip!.description ?? ""));

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!stopsDirty && !detailsDirty) return;
    const handler = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [stopsDirty, detailsDirty]);

  const save = useMutation({
    mutationFn: async () => {
      if (detailsDirty) await apiClient.put(`/trips/${id}`, { title: title.trim(), description: description.trim() || null });
      if (stopsDirty) await apiClient.put<TripDetailDto>(`/trips/${id}/stops`, { stops: toStopRequests(days) });
      return (await apiClient.get<TripDetailDto>(`/trips/${id}`)).data;
    },
    onSuccess: (fresh) => {
      queryClient.setQueryData(["trip", id], fresh);
      void queryClient.invalidateQueries({ queryKey: ["trips"] });
      toast({ title: tr("تم حفظ الرحلة", "Trip saved") });
    },
    onError: (error) => toast({ title: tr("تعذر حفظ الرحلة", "Could not save the trip"), description: (error as { detail?: string })?.detail, variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: async () => { await apiClient.delete(`/trips/${id}`); },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["trips"] });
      setLocation("/trips");
    },
    onError: () => toast({ title: tr("تعذر حذف الرحلة", "Could not delete the trip"), variant: "destructive" }),
  });

  const addPlace = (place: PlaceDto) => {
    if (countStops(days) >= MAX_TRIP_STOPS) {
      toast({ title: tr("وصلت إلى الحد الأقصى للمحطات", "Stop limit reached"), variant: "destructive" });
      return;
    }
    const draft = { key: `new-${place.id}-${Date.now()}`, stop: { id: "", dayNumber: activeDay + 1, sortOrder: 0, note: null, place }, note: "" };
    setDays((existing) => existing.map((day, index) => (index === activeDay ? [...day, draft] : day)));
    toast({ title: tr("أُضيف المكان", "Place added"), description: placeName(place, language) });
  };

  if (!loading && !isAuthenticated) {
    return (
      <main dir={direction} className="flex min-h-[60vh] items-center justify-center bg-[#F1E7D5] px-4">
        <div className="text-center">
          <p className="mb-4 text-[#2B1D14]/75">{tr("سجّل الدخول لعرض رحلتك.", "Log in to see your trip.")}</p>
          <Button asChild className="bg-[#A6432E] hover:bg-[#873523]"><Link href="/login">{tr("تسجيل الدخول", "Log in")}</Link></Button>
        </div>
      </main>
    );
  }

  if (isLoading || loading) return <div className="min-h-[60vh] bg-[#F1E7D5] p-12 text-center text-[#2B1D14]/60" role="status">{tr("جاري تحميل الرحلة...", "Loading the trip...")}</div>;
  if (isError || !trip) {
    return (
      <main dir={direction} className="flex min-h-[60vh] items-center justify-center bg-[#F1E7D5] px-4">
        <div className="text-center">
          <p className="mb-4 font-semibold text-[#A6432E]">{tr("لم نعثر على هذه الرحلة.", "We could not find this trip.")}</p>
          <Button asChild className="bg-[#A6432E] hover:bg-[#873523]"><Link href="/trips">{tr("العودة إلى رحلاتي", "Back to my trips")}</Link></Button>
        </div>
      </main>
    );
  }

  const BackArrow = direction === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <main dir={direction} className="min-h-screen bg-[#F1E7D5] px-4 py-10">
      <div className="container mx-auto max-w-7xl">
        <Link href="/trips" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#A6432E] hover:underline"><BackArrow className="h-4 w-4" />{tr("رحلاتي", "My trips")}</Link>

        <div className="mb-6 grid gap-3 rounded-2xl border border-[#2B1D14]/10 bg-white/60 p-4 lg:grid-cols-[1fr_auto]">
          <div className="space-y-2">
            <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} className="font-heading text-xl font-bold" aria-label={tr("اسم الرحلة", "Trip name")} />
            <Input value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} placeholder={tr("وصف قصير (اختياري)", "Short description (optional)")} aria-label={tr("وصف الرحلة", "Trip description")} />
          </div>
          <div className="flex flex-wrap items-start gap-2">
            <Button onClick={() => save.mutate()} disabled={(!stopsDirty && !detailsDirty) || save.isPending || !title.trim()} className="bg-[#A6432E] hover:bg-[#873523]">
              {save.isPending ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Save className="me-2 h-4 w-4" />}
              {stopsDirty || detailsDirty ? tr("حفظ التغييرات", "Save changes") : tr("تم الحفظ", "Saved")}
            </Button>
            <Button variant="outline" onClick={() => { if (window.confirm(tr("حذف هذه الرحلة نهائياً؟", "Delete this trip permanently?"))) remove.mutate(); }} disabled={remove.isPending} aria-label={tr("حذف الرحلة", "Delete trip")}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <section aria-label={tr("برنامج الرحلة", "Itinerary")} className="space-y-4">
            {days.map((day, dayIndex) => (
              <div key={dayIndex} className={`rounded-2xl border bg-white/65 p-4 ${activeDay === dayIndex ? "border-[#A6432E]/60 shadow-sm" : "border-[#2B1D14]/10"}`}>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <button type="button" onClick={() => setActiveDay(dayIndex)} className="flex items-center gap-2 font-heading text-lg font-bold text-[#2B1D14]" aria-pressed={activeDay === dayIndex}>
                    <span className="h-3 w-3 rounded-full" style={{ background: dayColor(dayIndex + 1) }} />
                    {tr(`اليوم ${dayIndex + 1}`, `Day ${dayIndex + 1}`)}
                    <span className="text-xs font-normal text-[#2B1D14]/50">({day.length})</span>
                  </button>
                  <Button size="sm" variant="outline" onClick={() => { setActiveDay(dayIndex); setPickerOpen(true); }}>
                    <Plus className="me-1 h-4 w-4" />{tr("أضف مكاناً", "Add place")}
                  </Button>
                </div>

                {day.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#2B1D14]/20 p-4 text-center text-sm text-[#2B1D14]/55">{tr("لا توجد محطات في هذا اليوم بعد.", "No stops on this day yet.")}</p>
                ) : (
                  <ol className="space-y-3">
                    {day.map((draft, stopIndex) => (
                      <li key={draft.key} className="rounded-xl border border-[#2B1D14]/10 bg-white p-3">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: dayColor(dayIndex + 1) }}>{stopIndex + 1}</span>
                          <div className="min-w-0 flex-1">
                            <Link href={`/places/${encodeURIComponent(draft.stop.place.id)}`} className="font-semibold text-[#2B1D14] hover:text-[#A6432E]">{placeName(draft.stop.place, language)}</Link>
                            <p className="flex items-center gap-1 text-xs text-[#2B1D14]/55"><MapPin className="h-3 w-3" />{pairName(draft.stop.place.cityName, draft.stop.place.cityNameArabic, language)}</p>
                            <Input
                              value={draft.note}
                              maxLength={500}
                              onChange={(event) => setDays((existing) => existing.map((d, di) => (di === dayIndex ? d.map((item, si) => (si === stopIndex ? { ...item, note: event.target.value } : item)) : d)))}
                              placeholder={tr("ملاحظة (اختياري)", "Note (optional)")}
                              className="mt-2 h-8 text-xs"
                              aria-label={tr("ملاحظة المحطة", "Stop note")}
                            />
                          </div>
                          <div className="flex shrink-0 flex-col gap-1">
                            <div className="flex gap-1">
                              <IconButton label={tr("تحريك للأعلى", "Move up")} disabled={stopIndex === 0} onClick={() => setDays((existing) => moveWithinDay(existing, dayIndex, stopIndex, -1))}><ArrowUp className="h-3.5 w-3.5" /></IconButton>
                              <IconButton label={tr("تحريك للأسفل", "Move down")} disabled={stopIndex === day.length - 1} onClick={() => setDays((existing) => moveWithinDay(existing, dayIndex, stopIndex, 1))}><ArrowDown className="h-3.5 w-3.5" /></IconButton>
                              <IconButton label={tr("إزالة", "Remove")} onClick={() => setDays((existing) => removeStop(existing, dayIndex, stopIndex))}><X className="h-3.5 w-3.5" /></IconButton>
                            </div>
                            <div className="flex gap-1">
                              <IconButton label={tr("نقل إلى اليوم السابق", "Move to the previous day")} disabled={dayIndex === 0} onClick={() => setDays((existing) => moveToAdjacentDay(existing, dayIndex, stopIndex, -1))}><span className="text-[10px] font-bold">−1</span></IconButton>
                              <IconButton label={tr("نقل إلى اليوم التالي", "Move to the next day")} disabled={dayIndex >= MAX_TRIP_DAYS - 1} onClick={() => setDays((existing) => moveToAdjacentDay(existing, dayIndex, stopIndex, 1))}><span className="text-[10px] font-bold">+1</span></IconButton>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            ))}

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={() => { setDays((existing) => addDay(existing)); setActiveDay(days.length); }} disabled={days.length >= MAX_TRIP_DAYS}>
                <CalendarPlus className="me-2 h-4 w-4" />{tr("إضافة يوم", "Add a day")}
              </Button>
              {days.length > 1 && days[days.length - 1].length === 0 && (
                <Button variant="ghost" onClick={() => { setDays((existing) => trimTrailingDays(existing)); setActiveDay((d) => Math.min(d, days.length - 2)); }}>{tr("إزالة اليوم الفارغ", "Remove empty day")}</Button>
              )}
            </div>
            <p className="text-xs text-[#2B1D14]/50">{tr("الأيام الفارغة في النهاية لا تُحفظ.", "Empty days at the end are not saved.")}</p>
          </section>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <TripMap days={days} activeDay={activeDay} />
            <ul className="mt-3 flex flex-wrap gap-3 text-xs text-[#2B1D14]/70">
              {days.map((_, dayIndex) => (
                <li key={dayIndex}><button type="button" onClick={() => setActiveDay(dayIndex)} className="inline-flex items-center gap-1.5 rounded-full border border-[#2B1D14]/15 bg-white/60 px-2.5 py-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: dayColor(dayIndex + 1) }} />{tr(`اليوم ${dayIndex + 1}`, `Day ${dayIndex + 1}`)}</button></li>
              ))}
            </ul>
          </aside>
        </div>
      </div>

      <PlacePicker open={pickerOpen} onOpenChange={setPickerOpen} dayLabel={tr(`اليوم ${activeDay + 1}`, `Day ${activeDay + 1}`)} onPick={addPlace} />
    </main>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} className="flex h-7 w-7 items-center justify-center rounded-md border border-[#2B1D14]/15 text-[#2B1D14]/70 hover:bg-[#2B1D14]/5 disabled:opacity-30">
      {children}
    </button>
  );
}

function PlacePicker({ open, onOpenChange, dayLabel, onPick }: { open: boolean; onOpenChange: (open: boolean) => void; dayLabel: string; onPick: (place: PlaceDto) => void }) {
  const { language, tr } = useLanguage();
  const [term, setTerm] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const handle = window.setTimeout(() => setDebounced(term.trim()), 300);
    return () => window.clearTimeout(handle);
  }, [term]);

  const { data, isFetching } = usePlaces({ searchTerm: debounced, pageNumber: 1, pageSize: 8 });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg bg-[#F1E7D5] text-[#2B1D14]">
        <DialogHeader>
          <DialogTitle className="font-heading">{tr("إضافة مكان", "Add a place")} — {dayLabel}</DialogTitle>
          <DialogDescription>{tr("ابحث عن مكان ثم اضغط لإضافته. يمكنك إضافة عدة أماكن قبل الإغلاق.", "Search for a place and click it to add it. You can add several before closing.")}</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute end-3 top-2.5 h-4 w-4 text-[#2B1D14]/50" />
          <Input value={term} onChange={(event) => setTerm(event.target.value)} placeholder={tr("ابحث باسم المكان...", "Search by place name...")} className="pe-9" autoFocus aria-label={tr("بحث عن مكان", "Search for a place")} />
        </div>
        <ul className="max-h-80 space-y-2 overflow-y-auto">
          {isFetching && <li className="p-3 text-sm text-[#2B1D14]/60">{tr("جاري البحث...", "Searching...")}</li>}
          {!isFetching && data?.items.length === 0 && <li className="p-3 text-sm text-[#2B1D14]/60">{tr("لا توجد نتائج.", "No results.")}</li>}
          {data?.items.map((place) => (
            <li key={place.id}>
              <button type="button" onClick={() => onPick(place)} className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#2B1D14]/10 bg-white px-3 py-2 text-start text-sm hover:border-[#A6432E]">
                <span>
                  <span className="block font-semibold">{placeName(place, language)}</span>
                  <span className="block text-xs text-[#2B1D14]/55">{pairName(place.cityName, place.cityNameArabic, language)}</span>
                </span>
                <Plus className="h-4 w-4 shrink-0 text-[#A6432E]" />
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
