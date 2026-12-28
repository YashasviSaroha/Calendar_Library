/** A calendar instant. Day-level logic treats this as local midnight. */
export type CalendarDate = Date;

/** First day of the week. 0 is Sunday and 6 is Saturday. */
export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** An inclusive span between two dates. */
export interface DateRange {
  start: CalendarDate;
  end: CalendarDate;
}

/** A calendar event. `end` is exclusive for timed events and for all-day spans. */
export interface CalendarEvent {
  id: string;
  title: string;
  start: CalendarDate;
  end: CalendarDate;
  allDay?: boolean;
  meta?: Record<string, unknown>;
}
