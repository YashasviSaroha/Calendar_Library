import { addDays, addMonths, startOfDay } from "../shared/date-utils";
import type { CalendarDate } from "../shared/types";

/** Local midnight one month after `date`. Missing days clamp to the month end. */
export function nextMonth(date: CalendarDate): CalendarDate {
  return addMonths(date, 1);
}

/** Local midnight one month before `date`. Missing days clamp to the month end. */
export function prevMonth(date: CalendarDate): CalendarDate {
  return addMonths(date, -1);
}

/** Local midnight seven days after `date`. */
export function nextWeek(date: CalendarDate): CalendarDate {
  return addDays(date, 7);
}

/** Local midnight seven days before `date`. */
export function prevWeek(date: CalendarDate): CalendarDate {
  return addDays(date, -7);
}

/** Local midnight one year after `date`. February 29 clamps to February 28. */
export function nextYear(date: CalendarDate): CalendarDate {
  return addMonths(date, 12);
}

/** Local midnight one year before `date`. February 29 clamps to February 28. */
export function prevYear(date: CalendarDate): CalendarDate {
  return addMonths(date, -12);
}

/** Local midnight today. */
export function goToToday(): CalendarDate {
  return startOfDay(new Date());
}

/** Local midnight on the same calendar day as `date`. */
export function goToDate(date: CalendarDate): CalendarDate {
  return startOfDay(date);
}
