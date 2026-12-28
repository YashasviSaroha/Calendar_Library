import { describe, expect, it } from "vitest";
import type { DayCell } from "../grid";
import { isSameDay } from "../shared/date-utils";
import { createCalendarStore } from "../store";
import { createCalendarSnapshot } from "./snapshot";

function monthCells(grid: DayCell[][] | DayCell[] | Date[]): DayCell[] {
  return (grid as DayCell[][]).flat();
}

describe("useCalendar snapshot", () => {
  it("builds a Sunday or Monday month grid", () => {
    const store = createCalendarStore({ date: new Date(2026, 2, 15), view: "month" });
    const sunday = createCalendarSnapshot(store, { weekStart: 0, fixedWeeks: true });
    const monday = createCalendarSnapshot(store, { weekStart: 1, fixedWeeks: true });
    expect((sunday.grid as DayCell[][])).toHaveLength(6);
    expect((sunday.grid as DayCell[][])[0][0].date.getDay()).toBe(0);
    expect((monday.grid as DayCell[][])[0][0].date.getDay()).toBe(1);
  });

  it("includes a leap day, clamps a month end, and keeps DST cells at midnight", () => {
    const leap = createCalendarStore({ date: new Date(2024, 1, 10) });
    const leapDay = monthCells(createCalendarSnapshot(leap).grid).find((cell) => isSameDay(cell.date, new Date(2024, 1, 29)));
    expect(leapDay?.isCurrentMonth).toBe(true);

    const monthEnd = createCalendarStore({ date: new Date(2026, 0, 31) });
    const snapshot = createCalendarSnapshot(monthEnd);
    snapshot.next();
    expect(isSameDay(monthEnd.getState().date, new Date(2026, 1, 28))).toBe(true);

    const dst = createCalendarStore({ date: new Date(2026, 2, 8) });
    expect(monthCells(createCalendarSnapshot(dst).grid).every((cell) => cell.date.getHours() === 0)).toBe(true);
  });

  it("selects a day and moves back to today", () => {
    const store = createCalendarStore({ date: new Date(2026, 2, 8), mode: "single" });
    const snapshot = createCalendarSnapshot(store);
    snapshot.select(new Date(2026, 2, 9));
    const selection = store.getState().selection;
    expect(selection.mode === "single" && selection.selected && isSameDay(selection.selected, new Date(2026, 2, 9))).toBe(true);
    snapshot.today();
    expect(isSameDay(store.getState().date, new Date())).toBe(true);
  });
});
