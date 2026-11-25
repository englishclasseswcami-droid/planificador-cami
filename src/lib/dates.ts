import type { Format } from "./types";

const TIME_ZONE = "UTC";

export function parseISODate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatISODate(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(iso: string, days: number) {
  const date = parseISODate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return formatISODate(date);
}

export function weekdayIndex(iso: string) {
  return (parseISODate(iso).getUTCDay() + 6) % 7;
}

export function startOfWeek(iso: string) {
  return addDays(iso, -weekdayIndex(iso));
}

export function todayBA(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function rhythmFormat(weekdayMon0: number): Format | null {
  if (weekdayMon0 === 0 || weekdayMon0 === 4) return "video";
  if (weekdayMon0 === 2) return "carrusel";
  return null;
}

export function defaultFormat(iso: string): Format {
  return rhythmFormat(weekdayIndex(iso)) ?? "video";
}

export const WEEKDAY_SHORT = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];

function formatParts(iso: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("es-AR", { ...options, timeZone: TIME_ZONE }).format(
    parseISODate(iso),
  );
}

function capitalize(value: string) {
  return value.charAt(0).toLocaleUpperCase("es-AR") + value.slice(1);
}

export function formatWeekdayDate(iso: string) {
  return capitalize(formatParts(iso, { weekday: "long", day: "numeric", month: "short" }));
}

export function formatWeekTitle(start: string) {
  const end = addDays(start, 6);
  const startLabel = formatParts(start, { day: "numeric", month: "short" });
  const endLabel = formatParts(end, { day: "numeric", month: "short", year: "numeric" });
  return `${startLabel} – ${endLabel}`;
}

export function formatMonthTitle(year: number, month: number) {
  const iso = `${year}-${String(month).padStart(2, "0")}-01`;
  return capitalize(formatParts(iso, { month: "long", year: "numeric" }));
}

export function formatShortDate(iso: string) {
  return formatParts(iso, { day: "numeric", month: "short", year: "numeric" });
}

export function monthGrid(year: number, month: number) {
  const monthKey = `${year}-${String(month).padStart(2, "0")}`;
  const first = `${monthKey}-01`;
  const nextMonth = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const last = addDays(nextMonth, -1);
  const start = startOfWeek(first);
  const end = addDays(startOfWeek(last), 6);
  const cells: { date: string; inMonth: boolean }[] = [];
  for (let date = start; date <= end; date = addDays(date, 1)) {
    cells.push({ date, inMonth: date.startsWith(monthKey) });
  }
  return cells;
}

export function shiftMonth(year: number, month: number, delta: number) {
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}
