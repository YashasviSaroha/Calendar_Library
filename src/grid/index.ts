import {
  addDays,
  diffInDays,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "../shared/date-utils";
import type { CalendarDate, WeekStart } from "../shared/types";

/** One day in a month or week view. */
export interface DayCell {
  date: CalendarDate;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
}

/** Options shared by the month grid helpers. */
export interface GridOptions {
  weekStart?: WeekStart;
  fixedWeeks?: boolean;
}

/** Options for the seven days of one week. */
export interface WeekOptions {
  weekStart?: WeekStart;
}

function cellFor(date: CalendarDate, month: CalendarDate, today: CalendarDate): DayCell {
  const weekday = date.getDay();
  return {
    date,
    isCurrentMonth: isSameMonth(date, month),
    isToday: isSameDay(date, today),
    isWeekend: weekday === 0 || weekday === 6,
  };
}

/**
 * Days that fill the month containing `date`, padded to whole weeks.
 * `fixedWeeks` always returns 6 rows of 7 days.
 */
export function getDayCells(date: CalendarDate, options: GridOptions = {}): DayCell[] {
  const weekStart = options.weekStart ?? 0;
  const month = startOfMonth(date);
  const today = startOfDay(new Date());
  const gridStart = startOfWeek(month, weekStart);
  const monthEnd = addDays(startOfMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1)), -1);
  const lastWeekStart = startOfWeek(monthEnd, weekStart);
  const naturalDays = diffInDays(lastWeekStart, gridStart) + 7;
  const total = options.fixedWeeks ? 42 : naturalDays;
  const cells: DayCell[] = [];
  for (let index = 0; index < total; index += 1) {
    cells.push(cellFor(addDays(gridStart, index), month, today));
  }
  return cells;
}

/** The month grid as rows of 7 day cells. */
export function getMonthGrid(date: CalendarDate, options: GridOptions = {}): DayCell[][] {
  const cells = getDayCells(date, options);
  const rows: DayCell[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    rows.push(cells.slice(index, index + 7));
  }
  return rows;
}

/** The 7 day cells of the week that contains `date`. */
export function getWeekDays(date: CalendarDate, options: WeekOptions = {}): DayCell[] {
  const weekStart = options.weekStart ?? 0;
  const month = startOfMonth(date);
  const today = startOfDay(new Date());
  const start = startOfWeek(date, weekStart);
  const days: DayCell[] = [];
  for (let index = 0; index < 7; index += 1) {
    days.push(cellFor(addDays(start, index), month, today));
  }
  return days;
}

/** Local midnight on the first day of each month in `year`. */
export function getYearMonths(year: number): CalendarDate[] {
  const months: CalendarDate[] = [];
  for (let month = 0; month < 12; month += 1) {
    months.push(new Date(year, month, 1));
  }
  return months;
}
