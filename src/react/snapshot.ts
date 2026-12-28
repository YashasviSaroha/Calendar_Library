import { getMonthGrid, getWeekDays, getYearMonths, type DayCell, type GridOptions } from "../grid";
import { goToToday } from "../navigation";
import type { SelectionState } from "../selection";
import type { CalendarDate } from "../shared/types";
import type { CalendarView, createCalendarStore } from "../store";

type CalendarStore = ReturnType<typeof createCalendarStore>;

/** Values returned by `useCalendar`. */
export interface UseCalendarResult {
  grid: DayCell[][] | DayCell[] | CalendarDate[];
  selection: SelectionState;
  view: CalendarView;
  next: () => void;
  prev: () => void;
  today: () => void;
  select: (date: CalendarDate) => void;
}

/** Build the hook result from the current store state. */
export function createCalendarSnapshot(store: CalendarStore, options: GridOptions = {}): UseCalendarResult {
  const state = store.getState();
  const grid =
    state.view === "week"
      ? getWeekDays(state.date, options)
      : state.view === "year"
        ? getYearMonths(state.date.getFullYear())
        : getMonthGrid(state.date, options);
  return {
    grid,
    selection: state.selection,
    view: state.view,
    next: store.next,
    prev: store.prev,
    today: () => store.setState({ date: goToToday() }),
    select: store.select,
  };
}
