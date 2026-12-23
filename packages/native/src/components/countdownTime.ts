// Cálculo puro do Countdown: partes visíveis e texto falado. Sem React, para o teste e o nativo.
import type { CountdownFormat } from "@refy-design/web/contracts";

export type CountdownUnit = "day" | "hour" | "minute" | "second";

/** Milliseconds of a Date, ISO string or timestamp. Invalid values give NaN. */
export function toTime(value: Date | string | number | undefined): number | undefined {
  if (value == null) return undefined;
  if (value instanceof Date) return value.getTime();
  return typeof value === "number" ? value : Date.parse(value);
}

/** Whole seconds left, rounded up: the last second shows "1", never "0" before the end. */
export function secondsLeft(target: number, now: number) {
  const ms = target - now;
  return Number.isFinite(ms) && ms > 0 ? Math.ceil(ms / 1000) : 0;
}

/** Units and values shown for the seconds left. Larger units carry the total of what they cover. */
export function countdownParts(total: number, format: CountdownFormat = "auto"): { unit: CountdownUnit; value: number }[] {
  const resolved = format === "auto" ? (total >= 86400 ? "dhms" : "hms") : format;
  const s = total % 60;
  if (resolved === "ms") return [{ unit: "minute", value: Math.floor(total / 60) }, { unit: "second", value: s }];
  if (resolved === "dhm") {
    const minutes = Math.ceil(total / 60);
    return [
      { unit: "day", value: Math.floor(minutes / 1440) },
      { unit: "hour", value: Math.floor(minutes / 60) % 24 },
      { unit: "minute", value: minutes % 60 },
    ];
  }
  const m = Math.floor(total / 60) % 60;
  if (resolved === "hms") return [{ unit: "hour", value: Math.floor(total / 3600) }, { unit: "minute", value: m }, { unit: "second", value: s }];
  return [
    { unit: "day", value: Math.floor(total / 86400) },
    { unit: "hour", value: Math.floor(total / 3600) % 24 },
    { unit: "minute", value: m },
    { unit: "second", value: s },
  ];
}

/** Days, hours and minutes left, without the zero ones; seconds are left out so the text changes once a minute. */
export function spokenParts(total: number): { unit: CountdownUnit; value: number }[] {
  return [
    { unit: "day" as const, value: Math.floor(total / 86400) },
    { unit: "hour" as const, value: Math.floor(total / 3600) % 24 },
    { unit: "minute" as const, value: Math.floor(total / 60) % 60 },
  ].filter((part) => part.value > 0);
}

type ListFormatCtor = new (locale: string, options: { type: "conjunction"; style: "long" }) => { format: (items: string[]) => string };

/** "2 hours and 5 minutes" in the locale, with Intl.NumberFormat units and Intl.ListFormat. */
export function spokenDuration(total: number, locale: string, lessThanMinute: string) {
  const parts = spokenParts(total);
  if (!parts.length) return lessThanMinute;
  const words = parts.map(({ unit, value }) => new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" }).format(value));
  const List = (Intl as unknown as { ListFormat?: ListFormatCtor }).ListFormat;
  return List ? new List(locale, { type: "conjunction", style: "long" }).format(words) : words.join(", ");
}
