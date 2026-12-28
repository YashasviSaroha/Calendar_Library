import { describe, expect, it } from "vitest";
import { isSameDay, startOfWeek } from "../shared/date-utils";
import {
  goToDate,
  goToToday,
  nextMonth,
  nextWeek,
  nextYear,
  prevMonth,
  prevWeek,
  prevYear,
} from "./index";

describe("month navigation", () => {
  it("moves to the same day in the next and previous month", () => {
    expect(isSameDay(nextMonth(new Date(2026, 2, 15)), new Date(2026, 3, 15))).toBe(true);
    expect(isSameDay(prevMonth(new Date(2026, 2, 15)), new Date(2026, 1, 15))).toBe(true);
  });

  it("clamps month ends, including leap years", () => {
    expect(isSameDay(nextMonth(new Date(2026, 0, 31)), new Date(2026, 1, 28))).toBe(true);
    expect(isSameDay(nextMonth(new Date(2024, 0, 31)), new Date(2024, 1, 29))).toBe(true);
    expect(isSameDay(prevMonth(new Date(2026, 2, 31)), new Date(2026, 1, 28))).toBe(true);
    expect(isSameDay(prevMonth(new Date(2024, 2, 31)), new Date(2024, 1, 29))).toBe(true);
  });

  it("does not mutate the input and returns local midnight", () => {
    const input = new Date(2026, 2, 8, 15, 30);
    const result = nextMonth(input);
    expect(input.getHours()).toBe(15);
    expect(result.getHours()).toBe(0);
    expect(isSameDay(result, new Date(2026, 3, 8))).toBe(true);
  });
});

describe("week navigation", () => {
  it("moves seven days and keeps the weekday for Sunday and Monday weeks", () => {
    const sundayWeek = new Date(2026, 2, 8);
    const mondayWeek = new Date(2026, 2, 9);
    expect(isSameDay(nextWeek(sundayWeek), new Date(2026, 2, 15))).toBe(true);
    expect(isSameDay(prevWeek(mondayWeek), new Date(2026, 2, 2))).toBe(true);
    expect(isSameDay(startOfWeek(nextWeek(sundayWeek), 0), new Date(2026, 2, 15))).toBe(true);
    expect(isSameDay(startOfWeek(nextWeek(mondayWeek), 1), new Date(2026, 2, 16))).toBe(true);
  });

  it("crosses a month end and a leap day", () => {
    expect(isSameDay(nextWeek(new Date(2026, 0, 28)), new Date(2026, 1, 4))).toBe(true);
    expect(isSameDay(nextWeek(new Date(2024, 1, 26)), new Date(2024, 2, 4))).toBe(true);
    expect(isSameDay(prevWeek(new Date(2025, 2, 3)), new Date(2025, 1, 24))).toBe(true);
  });

  it("keeps local midnight across a DST week", () => {
    const result = nextWeek(new Date(2026, 2, 7, 18, 0));
    expect(result.getHours()).toBe(0);
    expect(isSameDay(result, new Date(2026, 2, 14))).toBe(true);
    expect(prevWeek(result).getHours()).toBe(0);
  });
});

describe("year navigation", () => {
  it("moves one year and clamps February 29", () => {
    expect(isSameDay(nextYear(new Date(2026, 5, 10)), new Date(2027, 5, 10))).toBe(true);
    expect(isSameDay(prevYear(new Date(2026, 5, 10)), new Date(2025, 5, 10))).toBe(true);
    expect(isSameDay(nextYear(new Date(2024, 1, 29)), new Date(2025, 1, 28))).toBe(true);
    expect(isSameDay(prevYear(new Date(2024, 1, 29)), new Date(2023, 1, 28))).toBe(true);
  });
});

describe("goToToday and goToDate", () => {
  it("returns today at local midnight", () => {
    const today = goToToday();
    const now = new Date();
    expect(today.getHours()).toBe(0);
    expect(isSameDay(today, now)).toBe(true);
  });

  it("returns a new local-midnight date and does not mutate the input", () => {
    const input = new Date(2026, 2, 8, 21, 15);
    const result = goToDate(input);
    expect(result).not.toBe(input);
    expect(input.getHours()).toBe(21);
    expect(result.getHours()).toBe(0);
    expect(isSameDay(result, input)).toBe(true);
  });
});
