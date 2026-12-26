// Lógica pura do Ticket, sem React: igual na web e no celular (packages/native/src/pure/ticketData.ts é
// cópia deste arquivo). Tira campo vazio, põe os selos de necessidade especial por último e escreve cada
// hora no fuso do lugar. Os tipos repetem os do contrato (contracts/ticket.ts) para o arquivo ser igual
// nas duas cópias.
interface Field {
  label: string;
  value?: string | number | null;
  emphasis?: boolean;
}
interface Badge {
  label: string;
  assistance?: boolean;
}
interface Place {
  timeZone?: string;
}
interface Time {
  label: string;
  scheduled: Date | string;
  current?: Date | string;
  place?: "from" | "to";
}

export interface TicketTimeRow {
  label: string;
  /** Hora planejada, já formatada. */
  scheduled: string;
  /** Hora nova, formatada, só quando mudou. */
  current?: string;
  changed: boolean;
}

/** Vazio é undefined, null ou texto em branco. O número 0 é valor. */
export const isEmptyValue = (value: unknown) => value === undefined || value === null || (typeof value === "string" && value.trim() === "");

/** Campos com valor, na ordem dada. */
export const visibleFields = <F extends Field>(fields: F[] | undefined): F[] => (fields ?? []).filter((f) => f && !isEmptyValue(f.label) && !isEmptyValue(f.value));

/** Selos com texto; os de necessidade especial vão por último, sem mudar a ordem dentro de cada grupo. */
export const orderedBadges = <B extends Badge>(badges: B[] | undefined): B[] => {
  const list = (badges ?? []).filter((b) => b && !isEmptyValue(b.label));
  return [...list.filter((b) => !b.assistance), ...list.filter((b) => b.assistance)];
};

/** Date ou ISO 8601 vira instante; o resto vira undefined. */
export function toInstant(value: unknown): Date | undefined {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value;
  if (typeof value !== "string" || value.trim() === "") return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** Fuso que o Intl conhece; um nome errado vindo do JSON não derruba o bilhete, cai no fuso do aparelho. */
export function safeTimeZone(zone: string | undefined): string | undefined {
  if (!zone) return undefined;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return zone;
  } catch {
    return undefined;
  }
}

const defaultFormat: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" };

export function formatTicketTime(date: Date, { locale, timeZone, format }: { locale?: string; timeZone?: string; format?: Intl.DateTimeFormatOptions } = {}): string {
  const options = { ...(format ?? defaultFormat), timeZone: safeTimeZone(timeZone) };
  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return new Intl.DateTimeFormat(undefined, options).format(date);
  }
}

/**
 * Horas do bilhete, cada uma no fuso do seu lugar (`place`, padrão "from"), ou no fuso geral quando o
 * lugar não diz. Hora planejada inválida some; hora atual igual à planejada (mesmo instante) não conta
 * como mudança.
 */
export function ticketTimes(
  times: Time[] | undefined,
  { from, to, timeZone, locale, format }: { from?: Place; to?: Place; timeZone?: string; locale?: string; format?: Intl.DateTimeFormatOptions } = {},
): TicketTimeRow[] {
  const rows: TicketTimeRow[] = [];
  for (const time of times ?? []) {
    if (!time || isEmptyValue(time.label)) continue;
    const scheduled = toInstant(time.scheduled);
    if (!scheduled) continue;
    const zone = (time.place === "to" ? to?.timeZone : from?.timeZone) ?? timeZone;
    const options = { locale, timeZone: zone, format };
    const current = toInstant(time.current);
    const changed = !!current && current.getTime() !== scheduled.getTime();
    rows.push({ label: time.label, scheduled: formatTicketTime(scheduled, options), current: changed ? formatTicketTime(current!, options) : undefined, changed });
  }
  return rows;
}
