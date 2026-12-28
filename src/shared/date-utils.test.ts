import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  daysInMonth,
  diffInDays,
  endOfMonth,
  isAfter,
  isBefore,
  isBetween,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "./date-utils";

describe("startOfDay", () => {
  it("returns local midnight and does not mutate the input", () => {
    const input = new Date(2026, 2, 8, 15, 45, 12);
    const result = startOfDay(input);
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getDate()).toBe(8);
    expect(input.getHours()).toBe(15);
  });
});

describe("addDays", () => {
  it("crosses a month end", () => {
    expect(isSameDay(addDays(new Date(2026, 0, 31), 1), new Date(2026, 1, 1))).toBe(true);
  });

  it("crosses a leap day", () => {
    expect(isSameDay(addDays(new Date(2024, 1, 28), 1), new Date(2024, 1, 29))).toBe(true);
    expect(isSameDay(addDays(new Date(2025, 1, 28), 1), new Date(2025, 2, 1))).toBe(true);
  });

  it("keeps the calendar day across a DST spring-forward night", () => {
    const before = new Date(2026, 2, 8, 0, 30);
    const after = addDays(before, 1);
    expect(after.getDate()).toBe(9);
    expect(after.getHours()).toBe(0);
  });
});

describe("addMonths", () => {
  it("clamps January 31 onto February", () => {
    expect(isSameDay(addMonths(new Date(2025, 0, 31), 1), new Date(2025, 1, 28))).toBe(true);
    expect(isSameDay(addMonths(new Date(2024, 0, 31), 1), new Date(2024, 1, 29))).toBe(true);
  });

  it("moves backward across a year boundary", () => {
    expect(isSameDay(addMonths(new Date(2026, 0, 15), -1), new Date(2025, 11, 15))).toBe(true);
  });
});

describe("daysInMonth", () => {
  it("knows leap years and century rules", () => {
    expect(daysInMonth(new Date(2024, 1, 1))).toBe(29);
    expect(daysInMonth(new Date(2025, 1, 1))).toBe(28);
    expect(daysInMonth(new Date(2000, 1, 1))).toBe(29);
    expect(daysInMonth(new Date(1900, 1, 1))).toBe(28);
    expect(daysInMonth(new Date(2026, 3, 1))).toBe(30);
  });
});

describe("startOfWeek", () => {
  it("starts the week on Sunday when weekStart is 0", () => {
    const sunday = startOfWeek(new Date(2026, 2, 11), 0);
    expect(sunday.getDay()).toBe(0);
    expect(isSameDay(sunday, new Date(2026, 2, 8))).toBe(true);
  });

  it("starts the week on Monday when weekStart is 1", () => {
    const monday = startOfWeek(new Date(2026, 2, 11), 1);
    expect(monday.getDay()).toBe(1);
    expect(isSameDay(monday, new Date(2026, 2, 9))).toBe(true);
  });

  it("keeps a Sunday in the previous week when the week starts on Monday", () => {
    expect(isSameDay(startOfWeek(new Date(2026, 2, 8), 1), new Date(2026, 2, 2))).toBe(true);
  });
});

describe("month bounds and comparisons", () => {
  it("returns the first and last day of a month", () => {
    expect(isSameDay(startOfMonth(new Date(2026, 1, 10)), new Date(2026, 1, 1))).toBe(true);
    expect(isSameDay(endOfMonth(new Date(2024, 1, 10)), new Date(2024, 1, 29))).toBe(true);
  });

  it("compares days and ranges", () => {
    const start = new Date(2026, 2, 1);
    const end = new Date(2026, 2, 10);
    expect(isBefore(start, end)).toBe(true);
    expect(isAfter(end, start)).toBe(true);
    expect(isSameMonth(start, end)).toBe(true);
    expect(isBetween(new Date(2026, 2, 1), { start, end })).toBe(true);
    expect(isBetween(new Date(2026, 2, 1), { start, end }, false)).toBe(false);
  });

  it("counts local days across a DST change", () => {
    expect(diffInDays(new Date(2026, 2, 9), new Date(2026, 2, 8))).toBe(1);
    expect(diffInDays(new Date(2026, 10, 2), new Date(2026, 10, 1))).toBe(1);
  });
});
