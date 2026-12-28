import { describe, expect, it } from "vitest";
import { isSameDay } from "../shared/date-utils";
import { createSelection } from "./index";

describe("single selection", () => {
  it("selects one day and replaces the previous day", () => {
    const selection = createSelection("single");
    const first = selection.select(selection.initialState, new Date(2026, 2, 8, 15));
    const second = selection.select(first, new Date(2026, 2, 31));
    expect(first.mode === "single" && first.selected && isSameDay(first.selected, new Date(2026, 2, 8))).toBe(true);
    expect(selection.isSelected(second, new Date(2026, 2, 31))).toBe(true);
    expect(selection.isSelected(second, new Date(2026, 2, 8))).toBe(false);
    expect(selection.isInRange(second, new Date(2026, 2, 31))).toBe(false);
  });
});

describe("range selection", () => {
  it("builds an inclusive range across a month end and orders reversed clicks", () => {
    const selection = createSelection("range");
    const started = selection.select(selection.initialState, new Date(2026, 1, 1));
    const ranged = selection.select(started, new Date(2026, 0, 31));
    expect(selection.isInRange(ranged, new Date(2026, 0, 31))).toBe(true);
    expect(selection.isInRange(ranged, new Date(2026, 1, 1))).toBe(true);
    expect(selection.isSelected(ranged, new Date(2026, 0, 31))).toBe(true);
    expect(selection.isInRange(ranged, new Date(2026, 1, 2))).toBe(false);
  });

  it("includes a leap day and starts a new range on the third click", () => {
    const selection = createSelection("range");
    const ranged = selection.select(
      selection.select(selection.initialState, new Date(2024, 1, 28)),
      new Date(2024, 2, 1),
    );
    expect(selection.isInRange(ranged, new Date(2024, 1, 29))).toBe(true);
    const restarted = selection.select(ranged, new Date(2024, 2, 10));
    expect(restarted.mode === "range" && restarted.end).toBe(null);
    expect(selection.isSelected(restarted, new Date(2024, 2, 10))).toBe(true);
  });
});

describe("multi selection", () => {
  it("toggles days and keeps them sorted", () => {
    const selection = createSelection("multi");
    const withLater = selection.select(selection.initialState, new Date(2026, 2, 20));
    const withBoth = selection.select(withLater, new Date(2026, 2, 8));
    expect(withBoth.mode === "multi" && withBoth.selected.map((day) => day.getDate())).toEqual([8, 20]);
    const toggled = selection.select(withBoth, new Date(2026, 2, 8));
    expect(selection.isSelected(toggled, new Date(2026, 2, 8))).toBe(false);
    expect(selection.isSelected(toggled, new Date(2026, 2, 20))).toBe(true);
  });
});

describe("disabled dates", () => {
  it("blocks min, max, listed dates, and leaves state unchanged", () => {
    const selection = createSelection("single", {
      min: new Date(2026, 2, 1),
      max: new Date(2026, 2, 31),
      disabledDates: [new Date(2026, 2, 15)],
    });
    expect(selection.isDisabled(new Date(2026, 1, 28))).toBe(true);
    expect(selection.isDisabled(new Date(2026, 3, 1))).toBe(true);
    expect(selection.isDisabled(new Date(2026, 2, 15))).toBe(true);
    const blocked = selection.select(selection.initialState, new Date(2026, 2, 15));
    expect(blocked).toBe(selection.initialState);
  });

  it("disables Sunday or Monday without depending on week start", () => {
    const sundayOff = createSelection("single", { disabledWeekdays: [0] });
    const mondayOff = createSelection("single", { disabledWeekdays: [1] });
    expect(sundayOff.isDisabled(new Date(2026, 2, 8))).toBe(true);
    expect(sundayOff.isDisabled(new Date(2026, 2, 9))).toBe(false);
    expect(mondayOff.isDisabled(new Date(2026, 2, 9))).toBe(true);
    expect(mondayOff.isDisabled(new Date(2026, 2, 8))).toBe(false);
  });

  it("compares days across a DST change and does not mutate inputs", () => {
    const input = new Date(2026, 2, 8, 18, 30);
    const selection = createSelection("range", { disabledDates: [input] });
    const state = selection.select(selection.initialState, new Date(2026, 2, 7));
    expect(selection.isDisabled(new Date(2026, 2, 8, 9))).toBe(true);
    expect(input.getHours()).toBe(18);
    expect(state.mode === "range" && state.start?.getHours()).toBe(0);
    expect(selection.clear()).toEqual(selection.initialState);
  });
});
