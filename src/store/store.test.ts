import { describe, expect, it } from "vitest";
import { isSameDay } from "../shared/date-utils";
import { createCalendarStore } from "./index";

describe("createCalendarStore", () => {
  it("moves by month, week, or year from the current view", () => {
    const store = createCalendarStore({ date: new Date(2026, 0, 31), view: "month" });
    store.next();
    expect(isSameDay(store.getState().date, new Date(2026, 1, 28))).toBe(true);
    store.setView("week");
    store.next();
    expect(isSameDay(store.getState().date, new Date(2026, 2, 7))).toBe(true);
    store.setView("year");
    store.prev();
    expect(isSameDay(store.getState().date, new Date(2025, 2, 7))).toBe(true);
  });

  it("clamps a leap day when moving by year and keeps local midnight across DST", () => {
    const store = createCalendarStore({ date: new Date(2024, 1, 29, 15), view: "year" });
    store.next();
    expect(store.getState().date.getHours()).toBe(0);
    expect(isSameDay(store.getState().date, new Date(2025, 1, 28))).toBe(true);
    const dst = createCalendarStore({ date: new Date(2026, 2, 7), view: "week" });
    dst.next();
    expect(dst.getState().date.getHours()).toBe(0);
    expect(isSameDay(dst.getState().date, new Date(2026, 2, 14))).toBe(true);
  });

  it("selects a day, notifies subscribers, and stops after unsubscribe", () => {
    const store = createCalendarStore({ date: new Date(2026, 2, 8), mode: "single" });
    let calls = 0;
    const unsubscribe = store.subscribe(() => { calls += 1; });
    store.select(new Date(2026, 2, 8));
    store.select(new Date(2026, 2, 9));
    const selection = store.getState().selection;
    expect(selection.mode).toBe("single");
    if (selection.mode === "single") expect(selection.selected?.getDate()).toBe(9);
    unsubscribe();
    store.setState({ view: "week" });
    expect(calls).toBe(2);
    expect(store.getState().view).toBe("week");
  });
});
