import { isSameDay, startOfDay } from "../shared/date-utils";
import type { CalendarDate, WeekStart } from "../shared/types";

/** How dates are chosen. */
export type SelectionMode = "single" | "range" | "multi";

/** Limits applied when a date is selected. */
export interface SelectionOptions {
  min?: CalendarDate;
  max?: CalendarDate;
  disabledDates?: CalendarDate[];
  disabledWeekdays?: WeekStart[];
}

/** Plain state for one selected day. */
export interface SingleSelectionState {
  mode: "single";
  selected: CalendarDate | null;
}

/** Plain state for an inclusive date range. */
export interface RangeSelectionState {
  mode: "range";
  start: CalendarDate | null;
  end: CalendarDate | null;
}

/** Plain state for several selected days. */
export interface MultiSelectionState {
  mode: "multi";
  selected: CalendarDate[];
}

/** Serializable selection state for any mode. */
export type SelectionState = SingleSelectionState | RangeSelectionState | MultiSelectionState;

/** Pure helpers bound to one selection mode and its limits. */
export interface Selection {
  initialState: SelectionState;
  select: (state: SelectionState, date: CalendarDate) => SelectionState;
  isSelected: (state: SelectionState, date: CalendarDate) => boolean;
  isInRange: (state: SelectionState, date: CalendarDate) => boolean;
  isDisabled: (date: CalendarDate) => boolean;
  clear: () => SelectionState;
}

function emptyState(mode: SelectionMode): SelectionState {
  if (mode === "single") return { mode, selected: null };
  if (mode === "range") return { mode, start: null, end: null };
  return { mode, selected: [] };
}

function copyDay(date: CalendarDate): CalendarDate {
  return startOfDay(date);
}

function dayTime(date: CalendarDate): number {
  return startOfDay(date).getTime();
}

function inRange(date: CalendarDate, start: CalendarDate, end: CalendarDate): boolean {
  const time = dayTime(date);
  return time >= dayTime(start) && time <= dayTime(end);
}

/**
 * Create pure selection helpers for single, range, or multi mode.
 * Returned state is a plain object. Input dates are never mutated.
 */
export function createSelection(mode: SelectionMode, options: SelectionOptions = {}): Selection {
  const min = options.min ? copyDay(options.min) : undefined;
  const max = options.max ? copyDay(options.max) : undefined;
  const disabledDates = (options.disabledDates ?? []).map(copyDay);
  const disabledWeekdays = [...(options.disabledWeekdays ?? [])];

  const isDisabled = (date: CalendarDate): boolean => {
    const day = copyDay(date);
    if (min && day.getTime() < min.getTime()) return true;
    if (max && day.getTime() > max.getTime()) return true;
    if (disabledWeekdays.includes(day.getDay() as WeekStart)) return true;
    return disabledDates.some((disabled) => isSameDay(disabled, day));
  };

  const select = (state: SelectionState, date: CalendarDate): SelectionState => {
    if (state.mode !== mode || isDisabled(date)) return state;
    const day = copyDay(date);
    if (state.mode === "single") return { mode: "single", selected: day };
    if (state.mode === "multi") {
      const exists = state.selected.some((selected) => isSameDay(selected, day));
      const selected = exists
        ? state.selected.filter((selected) => !isSameDay(selected, day)).map(copyDay)
        : [...state.selected.map(copyDay), day].sort((a, b) => a.getTime() - b.getTime());
      return { mode: "multi", selected };
    }
    if (!state.start || state.end) return { mode: "range", start: day, end: null };
    if (day.getTime() < state.start.getTime()) return { mode: "range", start: day, end: copyDay(state.start) };
    return { mode: "range", start: copyDay(state.start), end: day };
  };

  const isSelected = (state: SelectionState, date: CalendarDate): boolean => {
    if (state.mode === "single") return state.selected !== null && isSameDay(state.selected, date);
    if (state.mode === "multi") return state.selected.some((selected) => isSameDay(selected, date));
    if (!state.start) return false;
    if (!state.end) return isSameDay(state.start, date);
    return inRange(date, state.start, state.end);
  };

  const isInRange = (state: SelectionState, date: CalendarDate): boolean => {
    if (state.mode !== "range" || !state.start || !state.end) return false;
    return inRange(date, state.start, state.end);
  };

  return { initialState: emptyState(mode), select, isSelected, isInRange, isDisabled, clear: () => emptyState(mode) };
}
