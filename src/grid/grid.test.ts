import { describe, expect, it } from "vitest";
import { isSameDay } from "../shared/date-utils";
import { getDayCells, getMonthGrid, getWeekDays, getYearMonths } from "./index";

describe("getMonthGrid", () => {
  it("pads March 2026 to whole weeks starting on Sunday", () => {
    const rows = getMonthGrid(new Date(2026, 2, 15), { weekStart: 0 });
    expect(rows.length).toBe(5);
    expect(rows.every((row) => row.length === 7)).toBe(true);
    expect(isSameDay(rows[0][0].date, new Date(2026, 2, 1))).toBe(true);
    expect(rows[0][0].isCurrentMonth).toBe(true);
    expect(isSameDay(rows[4][6].date, new Date(2026, 3, 4))).toBe(true);
    expect(rows[4][6].isCurrentMonth).toBe(false);
  });

  it("starts the grid on Monday when weekStart is 1", () => {
    const rows = getMonthGrid(new Date(2026, 2, 15), { weekStart: 1 });
    expect(rows[0][0].date.getDay()).toBe(1);
    expect(isSameDay(rows[0][0].date, new Date(2026, 1, 23))).toBe(true);
    expect(rows[0][0].isCurrentMonth).toBe(false);
  });

  it("always returns 6 rows when fixedWeeks is true", () => {
    const shortMonth = getMonthGrid(new Date(2026, 1, 1), { weekStart: 0, fixedWeeks: true });
    const longMonth = getMonthGrid(new Date(2026, 2, 1), { weekStart: 1, fixedWeeks: true });
    expect(shortMonth).toHaveLength(6);
    expect(longMonth).toHaveLength(6);
    expect(shortMonth.flat()).toHaveLength(42);
  });

  it("includes February 29 in a leap year", () => {
    const cells = getDayCells(new Date(2024, 1, 10), { weekStart: 0 });
    const leapDay = cells.find((cell) => isSameDay(cell.date, new Date(2024, 1, 29)));
    expect(leapDay?.isCurrentMonth).toBe(true);
    const nonLeap = getDayCells(new Date(2025, 1, 10));
    expect(nonLeap.some((cell) => cell.date.getMonth() === 1 && cell.date.getDate() === 29)).toBe(false);
    expect(nonLeap.filter((cell) => cell.isCurrentMonth)).toHaveLength(28);
  });

  it("marks today and weekends", () => {
    const today = new Date();
    const cells = getDayCells(today);
    const todayCell = cells.find((cell) => cell.isToday);
    expect(todayCell && isSameDay(todayCell.date, today)).toBe(true);
    expect(cells.some((cell) => cell.isWeekend && cell.date.getDay() === 0)).toBe(true);
    expect(cells.some((cell) => cell.isWeekend && cell.date.getDay() === 6)).toBe(true);
    expect(cells.filter((cell) => cell.date.getDay() === 3).every((cell) => !cell.isWeekend)).toBe(true);
  });

  it("keeps local midnight on every cell across a DST month", () => {
    const cells = getDayCells(new Date(2026, 2, 1), { weekStart: 0 });
    expect(cells.every((cell) => cell.date.getHours() === 0)).toBe(true);
    expect(cells.every((cell, index) => index === 0 || cell.date.getTime() > cells[index - 1].date.getTime())).toBe(true);
  });
});

describe("getWeekDays", () => {
  it("returns Sunday through Saturday when the week starts on Sunday", () => {
    const days = getWeekDays(new Date(2026, 2, 11), { weekStart: 0 });
    expect(days).toHaveLength(7);
    expect(isSameDay(days[0].date, new Date(2026, 2, 8))).toBe(true);
    expect(isSameDay(days[6].date, new Date(2026, 2, 14))).toBe(true);
  });

  it("returns Monday through Sunday when the week starts on Monday", () => {
    const days = getWeekDays(new Date(2026, 2, 8), { weekStart: 1 });
    expect(isSameDay(days[0].date, new Date(2026, 2, 2))).toBe(true);
    expect(isSameDay(days[6].date, new Date(2026, 2, 8))).toBe(true);
    expect(days[6].isCurrentMonth).toBe(true);
    expect(days[0].isCurrentMonth).toBe(true);
  });
});

describe("getYearMonths", () => {
  it("returns the first day of all 12 months", () => {
    const months = getYearMonths(2024);
    expect(months).toHaveLength(12);
    expect(isSameDay(months[0], new Date(2024, 0, 1))).toBe(true);
    expect(isSameDay(months[1], new Date(2024, 1, 1))).toBe(true);
    expect(isSameDay(months[11], new Date(2024, 11, 1))).toBe(true);
  });
});
