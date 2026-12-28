import { addDays, startOfDay } from "../shared/date-utils";
import type { CalendarDate, CalendarEvent, DateRange } from "../shared/types";

/** Events that fall on one local calendar day. */
export interface DayEvents {
  date: CalendarDate;
  events: CalendarEvent[];
}

/** Two events whose time spans overlap. */
export interface EventOverlap {
  first: CalendarEvent;
  second: CalendarEvent;
}

/** One event placed in a day-view column. */
export interface DayEventLayout {
  event: CalendarEvent;
  column: number;
  columns: number;
}

interface VisibleEvent {
  event: CalendarEvent;
  start: number;
  end: number;
  column: number;
}

function spansOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

function dayBounds(day: CalendarDate): { start: number; end: number } {
  const start = startOfDay(day);
  return { start: start.getTime(), end: addDays(start, 1).getTime() };
}

function occursOnDay(event: CalendarEvent, day: CalendarDate): boolean {
  if (event.end.getTime() <= event.start.getTime()) return false;
  const bounds = dayBounds(day);
  return event.start.getTime() < bounds.end && event.end.getTime() > bounds.start;
}

/** Sort events by start, then end, then id. The input array is not mutated. */
export function sortEvents(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => {
    const byStart = a.start.getTime() - b.start.getTime();
    if (byStart !== 0) return byStart;
    const byEnd = a.end.getTime() - b.end.getTime();
    if (byEnd !== 0) return byEnd;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

/** Events that overlap the local day containing `day`, in sorted order. */
export function getEventsForDay(events: CalendarEvent[], day: CalendarDate): CalendarEvent[] {
  return sortEvents(events.filter((event) => occursOnDay(event, day)));
}

/** Group events onto each local day in the inclusive `range`. */
export function groupEventsByDay(events: CalendarEvent[], range: DateRange): DayEvents[] {
  const groups: DayEvents[] = [];
  let cursor = startOfDay(range.start);
  const last = startOfDay(range.end).getTime();
  while (cursor.getTime() <= last) {
    groups.push({ date: cursor, events: getEventsForDay(events, cursor) });
    cursor = addDays(cursor, 1);
  }
  return groups;
}

/** Pairs of events whose spans overlap. An event that ends when another starts does not overlap. */
export function detectOverlaps(events: CalendarEvent[]): EventOverlap[] {
  const sorted = sortEvents(events);
  const pairs: EventOverlap[] = [];
  for (let i = 0; i < sorted.length; i += 1) {
    for (let j = i + 1; j < sorted.length; j += 1) {
      const first = sorted[i];
      const second = sorted[j];
      if (spansOverlap(first.start.getTime(), first.end.getTime(), second.start.getTime(), second.end.getTime())) {
        pairs.push({ first, second });
      }
    }
  }
  return pairs;
}

/** Place one day's events into columns so overlapping events sit side by side. */
export function layoutDayEvents(events: CalendarEvent[], day: CalendarDate): DayEventLayout[] {
  const bounds = dayBounds(day);
  const visible: VisibleEvent[] = getEventsForDay(events, day).map((event) => ({
    event,
    start: Math.max(event.start.getTime(), bounds.start),
    end: Math.min(event.end.getTime(), bounds.end),
    column: 0,
  }));
  const columnEnds: number[] = [];
  for (const item of visible) {
    let column = columnEnds.findIndex((end) => end <= item.start);
    if (column === -1) {
      column = columnEnds.length;
      columnEnds.push(item.end);
    } else {
      columnEnds[column] = item.end;
    }
    item.column = column;
  }
  const layout: DayEventLayout[] = [];
  let index = 0;
  while (index < visible.length) {
    let last = index;
    let clusterEnd = visible[index].end;
    let maxColumn = visible[index].column;
    while (last + 1 < visible.length && visible[last + 1].start < clusterEnd) {
      last += 1;
      clusterEnd = Math.max(clusterEnd, visible[last].end);
      maxColumn = Math.max(maxColumn, visible[last].column);
    }
    for (let cursor = index; cursor <= last; cursor += 1) {
      layout.push({ event: visible[cursor].event, column: visible[cursor].column, columns: maxColumn + 1 });
    }
    index = last + 1;
  }
  return layout;
}
