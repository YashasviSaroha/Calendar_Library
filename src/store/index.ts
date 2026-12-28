import { goToDate, goToToday, nextMonth, nextWeek, nextYear, prevMonth, prevWeek, prevYear } from "../navigation";
import { createSelection, type SelectionMode, type SelectionOptions, type SelectionState } from "../selection";
import type { CalendarDate } from "../shared/types";

/** Visible calendar span. */
export type CalendarView = "month" | "week" | "year";

/** Plain calendar store state. */
export interface CalendarState {
  date: CalendarDate;
  view: CalendarView;
  selection: SelectionState;
}

/** Starting values for `createCalendarStore`. */
export interface CalendarStoreOptions {
  date?: CalendarDate;
  view?: CalendarView;
  mode?: SelectionMode;
  selection?: SelectionOptions;
}

/** Tiny calendar store with navigation, selection, and view actions. */
export function createCalendarStore(initial: CalendarStoreOptions = {}) {
  const picker = createSelection(initial.mode ?? "single", initial.selection);
  let state: CalendarState = { date: goToDate(initial.date ?? goToToday()), view: initial.view ?? "month", selection: picker.initialState };
  const listeners = new Set<() => void>();
  const setState = (patch: Partial<CalendarState>) => { state = { ...state, ...patch }; listeners.forEach((listener) => listener()); };
  const shift = (step: 1 | -1) => {
    const move = state.view === "week" ? (step === 1 ? nextWeek : prevWeek) : state.view === "year" ? (step === 1 ? nextYear : prevYear) : step === 1 ? nextMonth : prevMonth;
    setState({ date: move(state.date) });
  };
  return {
    getState: () => state,
    setState,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    next: () => shift(1),
    prev: () => shift(-1),
    select: (date: CalendarDate) => setState({ date: goToDate(date), selection: picker.select(state.selection, date) }),
    setView: (view: CalendarView) => setState({ view }),
  };
}
