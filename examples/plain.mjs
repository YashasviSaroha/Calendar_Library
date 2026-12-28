import { getMonthGrid } from "../dist/grid.js";
import { nextMonth } from "../dist/navigation.js";
import { formatMonthYear } from "../dist/locale.js";

const march = new Date(2026, 2, 15);
const rows = getMonthGrid(march, { weekStart: 1, fixedWeeks: true });
const april = nextMonth(march);

console.log(formatMonthYear(march, "en-US"));
console.log("weeks:", rows.length);
console.log("first day:", rows[0][0].date.toDateString());
console.log("next month:", april.toDateString());
