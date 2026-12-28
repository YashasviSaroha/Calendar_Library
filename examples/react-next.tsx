"use client";

import { useCalendar } from "caliber/react";
import { formatMonthYear, getWeekdayNames } from "caliber/locale";

export default function CalendarExample() {
  const calendar = useCalendar({
    date: new Date(2026, 2, 15),
    weekStart: 1,
    fixedWeeks: true,
  });
  const labels = getWeekdayNames("en-US", "short", 1);
  const rows = calendar.grid as { date: Date; isCurrentMonth: boolean }[][];
  const current = rows.flat().find((cell) => cell.isCurrentMonth) ?? rows[0][0];

  return (
    <section>
      <header>
        <button type="button" onClick={calendar.prev}>
          Previous
        </button>
        <strong>{formatMonthYear(current.date, "en-US")}</strong>
        <button type="button" onClick={calendar.next}>
          Next
        </button>
        <button type="button" onClick={calendar.today}>
          Today
        </button>
      </header>
      <div>
        {labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      {rows.map((row) => (
        <div key={row[0].date.toISOString()}>
          {row.map((cell) => (
            <button
              key={cell.date.toISOString()}
              type="button"
              onClick={() => calendar.select(cell.date)}
            >
              {cell.date.getDate()}
            </button>
          ))}
        </div>
      ))}
    </section>
  );
}
