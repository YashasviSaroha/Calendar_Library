import { describe, expect, it } from "vitest";
import { expandRecurrence } from "./index";

function days(dates: Date[]): string[] {
  return dates.map((date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}`);
}

describe("expandRecurrence", () => {
  it("expands a daily interval and keeps the clock time across DST", () => {
    const dates = expandRecurrence(
      { frequency: "daily", start: new Date(2026, 2, 7, 9), interval: 1 },
      { start: new Date(2026, 2, 7), end: new Date(2026, 2, 9) },
    );
    expect(days(dates)).toEqual(["2026-3-7 9", "2026-3-8 9", "2026-3-9 9"]);
  });

  it("repeats weekly on chosen weekdays and respects Sunday versus Monday weeks", () => {
    const sundayWeeks = expandRecurrence(
      { frequency: "weekly", start: new Date(2026, 2, 8, 8), interval: 2, byWeekday: [1], weekStart: 0 },
      { start: new Date(2026, 2, 8), end: new Date(2026, 2, 24) },
    );
    const mondayWeeks = expandRecurrence(
      { frequency: "weekly", start: new Date(2026, 2, 8, 8), interval: 2, byWeekday: [1], weekStart: 1 },
      { start: new Date(2026, 2, 8), end: new Date(2026, 2, 24) },
    );
    expect(days(sundayWeeks)).toEqual(["2026-3-9 8", "2026-3-23 8"]);
    expect(days(mondayWeeks)).toEqual(["2026-3-16 8"]);
  });

  it("repeats monthly by date and skips months that lack that day", () => {
    const dates = expandRecurrence(
      { frequency: "monthly", start: new Date(2026, 0, 31, 10) },
      { start: new Date(2026, 0, 1), end: new Date(2026, 3, 30) },
    );
    expect(days(dates)).toEqual(["2026-1-31 10", "2026-3-31 10"]);
  });

  it("repeats yearly on February 29 only in leap years", () => {
    const dates = expandRecurrence(
      { frequency: "yearly", start: new Date(2024, 1, 29, 7) },
      { start: new Date(2024, 0, 1), end: new Date(2028, 11, 31) },
    );
    expect(days(dates)).toEqual(["2024-2-29 7", "2028-2-29 7"]);
  });

  it("honors until, count, and exceptions without mutating the rule", () => {
    const exceptions = [new Date(2026, 2, 3)];
    const rule = {
      frequency: "daily" as const,
      start: new Date(2026, 2, 1, 6),
      count: 4,
      until: new Date(2026, 2, 10),
      exceptions,
    };
    const dates = expandRecurrence(rule, { start: new Date(2026, 2, 2), end: new Date(2026, 2, 10) });
    expect(days(dates)).toEqual(["2026-3-2 6", "2026-3-4 6"]);
    expect(exceptions).toHaveLength(1);
    expect(rule.start.getHours()).toBe(6);
  });
});
