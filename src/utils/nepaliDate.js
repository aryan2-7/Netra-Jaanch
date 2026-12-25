/**
 * Turns a normal date into the Nepali date (Bikram Sambat).
 * Month lengths change every year and follow no formula, so they come from a table. The same numbers are in
 * nepali-datetime and medic/bikram-sambat (compared on 25 Dec 2026). Later years can still change when the
 * official calendar for them is published.
 */
const FIRST_YEAR = 2082;
const FIRST_DAY = Date.UTC(2025, 3, 14); // 1 Baisakh 2082
const MONTH_DAYS = [
  [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 2082
  [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 2083
  [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], // 2084
  [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30], // 2085
  [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 2086
  [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30], // 2087
  [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30], // 2088
  [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 2089
  [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 2090
];

/** Returns { year, month (1 to 12), day }, or null outside 2082 to 2090. */
export function toNepaliDate(value) {
  const date = new Date(value);
  let left = Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - FIRST_DAY) / 86400000);
  if (!(left >= 0)) return null;
  for (let y = 0; y < MONTH_DAYS.length; y += 1) {
    for (let m = 0; m < 12; m += 1) {
      if (left < MONTH_DAYS[y][m]) return { year: FIRST_YEAR + y, month: m + 1, day: left + 1 };
      left -= MONTH_DAYS[y][m];
    }
  }
  return null;
}
