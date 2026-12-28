import { describe, expect, it } from "vitest";
import { isSameDay } from "../shared/date-utils";
import type { CalendarEvent } from "../shared/types";
import { detectOverlaps, getEventsForDay, groupEventsByDay, layoutDayEvents, sortEvents } from "./index";

function event(id: string, start: Date, end: Date, allDay = false): CalendarEvent {
  return { id, title: id, start, end, allDay };
}

describe("sortEvents and getEventsForDay", () => {
  it("sorts without mutating and keeps an exclusive midnight end on the first day", () => {
    const later = event("b", new Date(2026, 2, 8, 11), new Date(2026, 2, 8, 12));
    const earlier = event("a", new Date(2026, 2, 8, 9), new Date(2026, 2, 8, 10));
    const input = [later, earlier];
    expect(sortEvents(input).map((item) => item.id)).toEqual(["a", "b"]);
    expect(input[0].id).toBe("b");
    const overnight = event("night", new Date(2026, 2, 8, 22), new Date(2026, 2, 9));
    expect(getEventsForDay([overnight], new Date(2026, 2, 8)).map((item) => item.id)).toEqual(["night"]);
    expect(getEventsForDay([overnight], new Date(2026, 2, 9))).toEqual([]);
  });

  it("places a month-end overnight event on both days and includes a leap day", () => {
    const span = event("span", new Date(2026, 0, 31, 22), new Date(2026, 1, 1, 1));
    expect(getEventsForDay([span], new Date(2026, 0, 31))).toHaveLength(1);
    expect(getEventsForDay([span], new Date(2026, 1, 1))).toHaveLength(1);
    const leap = event("leap", new Date(2024, 1, 29, 8), new Date(2024, 1, 29, 9));
    expect(getEventsForDay([leap], new Date(2024, 1, 29))).toHaveLength(1);
    expect(getEventsForDay([leap], new Date(2025, 1, 28))).toHaveLength(0);
  });
});

describe("groupEventsByDay", () => {
  it("covers each local day across a DST change and a Sunday or Monday week", () => {
    const sunday = event("sun", new Date(2026, 2, 8, 1, 30), new Date(2026, 2, 8, 3, 30));
    const monday = event("mon", new Date(2026, 2, 9, 9), new Date(2026, 2, 9, 10));
    const dstDays = groupEventsByDay([sunday], { start: new Date(2026, 2, 7), end: new Date(2026, 2, 9) });
    expect(dstDays).toHaveLength(3);
    expect(dstDays.every((day) => day.date.getHours() === 0)).toBe(true);
    expect(dstDays[1].events.map((item) => item.id)).toEqual(["sun"]);
    const sundayWeek = groupEventsByDay([sunday, monday], { start: new Date(2026, 2, 8), end: new Date(2026, 2, 14) });
    const mondayWeek = groupEventsByDay([sunday, monday], { start: new Date(2026, 2, 9), end: new Date(2026, 2, 15) });
    expect(isSameDay(sundayWeek[0].date, new Date(2026, 2, 8))).toBe(true);
    expect(sundayWeek[0].events.map((item) => item.id)).toEqual(["sun"]);
    expect(mondayWeek[0].events.map((item) => item.id)).toEqual(["mon"]);
    expect(mondayWeek.some((day) => day.events.some((item) => item.id === "sun"))).toBe(false);
  });

  it("keeps an all-day exclusive end on a single day", () => {
    const allDay = event("all", new Date(2026, 2, 8), new Date(2026, 2, 9), true);
    const days = groupEventsByDay([allDay], { start: new Date(2026, 2, 8), end: new Date(2026, 2, 9) });
    expect(days[0].events).toHaveLength(1);
    expect(days[1].events).toHaveLength(0);
  });
});

describe("detectOverlaps and layoutDayEvents", () => {
  it("detects overlaps and ignores events that only touch", () => {
    const first = event("a", new Date(2026, 2, 8, 9), new Date(2026, 2, 8, 11));
    const second = event("b", new Date(2026, 2, 8, 10), new Date(2026, 2, 8, 12));
    const touching = event("c", new Date(2026, 2, 8, 12), new Date(2026, 2, 8, 13));
    expect(detectOverlaps([first, second, touching])).toEqual([{ first, second }]);
  });

  it("assigns columns to overlapping events and reuses a column after an event ends", () => {
    const morning = event("a", new Date(2026, 2, 8, 9), new Date(2026, 2, 8, 12));
    const overlap = event("b", new Date(2026, 2, 8, 10), new Date(2026, 2, 8, 11));
    const later = event("c", new Date(2026, 2, 8, 11), new Date(2026, 2, 8, 13));
    const separate = event("d", new Date(2026, 2, 8, 14), new Date(2026, 2, 8, 15));
    const layout = layoutDayEvents([morning, overlap, later, separate], new Date(2026, 2, 8));
    expect(layout.map((item) => [item.event.id, item.column, item.columns])).toEqual([
      ["a", 0, 2],
      ["b", 1, 2],
      ["c", 1, 2],
      ["d", 0, 1],
    ]);
  });
});
