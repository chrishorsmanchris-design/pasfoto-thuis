/**
 * Levertijd-schatting voor de pakketkiezer. Gaat uit van de belofte op /verzending:
 * binnen 1 werkdag naar de drukker, meestal 2 tot 3 werkdagen na bestellen in de brievenbus (Nederland).
 * Het is een schatting; de echte levertijd hangt af van de drukker en de post.
 */

export const DELIVERY_WORKDAYS = { min: 2, max: 3 } as const;

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Paaszondag (anonieme Gregoriaanse berekening). */
function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Nederlandse feestdagen waarop niet wordt gedrukt of bezorgd. */
export function holidays(year: number): Set<string> {
  const e = easter(year);
  const kingsDay = new Date(year, 3, 27);
  if (kingsDay.getDay() === 0) kingsDay.setDate(26);
  const days = [
    new Date(year, 0, 1),
    addDays(e, 1), // tweede paasdag
    kingsDay,
    addDays(e, 39), // Hemelvaart
    addDays(e, 50), // tweede pinksterdag
    new Date(year, 11, 25),
    new Date(year, 11, 26),
  ];
  if (year % 5 === 0) days.push(new Date(year, 4, 5)); // Bevrijdingsdag, eens per 5 jaar een vrije dag
  return new Set(days.map(iso));
}

export function isWorkday(d: Date): boolean {
  const day = d.getDay();
  return day !== 0 && day !== 6 && !holidays(d.getFullYear()).has(iso(d));
}

/** De n-de werkdag na `from` (de besteldag zelf telt niet mee). */
export function addWorkdays(from: Date, n: number): Date {
  let d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let left = n;
  while (left > 0) {
    d = addDays(d, 1);
    if (isWorkday(d)) left--;
  }
  return d;
}

export function deliveryWindow(orderDate: Date) {
  return { from: addWorkdays(orderDate, DELIVERY_WORKDAYS.min), to: addWorkdays(orderDate, DELIVERY_WORKDAYS.max) };
}

export const formatDay = (d: Date) => d.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" });

/** Aantal werkdagen dat `now` na `from` ligt (de dag van `from` zelf telt niet mee). */
export function workdaysSince(from: Date, now: Date = new Date()): number {
  let d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let n = 0;
  while (d < end) {
    d = addDays(d, 1);
    if (isWorkday(d)) n++;
  }
  return n;
}
