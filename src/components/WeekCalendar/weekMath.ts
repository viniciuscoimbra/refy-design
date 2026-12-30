// Contas do WeekCalendar, sem React: datas locais, colunas de eventos sobrepostos e limites de mover
// e estender. O nativo usa uma cópia idêntica (packages/native/src/pure/weekMath.ts).
// Sem import do contrato: o arquivo é copiado igual para o nativo.
type WeekCalendarDate = Date | string;

const MINUTE = 60000;

/** Lê a data. "2027-01-11" vira meia-noite local (new Date leria como UTC e cairia no dia 10 no Brasil). */
export function toDate(value: WeekCalendarDate): Date {
  if (value instanceof Date) return new Date(value.getTime());
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (day) return new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3]));
  return new Date(value);
}
export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
export const addDays = (date: Date, n: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + n, date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
export const addMinutes = (date: Date, n: number) => new Date(date.getTime() + n * MINUTE);
export const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
/** Minutos desde a meia-noite do próprio dia. */
export const minutesOfDay = (date: Date) => date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
/** Dias inteiros de `from` a `to` (meia-noite a meia-noite, sem tropeçar no horário de verão). */
export const daysBetween = (from: Date, to: Date) => Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86400000);

/** Primeiro dia da semana de `date`. `firstDay` como no Intl: 1 segunda … 7 domingo. */
export function startOfWeek(date: Date, firstDay = 1) {
  const day = date.getDay() || 7;
  return addDays(startOfDay(date), -((day - firstDay + 7) % 7));
}

/** Primeiro dia da semana no idioma (Intl.Locale weekInfo), com segunda quando o motor não informa. */
export function localeFirstDay(locale: string) {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    return info.getWeekInfo?.().firstDay ?? info.weekInfo?.firstDay ?? 1;
  } catch {
    return 1;
  }
}

export interface DayItem {
  id: string;
  /** Minutos desde o começo da grade. */
  start: number;
  end: number;
}
export interface PlacedItem extends DayItem {
  /** Coluna dentro do grupo de eventos que se cruzam, de 0. */
  column: number;
  /** Quantas colunas o grupo tem. */
  columns: number;
}

/**
 * Eventos que se cruzam ficam em cascata, como nas agendas de calendário: cada grupo de eventos
 * ligados por sobreposição ganha colunas, cada evento pega a primeira livre, e a coluna diz quanto
 * ele recua na cascata.
 */
export function layoutDay(items: DayItem[]): PlacedItem[] {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end || a.id.localeCompare(b.id));
  const out: PlacedItem[] = [];
  let group: PlacedItem[] = [];
  let columnsEnd: number[] = [];
  let groupEnd = -Infinity;
  const close = () => {
    for (const item of group) item.columns = columnsEnd.length;
    group = [];
    columnsEnd = [];
  };
  for (const item of sorted) {
    if (item.start >= groupEnd) {
      close();
      groupEnd = -Infinity;
    }
    let column = columnsEnd.findIndex((end) => end <= item.start);
    if (column === -1) {
      column = columnsEnd.length;
      columnsEnd.push(item.end);
    } else columnsEnd[column] = item.end;
    const placed = { ...item, column, columns: 1 };
    group.push(placed);
    out.push(placed);
    groupEnd = Math.max(groupEnd, item.end);
  }
  close();
  return out;
}

export interface WeekBounds {
  /** Primeiro dia visível, à meia-noite. */
  weekStart: Date;
  dayCount: number;
  startHour: number;
  endHour: number;
  step: number;
}

/**
 * Move o evento `minutes` e `days`, mantendo a duração dentro da faixa de horas e dos dias visíveis.
 * Passa do limite? Para na borda.
 */
export function moveEvent(start: Date, end: Date, days: number, minutes: number, bounds: WeekBounds) {
  const duration = Math.max(bounds.step, Math.round((end.getTime() - start.getTime()) / MINUTE));
  const dayIndex = Math.min(bounds.dayCount - 1, Math.max(0, daysBetween(bounds.weekStart, start) + days));
  const day = addDays(bounds.weekStart, dayIndex);
  const first = bounds.startHour * 60;
  const last = Math.max(first, bounds.endHour * 60 - Math.min(duration, (bounds.endHour - bounds.startHour) * 60));
  const offset = Math.min(last, Math.max(first, minutesOfDay(start) + minutes));
  const nextStart = addMinutes(day, offset);
  return { start: nextStart, end: addMinutes(nextStart, duration) };
}

/** Muda o fim em `minutes`: nunca menor que um passo, nunca depois de `endHour` no mesmo dia. */
export function resizeEvent(start: Date, end: Date, minutes: number, bounds: WeekBounds) {
  const startMin = minutesOfDay(start);
  const endMin = Math.round((end.getTime() - startOfDay(start).getTime()) / MINUTE);
  const next = Math.min(bounds.endHour * 60, Math.max(startMin + bounds.step, endMin + minutes));
  return { start: new Date(start.getTime()), end: addMinutes(startOfDay(start), next) };
}

/** Arredonda minutos para o passo mais próximo. */
export const snap = (minutes: number, step: number) => Math.round(minutes / step) * step;
