// Regras de horário do TimePicker, sem React: a cópia nativa (packages/native) segue estas mesmas.

/** "HH:mm" → minutes since midnight, or null when it is not a valid time. */
export function toMinutes(value: string | null | undefined): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value ?? "");
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h < 24 && m < 60 ? h * 60 + m : null;
}

/** Minutes since midnight → "HH:mm". Wraps around the day. */
export function fromMinutes(total: number): string {
  const day = ((Math.round(total) % 1440) + 1440) % 1440;
  return `${String(Math.floor(day / 60)).padStart(2, "0")}:${String(day % 60).padStart(2, "0")}`;
}

/**
 * Reads what people type: "9", "930", "9:30", "09.30", "21h", "21h30", "9pm", "9:30 p. m.".
 * Returns "HH:mm" or null.
 */
export function parseTime(text: string): string | null {
  let s = text.toLowerCase().replace(/[\s\u00a0\u202f.]/g, "");
  if (!s) return null;
  let meridiem: "a" | "p" | null = null;
  const marker = /(a|p)m?$/.exec(s);
  if (marker) {
    meridiem = marker[1] as "a" | "p";
    s = s.slice(0, marker.index);
  }
  s = s.replace(/h$/, "");
  let h: number;
  let m: number;
  const split = /^(\d{1,2})[:h](\d{1,2})$/.exec(s);
  if (split) {
    h = Number(split[1]);
    m = Number(split[2]);
  } else if (/^\d{1,4}$/.test(s)) {
    if (s.length <= 2) {
      h = Number(s);
      m = 0;
    } else {
      h = Number(s.slice(0, s.length - 2));
      m = Number(s.slice(-2));
    }
  } else {
    return null;
  }
  if (meridiem) {
    if (h < 1 || h > 12) return null;
    h = (h % 12) + (meridiem === "p" ? 12 : 0);
  }
  if (h > 23 || m > 59) return null;
  return fromMinutes(h * 60 + m);
}

/** "HH:mm" in the language's clock: "09:30" in pt-BR, "9:30 AM" in en. */
export function formatTime(value: string, locale: string): string {
  const minutes = toMinutes(value);
  if (minutes === null) return value;
  const date = new Date(Date.UTC(2000, 0, 1, Math.floor(minutes / 60), minutes % 60));
  // Relógio de 24h escreve a hora com dois dígitos ("09:30"); o de 12h não ("9:30 AM").
  const options = new Intl.DateTimeFormat(locale, { hour: "numeric", timeZone: "UTC" }).resolvedOptions() as { hourCycle?: string };
  const cycle = options.hourCycle;
  const hour = cycle === "h23" || cycle === "h24" ? "2-digit" : "numeric";
  return new Intl.DateTimeFormat(locale, { hour, minute: "2-digit", timeZone: "UTC" }).format(date);
}

/** IANA zone of the device. */
export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** Offset of a zone from UTC in minutes at `date`, read from `Intl` (follows daylight saving). */
export function timeZoneOffset(timeZone: string, date: Date = new Date()): number {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    }).formatToParts(date);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"));
    return Math.round((asUtc - Math.floor(date.getTime() / 60000) * 60000) / 60000);
  } catch {
    return 0;
  }
}

/** -180 → "GMT-3"; 330 → "GMT+5:30"; 0 → "GMT". */
export function offsetLabel(minutes: number): string {
  if (minutes === 0) return "GMT";
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  const rest = abs % 60;
  return `GMT${sign}${Math.floor(abs / 60)}${rest ? `:${String(rest).padStart(2, "0")}` : ""}`;
}

/** "Europe/Lisbon" → "Lisbon"; "America/Sao_Paulo" → "Sao Paulo". */
export function timeZoneCity(timeZone: string): string {
  return (timeZone.split("/").pop() ?? timeZone).replace(/_/g, " ");
}

/** Zone name in the language, from `Intl` ("Brasilia Time", "Horário de Brasília"). Falls back to the city of the id. */
export function timeZoneName(timeZone: string, locale: string, date: Date = new Date()): string {
  try {
    const name = new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "longGeneric" as "long" })
      .formatToParts(date)
      .find((p) => p.type === "timeZoneName")?.value;
    if (name && !/^(GMT|UTC)([+\-−]|$)/.test(name)) return name;
  } catch {
    // Engine without longGeneric: the city of the id is still readable.
  }
  return timeZoneCity(timeZone);
}

/** Current time in a zone, as minutes since midnight. */
export function nowIn(timeZone: string, date: Date = new Date()): number {
  const utc = date.getUTCHours() * 60 + date.getUTCMinutes();
  return (((utc + timeZoneOffset(timeZone, date)) % 1440) + 1440) % 1440;
}

/** Times of the list, from `min` to `max` every `step` minutes. */
export function timeOptions(step: number, min = "00:00", max = "23:59"): string[] {
  const from = toMinutes(min) ?? 0;
  const to = toMinutes(max) ?? 1439;
  const every = Math.max(1, Math.round(step));
  const out: string[] = [];
  for (let t = from; t <= to; t += every) out.push(fromMinutes(t));
  return out;
}

/** Same wall time in another zone: { value: "HH:mm", dayShift: -1 | 0 | 1 }. */
export function convertTime(value: string, fromZone: string, toZone: string, date: Date = new Date()) {
  const minutes = toMinutes(value) ?? 0;
  const shifted = minutes - timeZoneOffset(fromZone, date) + timeZoneOffset(toZone, date);
  const dayShift = shifted < 0 ? -1 : shifted >= 1440 ? 1 : 0;
  return { value: fromMinutes(shifted), dayShift };
}
