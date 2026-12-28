import { addDays } from "../shared/date-utils";
import type { CalendarDate, WeekStart } from "../shared/types";

/** Name length passed to `Intl.DateTimeFormat`. */
export type LocaleFormat = "long" | "short" | "narrow";

const REFERENCE_SUNDAY = new Date(2026, 0, 4, 12);

function formatter(locale: string | undefined, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(locale, options);
}

/** Localized month name for the month that contains `date`. */
export function getMonthName(date: CalendarDate, locale?: string, format: LocaleFormat = "long"): string {
  return formatter(locale, { month: format }).format(date);
}

/** Seven weekday names, starting on `weekStart`. */
export function getWeekdayNames(
  locale?: string,
  format: LocaleFormat = "short",
  weekStart: WeekStart = 0,
): string[] {
  const formatWeekday = formatter(locale, { weekday: format });
  const names: string[] = [];
  for (let index = 0; index < 7; index += 1) {
    const weekday = ((weekStart + index) % 7) as WeekStart;
    names.push(formatWeekday.format(addDays(REFERENCE_SUNDAY, weekday)));
  }
  return names;
}

/** Format `date` with `Intl.DateTimeFormat`. The default is a numeric local date. */
export function formatDate(
  date: CalendarDate,
  locale?: string,
  options: Intl.DateTimeFormatOptions = { year: "numeric", month: "numeric", day: "numeric" },
): string {
  return formatter(locale, options).format(date);
}

interface LocaleWeekInfo {
  firstDay: number;
}

function readWeekInfo(locale: Intl.Locale): LocaleWeekInfo {
  const extended = locale as Intl.Locale & {
    weekInfo?: LocaleWeekInfo;
    getWeekInfo?: () => LocaleWeekInfo;
  };
  if (typeof extended.getWeekInfo === "function") return extended.getWeekInfo();
  if (extended.weekInfo) return extended.weekInfo;
  throw new Error("Intl week info is not available");
}

/** First day of the week for `locale`. 0 is Sunday and 1 is Monday. */
export function getFirstDayOfWeek(locale?: string): WeekStart {
  const resolved = new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale);
  return (readWeekInfo(resolved).firstDay % 7) as WeekStart;
}

/** Localized month and year, such as March 2026. */
export function formatMonthYear(date: CalendarDate, locale?: string): string {
  return formatter(locale, { month: "long", year: "numeric" }).format(date);
}
