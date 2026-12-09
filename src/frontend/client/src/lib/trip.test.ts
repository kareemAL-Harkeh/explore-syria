import { describe, expect, it } from "vitest";
import type { PlaceDto, TripStopDto } from "@/types/dtos";
import { placeCoordinates, spreadOverlapping } from "./geo";
import { addDay, buildDaysDraft, countStops, moveToAdjacentDay, moveWithinDay, removeStop, toStopRequests, trimTrailingDays } from "./trip";

const place = (id: string): PlaceDto => ({
  id, cityId: "c", name: id, nameArabic: id, description: "", category: "historical",
});

const stop = (id: string, dayNumber: number, sortOrder: number): TripStopDto => ({
  id: `s-${id}`, dayNumber, sortOrder, note: null, place: place(id),
});

describe("trip planner helpers", () => {
  const stops = [stop("c", 2, 0), stop("b", 1, 1), stop("a", 1, 0)];

  it("builds days ordered by day and position, keeping empty days", () => {
    const days = buildDaysDraft(stops, 3);
    expect(days).toHaveLength(3);
    expect(days[0].map((d) => d.stop.place.id)).toEqual(["a", "b"]);
    expect(days[1].map((d) => d.stop.place.id)).toEqual(["c"]);
    expect(days[2]).toEqual([]);
  });

  it("serialises to API requests with 1-based days and trimmed notes", () => {
    const days = buildDaysDraft(stops, 2);
    days[0][0].note = "  sunrise  ";
    expect(toStopRequests(days)).toEqual([
      { placeId: "a", dayNumber: 1, note: "sunrise" },
      { placeId: "b", dayNumber: 1, note: null },
      { placeId: "c", dayNumber: 2, note: null },
    ]);
  });

  it("moves stops inside a day and ignores out-of-range moves", () => {
    const days = buildDaysDraft(stops, 2);
    const moved = moveWithinDay(days, 0, 0, 1);
    expect(moved[0].map((d) => d.stop.place.id)).toEqual(["b", "a"]);
    expect(moveWithinDay(days, 0, 0, -1)).toBe(days);
  });

  it("moves a stop to the next day and creates the day when missing", () => {
    const days = buildDaysDraft(stops, 2);
    const next = moveToAdjacentDay(days, 1, 0, 1);
    expect(next).toHaveLength(3);
    expect(next[2].map((d) => d.stop.place.id)).toEqual(["c"]);
    expect(next[1]).toEqual([]);
    expect(trimTrailingDays(moveToAdjacentDay(next, 2, 0, -1))).toHaveLength(2);
  });

  it("removes stops, counts them and adds days", () => {
    const days = buildDaysDraft(stops, 2);
    expect(countStops(removeStop(days, 0, 0))).toBe(2);
    expect(addDay(days)).toHaveLength(3);
  });
});

describe("map points", () => {
  it("prefers the place position and falls back to the city", () => {
    expect(placeCoordinates({ latitude: 1, longitude: 2, cityLatitude: 3, cityLongitude: 4 })).toEqual({ lat: 1, lng: 2, approximate: false });
    expect(placeCoordinates({ latitude: null, longitude: null, cityLatitude: 3, cityLongitude: 4 })).toEqual({ lat: 3, lng: 4, approximate: true });
    expect(placeCoordinates({})).toBeNull();
  });

  it("spreads markers that share a position", () => {
    const base = { lat: 33.5, lng: 36.3, approximate: true };
    const spread = spreadOverlapping([{ point: base }, { point: base }, { point: base }]);
    expect(spread[0].point).toEqual(base);
    expect(spread[1].point.lat).not.toBe(base.lat);
    expect(spread[1].point).not.toEqual(spread[2].point);
  });
});
