import { readFileSync } from "node:fs";
import { getMonthGrid } from "../dist/grid.js";

const grid = readFileSync(new URL("../dist/grid.js", import.meta.url), "utf8");
const foreign = [
  "nextMonth",
  "createSelection",
  "groupEventsByDay",
  "layoutDayEvents",
  "expandRecurrence",
  "getMonthName",
  "createCalendarStore",
  "useCalendar",
  "useSyncExternalStore",
];

const leaked = foreign.filter((name) => grid.includes(name));
if (leaked.length > 0) {
  throw new Error(`caliber/grid includes other modules: ${leaked.join(", ")}`);
}
if (/from\s+["']\.\//.test(grid)) {
  throw new Error("caliber/grid imports another local module");
}

const rows = getMonthGrid(new Date(2026, 2, 15), { weekStart: 1, fixedWeeks: true });
if (rows.length !== 6 || rows[0][0].date.getDay() !== 1) {
  throw new Error("caliber/grid did not build the expected month grid");
}

console.log("caliber/grid is standalone");
console.log(`grid.js bytes: ${Buffer.byteLength(grid)}`);
