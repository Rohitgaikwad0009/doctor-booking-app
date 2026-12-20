// Dates are "YYYY-MM-DD" and times are "HH:MM", both in the clinic's local time.

export const DAYS_AHEAD = 14;

const DAY_MS = 24 * 60 * 60 * 1000;
// India is UTC+5:30 all year, with no daylight saving.
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

// 09:00 to 16:30: the last appointment ends at 17:00.
export const SLOT_TIMES = Array.from({ length: 16 }, (_, i) => {
  const minutes = 9 * 60 + i * 30;
  const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mm = String(minutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
});

function clinicNow(now: Date) {
  const iso = new Date(now.getTime() + IST_OFFSET_MS).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

/** Today and the following days, 14 in all, without Sundays. */
export function bookableDates(now: Date): string[] {
  const today = Date.parse(clinicNow(now).date);
  return Array.from({ length: DAYS_AHEAD }, (_, i) => new Date(today + i * DAY_MS))
    .filter((day) => day.getUTCDay() !== 0)
    .map((day) => day.toISOString().slice(0, 10));
}

/** Times on a date that haven't started yet. Empty if the date can't be booked. */
export function openTimes(date: string, now: Date): string[] {
  if (!bookableDates(now).includes(date)) return [];
  const current = clinicNow(now);
  return date === current.date ? SLOT_TIMES.filter((t) => t > current.time) : SLOT_TIMES;
}

/** Returns the trimmed name, or null if it isn't valid. */
export function cleanName(input: string): string | null {
  const name = input.trim().replace(/\s+/g, " ");
  return name.length >= 1 && name.length <= 100 ? name : null;
}

/** Returns a 10-digit Indian mobile number, or null. Accepts a +91 or 0 prefix. */
export function cleanPhone(input: string): string | null {
  if (!/^[\d\s+()-]+$/.test(input)) return null;
  let digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function dateParts(date: string) {
  const d = new Date(date);
  return {
    weekday: WEEKDAYS[d.getUTCDay()],
    day: d.getUTCDate(),
    month: MONTHS[d.getUTCMonth()],
    year: d.getUTCFullYear(),
  };
}

export function formatDate(date: string): string {
  const { weekday, day, month, year } = dateParts(date);
  return `${weekday}, ${day} ${month} ${year}`;
}

export function formatTime(time: string): string {
  const [h, m] = time.split(":");
  const hour = Number(h);
  return `${hour % 12 || 12}:${m} ${hour < 12 ? "AM" : "PM"}`;
}
