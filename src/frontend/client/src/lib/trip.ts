import type { TripStopDto, TripStopRequest } from "@/types/dtos";

export const MAX_TRIP_DAYS = 30;
export const MAX_TRIP_STOPS = 100;

export const DAY_COLORS = ["#A6432E", "#0F6E68", "#C79A3E", "#5B4B8A", "#2F6DB5", "#B5527A", "#4C7A34", "#8A5A2B"];

export const dayColor = (day: number) => DAY_COLORS[(Math.max(1, day) - 1) % DAY_COLORS.length];

/** One editable row of the planner. `key` only identifies the row in the UI. */
export interface StopDraft {
  key: string;
  stop: TripStopDto;
  note: string;
}

/** The itinerary as a list of days, each a list of stops in visiting order. Day 1 is index 0. */
export type DaysDraft = StopDraft[][];

export function buildDaysDraft(stops: TripStopDto[], dayCount: number): DaysDraft {
  const days: DaysDraft = Array.from({ length: Math.max(1, dayCount) }, () => []);

  [...stops]
    .sort((a, b) => a.dayNumber - b.dayNumber || a.sortOrder - b.sortOrder)
    .forEach((stop) => {
      while (days.length < stop.dayNumber) days.push([]);
      days[stop.dayNumber - 1].push({ key: stop.id, stop, note: stop.note ?? "" });
    });

  return days;
}

/** Flat list in the shape the API expects (the array order is the order inside each day). */
export function toStopRequests(days: DaysDraft): TripStopRequest[] {
  return days.flatMap((day, dayIndex) =>
    day.map((draft) => ({
      placeId: draft.stop.place.id,
      dayNumber: dayIndex + 1,
      note: draft.note.trim() || null,
    })),
  );
}

export const countStops = (days: DaysDraft) => days.reduce((total, day) => total + day.length, 0);

/** Moves a stop one position up/down inside its day. Out-of-range moves return the same draft. */
export function moveWithinDay(days: DaysDraft, dayIndex: number, stopIndex: number, direction: -1 | 1): DaysDraft {
  const target = stopIndex + direction;
  const day = days[dayIndex];
  if (!day || target < 0 || target >= day.length) return days;

  const nextDay = [...day];
  [nextDay[stopIndex], nextDay[target]] = [nextDay[target], nextDay[stopIndex]];
  return days.map((existing, index) => (index === dayIndex ? nextDay : existing));
}

/** Moves a stop to the end of the previous/next day, adding a new last day when needed. */
export function moveToAdjacentDay(days: DaysDraft, dayIndex: number, stopIndex: number, direction: -1 | 1): DaysDraft {
  const targetDay = dayIndex + direction;
  if (targetDay < 0 || targetDay >= MAX_TRIP_DAYS) return days;
  const stop = days[dayIndex]?.[stopIndex];
  if (!stop) return days;

  const next = days.map((day) => [...day]);
  while (next.length <= targetDay) next.push([]);
  next[dayIndex].splice(stopIndex, 1);
  next[targetDay].push(stop);
  return next;
}

export function removeStop(days: DaysDraft, dayIndex: number, stopIndex: number): DaysDraft {
  return days.map((day, index) => (index === dayIndex ? day.filter((_, i) => i !== stopIndex) : day));
}

/** Drops empty days from the end (keeps at least one day). */
export function trimTrailingDays(days: DaysDraft): DaysDraft {
  const next = [...days];
  while (next.length > 1 && next[next.length - 1].length === 0) next.pop();
  return next;
}

export function addDay(days: DaysDraft): DaysDraft {
  return days.length >= MAX_TRIP_DAYS ? days : [...days, []];
}
