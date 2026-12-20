// Cálculo puro da UptimeBar: janela de dias e porcentagem. Sem React, para o teste e o nativo.
import type { UptimeDay, UptimeStatus } from "@refy-design/web/contracts";

/** Local calendar day of a "YYYY-MM-DD" string or Date; a date-only string is never shifted by the time zone. */
export function parseDay(value: string | Date): Date {
  if (value instanceof Date) return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const parsed = new Date(value);
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** The last `count` days ending on the last given day (or today), with missing days as "nodata". */
export function uptimeWindow(days: UptimeDay[], count: number, today = new Date()): (UptimeDay & { day: Date })[] {
  const byDay = new Map(days.map((d) => [key(parseDay(d.date)), d]));
  const end = days.length ? parseDay(days[days.length - 1].date) : parseDay(today);
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (count - 1 - i));
    const found = byDay.get(key(day));
    return found ? { ...found, day } : { date: day, status: "nodata" as UptimeStatus, day };
  });
}

const statusUptime: Partial<Record<UptimeStatus, number>> = { operational: 100, degraded: 100, partial: 50, major: 0 };

/** Uptime from 0 to 100 over the days, or null without any counted day. Maintenance and "nodata" are left out. */
export function uptimePercent(days: UptimeDay[]): number | null {
  let sum = 0;
  let count = 0;
  for (const d of days) {
    if (d.status === "nodata" || d.status === "maintenance") continue;
    sum += Math.max(0, Math.min(100, d.uptime ?? statusUptime[d.status] ?? 100));
    count += 1;
  }
  return count ? sum / count : null;
}

/** "99.92%" in the locale; cut, not rounded, so 99.999 never shows as 100%. */
export function formatUptime(percent: number, locale: string) {
  const cut = Math.floor(percent * 100 + 1e-6) / 100;
  return new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cut / 100);
}

/** How many days fit: the full range, or 60 or 30 when the bar is narrower than 6 px per day. */
export function fitRange(range: number, width: number) {
  const fit = Math.floor(width / 6);
  if (fit >= range) return range;
  for (const step of [60, 30]) if (step < range && fit >= step) return step;
  return Math.min(range, 30);
}
