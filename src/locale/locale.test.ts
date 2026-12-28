import { describe, expect, it } from "vitest";
import { formatDate, formatMonthYear, getFirstDayOfWeek, getMonthName, getWeekdayNames } from "./index";

describe("locale helpers", () => {
  it("returns English month names, including a leap day and a month end", () => {
    expect(getMonthName(new Date(2026, 2, 15), "en-US")).toBe("March");
    expect(getMonthName(new Date(2024, 1, 29), "en-US", "short")).toBe("Feb");
    expect(formatMonthYear(new Date(2026, 0, 31), "en-US")).toBe("January 2026");
  });

  it("lists weekday names from Sunday or Monday", () => {
    expect(getWeekdayNames("en-US", "long", 0)).toEqual([
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ]);
    expect(getWeekdayNames("en-US", "long", 1)[0]).toBe("Monday");
    expect(getWeekdayNames("en-US", "long", 1)[6]).toBe("Sunday");
  });

  it("reads the locale first day of the week", () => {
    expect(getFirstDayOfWeek("en-US")).toBe(0);
    expect(getFirstDayOfWeek("en-GB")).toBe(1);
    expect(getFirstDayOfWeek("fr-FR")).toBe(1);
  });

  it("formats a local calendar day across a DST morning", () => {
    const formatted = formatDate(new Date(2026, 2, 8, 3), "en-US", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
    expect(formatted).toBe("3/8/2026");
    expect(formatDate(new Date(2024, 1, 29), "en-US")).toBe("2/29/2024");
  });
});
