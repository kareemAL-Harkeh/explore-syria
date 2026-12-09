import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/LanguageContext";
import { MAX_TRIP_DAYS } from "@/lib/trip";
import { toast } from "@/hooks/use-toast";
import type { TripDetailDto, TripSummaryDto } from "@/types/dtos";

const NEW_TRIP = "__new__";

export function AddToTripButton({ placeId, className = "" }: { placeId: string; className?: string }) {
  const { tr } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [tripId, setTripId] = useState<string>("");
  const [day, setDay] = useState(1);
  const [newTitle, setNewTitle] = useState("");

  const { data: trips = [], isLoading } = useQuery<TripSummaryDto[]>({
    queryKey: ["trips"],
    queryFn: async () => (await apiClient.get<TripSummaryDto[]>("/trips")).data,
    enabled: open && isAuthenticated,
  });

  const selectedTrip = trips.find((trip) => trip.id === tripId);
  const dayOptions = Array.from({ length: Math.min((selectedTrip?.dayCount ?? 0) + 1, MAX_TRIP_DAYS) }, (_, index) => index + 1);
  const effectiveTripId = tripId || (trips.length === 0 ? NEW_TRIP : "");

  const add = useMutation({
    mutationFn: async () => {
      let targetId = effectiveTripId;
      let targetDay = day;
      if (targetId === NEW_TRIP) {
        const created = await apiClient.post<TripDetailDto>("/trips", { title: newTitle.trim(), description: null });
        targetId = created.data.id;
        targetDay = 1;
      }
      await apiClient.post(`/trips/${targetId}/stops`, { placeId, dayNumber: targetDay, note: null });
      return targetId;
    },
    onSuccess: (id) => {
      void queryClient.invalidateQueries({ queryKey: ["trips"] });
      void queryClient.invalidateQueries({ queryKey: ["trip", id] });
      setOpen(false);
      toast({
        title: tr("تمت الإضافة إلى رحلتك", "Added to your trip"),
        description: tr("يمكنك ترتيب المحطات وعرضها على الخريطة من صفحة الرحلة.", "Arrange the stops and see them on the map from the trip page."),
      });
    },
    onError: (error) => toast({ title: tr("تعذرت الإضافة", "Could not add the place"), description: (error as { detail?: string })?.detail || tr("حاول مرة أخرى.", "Please try again."), variant: "destructive" }),
  });

  const handleOpen = () => {
    if (!isAuthenticated) {
      toast({ title: tr("سجّل الدخول أولاً", "Please log in first"), description: tr("سجّل الدخول لتخطيط رحلاتك.", "Log in to plan your trips.") });
      setLocation("/login");
      return;
    }
    setOpen(true);
  };

  const canSubmit = effectiveTripId === NEW_TRIP ? newTitle.trim().length > 0 : effectiveTripId !== "";

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className={`inline-flex items-center gap-2 rounded-full border border-[#0F6E68]/40 bg-white/70 px-4 py-2 text-sm font-semibold text-[#0F6E68] transition-colors hover:bg-[#0F6E68]/10 ${className}`}
      >
        <CalendarPlus className="h-4 w-4" />
        {tr("أضف إلى رحلة", "Add to a trip")}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md bg-[#F1E7D5] text-[#2B1D14]">
          <DialogHeader>
            <DialogTitle className="font-heading">{tr("أضف المكان إلى رحلة", "Add this place to a trip")}</DialogTitle>
            <DialogDescription>{tr("اختر رحلة موجودة واليوم المناسب، أو أنشئ رحلة جديدة.", "Pick an existing trip and day, or start a new trip.")}</DialogDescription>
          </DialogHeader>

          {isLoading ? (
            <p className="text-sm">{tr("جاري التحميل...", "Loading...")}</p>
          ) : (
            <div className="space-y-4">
              {trips.length > 0 && (
                <fieldset className="space-y-2">
                  <legend className="mb-1 text-sm font-semibold">{tr("رحلاتك", "Your trips")}</legend>
                  {trips.map((trip) => (
                    <label key={trip.id} className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-sm ${effectiveTripId === trip.id ? "border-[#A6432E] bg-white" : "border-[#2B1D14]/15 bg-white/50"}`}>
                      <span className="flex items-center gap-2">
                        <input type="radio" name="trip" checked={effectiveTripId === trip.id} onChange={() => { setTripId(trip.id); setDay(Math.min(trip.dayCount, MAX_TRIP_DAYS)); }} />
                        {trip.title}
                      </span>
                      <span className="text-xs text-[#2B1D14]/55">{tr(`${trip.stopCount} محطة`, `${trip.stopCount} stops`)}</span>
                    </label>
                  ))}
                  <label className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${effectiveTripId === NEW_TRIP ? "border-[#A6432E] bg-white" : "border-[#2B1D14]/15 bg-white/50"}`}>
                    <input type="radio" name="trip" checked={effectiveTripId === NEW_TRIP} onChange={() => setTripId(NEW_TRIP)} />
                    {tr("رحلة جديدة", "New trip")}
                  </label>
                </fieldset>
              )}

              {effectiveTripId === NEW_TRIP && (
                <Input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} maxLength={120} placeholder={tr("اسم الرحلة، مثل: أسبوع في الساحل", "Trip name, e.g. A week on the coast")} aria-label={tr("اسم الرحلة", "Trip name")} />
              )}

              {selectedTrip && effectiveTripId !== NEW_TRIP && (
                <div className="space-y-1">
                  <label htmlFor="trip-day" className="text-sm font-semibold">{tr("اليوم", "Day")}</label>
                  <select id="trip-day" value={day} onChange={(event) => setDay(Number(event.target.value))} className="w-full rounded-md border border-[#2B1D14]/20 bg-white px-3 py-2 text-sm">
                    {dayOptions.map((option) => (
                      <option key={option} value={option}>
                        {option > selectedTrip.dayCount ? tr(`اليوم ${option} (يوم جديد)`, `Day ${option} (new day)`) : tr(`اليوم ${option}`, `Day ${option}`)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Button onClick={() => add.mutate()} disabled={!canSubmit || add.isPending} className="w-full bg-[#A6432E] hover:bg-[#873523]">
                {add.isPending && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                {tr("إضافة", "Add")}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
