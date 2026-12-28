"use client";

import { useRef, useSyncExternalStore } from "react";
import type { GridOptions } from "../grid";
import { createCalendarStore, type CalendarStoreOptions } from "../store";
import { createCalendarSnapshot, type UseCalendarResult } from "./snapshot";

/** Options for `useCalendar`. */
export interface UseCalendarOptions extends CalendarStoreOptions, GridOptions {}

export type { UseCalendarResult };

/**
 * Subscribe to a calendar store.
 * Returns the current grid, selection, view, and navigation actions.
 */
export function useCalendar(options: UseCalendarOptions = {}): UseCalendarResult {
  const storeRef = useRef<ReturnType<typeof createCalendarStore> | null>(null);
  const optionsRef = useRef(options);
  const cacheRef = useRef<{ state: ReturnType<ReturnType<typeof createCalendarStore>["getState"]>; weekStart: GridOptions["weekStart"]; fixedWeeks: GridOptions["fixedWeeks"]; result: UseCalendarResult } | null>(null);
  optionsRef.current = options;
  if (storeRef.current === null) storeRef.current = createCalendarStore(options);
  const store = storeRef.current;

  const getSnapshot = () => {
    const state = store.getState();
    const cached = cacheRef.current;
    const weekStart = optionsRef.current.weekStart;
    const fixedWeeks = optionsRef.current.fixedWeeks;
    if (cached && cached.state === state && cached.weekStart === weekStart && cached.fixedWeeks === fixedWeeks) {
      return cached.result;
    }
    const result = createCalendarSnapshot(store, optionsRef.current);
    cacheRef.current = { state, weekStart, fixedWeeks, result };
    return result;
  };

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
