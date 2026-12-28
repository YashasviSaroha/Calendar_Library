import type { CalendarDate, DateRange, WeekStart } from "./types";

const DAY_MS = 86_400_000;

/** Return a new Date at local midnight on the same calendar day. */
export function startOfDay(date: CalendarDate): CalendarDate {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Add a whole number of local calendar days. The result is local midnight. */
export function addDays(date: CalendarDate, amount: number): CalendarDate {
  const next = startOfDay(date);
  next.setDate(next.getDate() + amount);
  return next;
}

/**
 * Add a whole number of months, keeping the day when it exists.
 * January 31 plus one month becomes the last day of February.
 */
export function addMonths(date: CalendarDate, amount: number): CalendarDate {
  const day = date.getDate();
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  target.setDate(Math.min(day, daysInMonth(target)));
  return target;
}

/** True when both dates fall on the same local calendar day. */
export function isSameDay(a: CalendarDate, b: CalendarDate): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** True when both dates fall in the same local month and year. */
export function isSameMonth(a: CalendarDate, b: CalendarDate): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** Number of days in the local month that contains `date`. */
export function daysInMonth(date: CalendarDate): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/** Local midnight on the first day of the week that contains `date`. */
export function startOfWeek(date: CalendarDate, weekStart: WeekStart = 0): CalendarDate {
  const day = startOfDay(date);
  const offset = (day.getDay() - weekStart + 7) % 7;
  return addDays(day, -offset);
}

/** Local midnight on the first day of the month that contains `date`. */
export function startOfMonth(date: CalendarDate): CalendarDate {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** Local midnight on the last day of the month that contains `date`. */
export function endOfMonth(date: CalendarDate): CalendarDate {
  return new Date(date.getFullYear(), date.getMonth(), daysInMonth(date));
}

/** True when `a` is earlier than `b`. */
export function isBefore(a: CalendarDate, b: CalendarDate): boolean {
  return a.getTime() < b.getTime();
}

/** True when `a` is later than `b`. */
export function isAfter(a: CalendarDate, b: CalendarDate): boolean {
  return a.getTime() > b.getTime();
}

/** True when `date` falls inside `range`. Inclusive by default. */
export function isBetween(date: CalendarDate, range: DateRange, inclusive = true): boolean {
  const time = date.getTime();
  const start = range.start.getTime();
  const end = range.end.getTime();
  return inclusive ? time >= start && time <= end : time > start && time < end;
}

/** Whole local calendar days from `earlier` to `later`. Negative when later is earlier. */
export function diffInDays(later: CalendarDate, earlier: CalendarDate): number {
  const end = startOfDay(later).getTime();
  const start = startOfDay(earlier).getTime();
  return Math.round((end - start) / DAY_MS);
}
