// Data relativa do CommentThread: "5 minutes ago", "yesterday", "há 3 semanas", pelo Intl do idioma.
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

/** `then` relative to `now` (both in ms). Under 45 seconds it returns `justNow`. */
export function relativeTime(then: number, now: number, locale: string, justNow: string) {
  const seconds = Math.round((then - now) / 1000);
  if (Math.abs(seconds) < 45) return justNow;
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size || unit === "minute") return format.format(Math.round(seconds / size), unit);
  }
  return justNow;
}
