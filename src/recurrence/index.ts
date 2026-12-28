import { addDays, daysInMonth, isSameDay, startOfDay, startOfWeek } from "../shared/date-utils";
import type { CalendarDate, DateRange, WeekStart } from "../shared/types";

/** How often a recurrence repeats. */
export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";

/** A typed repeat rule. This is not an iCal RRULE string. */
export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  start: CalendarDate;
  interval?: number;
  byWeekday?: WeekStart[];
  weekStart?: WeekStart;
  until?: CalendarDate;
  count?: number;
  exceptions?: CalendarDate[];
}

const MAX_STEPS = 10_000;

function withTime(day: CalendarDate, source: CalendarDate): CalendarDate {
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    source.getHours(),
    source.getMinutes(),
    source.getSeconds(),
    source.getMilliseconds(),
  );
}

function addDaysKeepTime(date: CalendarDate, amount: number): CalendarDate {
  return withTime(addDays(date, amount), date);
}

function monthOccurrence(start: CalendarDate, monthOffset: number): CalendarDate | null {
  const month = new Date(start.getFullYear(), start.getMonth() + monthOffset, 1);
  if (start.getDate() > daysInMonth(month)) return null;
  return new Date(
    month.getFullYear(),
    month.getMonth(),
    start.getDate(),
    start.getHours(),
    start.getMinutes(),
    start.getSeconds(),
    start.getMilliseconds(),
  );
}

function* candidates(rule: RecurrenceRule, interval: number): Generator<CalendarDate> {
  const start = rule.start;
  if (rule.frequency === "daily") {
    for (let step = 0; step < MAX_STEPS; step += 1) yield addDaysKeepTime(start, step * interval);
    return;
  }
  if (rule.frequency === "weekly") {
    const weekStart = rule.weekStart ?? 0;
    const weekdays = [...new Set(rule.byWeekday?.length ? rule.byWeekday : [start.getDay() as WeekStart])].sort(
      (a, b) => ((a - weekStart + 7) % 7) - ((b - weekStart + 7) % 7),
    );
    let week = startOfWeek(start, weekStart);
    for (let step = 0; step < MAX_STEPS; step += 1) {
      for (const weekday of weekdays) {
        yield withTime(addDays(week, (weekday - weekStart + 7) % 7), start);
      }
      week = addDays(week, 7 * interval);
    }
    return;
  }
  const monthStep = rule.frequency === "yearly" ? 12 * interval : interval;
  for (let step = 0; step < MAX_STEPS; step += 1) {
    const occurrence = monthOccurrence(start, step * monthStep);
    if (occurrence) yield occurrence;
  }
}

/**
 * Expand a recurrence into occurrence dates inside `range`.
 * `count` includes occurrences before the range. Exceptions remove a local day.
 */
export function expandRecurrence(rule: RecurrenceRule, range: DateRange): CalendarDate[] {
  const interval = Math.max(1, rule.interval ?? 1);
  const rangeStart = startOfDay(range.start).getTime();
  const rangeEnd = addDays(startOfDay(range.end), 1).getTime();
  const until = rule.until ? startOfDay(rule.until).getTime() : undefined;
  const exceptions = rule.exceptions ?? [];
  const limit = rule.count ?? Number.POSITIVE_INFINITY;
  const occurrences: CalendarDate[] = [];
  let generated = 0;

  for (const occurrence of candidates(rule, interval)) {
    if (occurrence.getTime() < rule.start.getTime()) continue;
    const day = startOfDay(occurrence).getTime();
    if (until !== undefined && day > until) break;
    if (day >= rangeEnd) break;
    generated += 1;
    if (generated > limit) break;
    if (exceptions.some((exception) => isSameDay(exception, occurrence))) continue;
    if (day >= rangeStart) occurrences.push(occurrence);
  }
  return occurrences;
}
