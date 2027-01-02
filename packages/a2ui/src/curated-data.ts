// Conversões entre o JSON do agente e as props das famílias da curadoria, iguais na web e no
// React Native. Sem React: só dados.

/** Props já resolvidas pelo GenericBinder: valores do modelo, `setX` dos campos e `action()`. */
export type Props = Record<string, any>;

export const text = (value: unknown) => (value === undefined || value === null ? "" : String(value));
export const optionalText = (value: unknown) => (value === undefined || value === null ? undefined : String(value));
export const numberOr = (value: unknown, fallback: number | null = null) => (typeof value === "number" && Number.isFinite(value) ? value : fallback);
export const stringList = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);
export const objectList = <T>(value: unknown): T[] => (Array.isArray(value) ? (value.filter((item) => item && typeof item === "object") as T[]) : []);

/** "2026-12-24" vira meia-noite local (new Date("2026-12-24") seria UTC e cairia no dia 23 no Brasil). */
export function parseDay(value: unknown): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value));
  if (!match) return undefined;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function formatDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** `days` do Calendar no formato do Refy: `dayInfo(date)` e `isDateDisabled(date)`. */
export function calendarDays(props: Props) {
  const days = props.days && typeof props.days === "object" ? (props.days as Record<string, { text: string; label?: string; tone?: "default" | "positive" | "muted" }>) : undefined;
  const disabled = new Set(stringList(props.disabledDates));
  return {
    dayInfo: days ? (date: Date) => days[formatDay(date)] : undefined,
    isDateDisabled: disabled.size ? (date: Date) => disabled.has(formatDay(date)) : undefined,
  };
}

export interface ReactionData {
  emoji: string;
  count: number;
  reacted?: boolean;
  label?: string;
}

/** Liga ou desliga a reação da pessoa e devolve a lista nova; emoji novo entra com 1. */
export function toggleReaction(list: ReactionData[], emoji: string): ReactionData[] {
  const found = list.find((reaction) => reaction.emoji === emoji);
  if (!found) return [...list, { emoji, count: 1, reacted: true }];
  return list
    .map((reaction) =>
      reaction.emoji === emoji ? { ...reaction, reacted: !reaction.reacted, count: Math.max(0, reaction.count + (reaction.reacted ? -1 : 1)) } : reaction,
    )
    .filter((reaction) => reaction.count > 0);
}

/** Uma ação depois de gravar o valor: o contexto do evento já lê o valor novo pelo `{"@path"}`. */
export function after(props: Props, write: () => void, name = "action") {
  write();
  const fire = props[name];
  if (typeof fire === "function") void fire();
}

// ── Lote 6 ──────────────────────────────────────────────────────────────────────────────────────────

/** "2027-01-11T09:30" como hora local (sem fuso), o formato dos eventos do WeekCalendar no JSON. */
export function parseDateTime(value: unknown): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(text(value));
  if (!match) return undefined;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** Volta para o JSON em hora local; `toISOString()` passaria para UTC e mudaria a hora. */
export function formatDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${formatDay(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export interface WeekEventData {
  id: string;
  title: string;
  start: string;
  end: string;
  tone?: "primary" | "info" | "good" | "warning" | "critical" | "neutral";
  detail?: string;
  locked?: boolean;
}

/** Eventos do JSON com as datas lidas como hora local; os de data ilegível ficam de fora. */
export function weekEvents(value: unknown) {
  return objectList<WeekEventData>(value).flatMap((event) => {
    const start = parseDateTime(event.start);
    const end = parseDateTime(event.end);
    return start && end ? [{ ...event, start, end }] : [];
  });
}

/** A lista do JSON com o evento movido nas horas novas, no mesmo formato de texto. */
export function moveWeekEvent(value: unknown, id: string, start: Date, end: Date): WeekEventData[] {
  return objectList<WeekEventData>(value).map((event) => (event.id === id ? { ...event, start: formatDateTime(start), end: formatDateTime(end) } : event));
}

/** Formato de número que o Intl aceita; um formato que ele recusaria (moeda sem código) vira nenhum. */
export function safeNumberFormat(format: unknown): Intl.NumberFormatOptions | undefined {
  if (!format || typeof format !== "object") return undefined;
  try {
    new Intl.NumberFormat("en", format as Intl.NumberFormatOptions);
    return format as Intl.NumberFormatOptions;
  } catch {
    return undefined;
  }
}

/** Colunas do DataGrid com o formato conferido, para a tela não quebrar com um JSON ruim. */
export function gridColumns<T extends { format?: unknown }>(value: unknown): T[] {
  return objectList<T>(value).map((column) => ({ ...column, format: safeNumberFormat(column.format) }));
}

/** Id estável da linha: o campo `rowKey` (padrão "id") ou a posição. */
export function gridRowId(rowKey: unknown) {
  const key = optionalText(rowKey) ?? "id";
  return (row: Record<string, unknown>, index: number) => {
    const id = row?.[key];
    return id === undefined || id === null || id === "" ? String(index) : String(id);
  };
}

/** Expressão regular do texto do agente; uma inválida vira o padrão do componente. */
export function safeRegExp(source: unknown): RegExp | undefined {
  if (typeof source !== "string" || !source) return undefined;
  try {
    return new RegExp(source);
  } catch {
    return undefined;
  }
}

// ── Peças que já existiam no Refy ───────────────────────────────────────────────────────────────────

/** Lista de números do JSON; o que não é número finito sai. */
export const numberList = (value: unknown): number[] => (Array.isArray(value) ? value.filter((n): n is number => typeof n === "number" && Number.isFinite(n)) : []);

/** O formato do Intl do JSON como função de texto (formatY, formatValue), na língua do aparelho. */
export function numberFormatter(format: unknown): ((value: number) => string) | undefined {
  const options = safeNumberFormat(format);
  if (!options) return undefined;
  const intl = new Intl.NumberFormat(undefined, options);
  return (value: number) => intl.format(value);
}

export type TableRow = Record<string, string | number | boolean | null>;

export interface TableColumnData {
  key: string;
  header: string;
  align?: "left" | "right" | "num";
  sortable?: boolean;
  filterable?: boolean;
  format?: unknown;
}

/** Colunas da Table: a célula mostra `row[key]`, número no formato da coluna; ordena pelo valor cru. */
export function tableColumns(value: unknown) {
  return objectList<TableColumnData>(value).map(({ format, ...column }) => {
    const formatNumber = numberFormatter(format);
    const cellText = (row: TableRow) => {
      const cell = row?.[column.key];
      if (cell === null || cell === undefined) return "";
      if (typeof cell === "number") return formatNumber ? formatNumber(cell) : String(cell);
      return String(cell);
    };
    return {
      ...column,
      cell: cellText,
      sortValue: (row: TableRow) => {
        const cell = row?.[column.key];
        return typeof cell === "number" || typeof cell === "string" ? cell : cell === null || cell === undefined ? null : String(cell);
      },
      filterValue: cellText,
    };
  });
}

/** Respostas do Questionnaire: só texto, por id próprio; número ou lixo no modelo não chega ao `.trim()`. */
export function answerMap(value: unknown): Record<string, string> {
  // Mapa vazio (não undefined) mantém o formulário controlado quando o agente limpa o caminho; sem
  // protótipo, uma pergunta com id "constructor" não acha uma função herdada.
  const out: Record<string, string> = Object.create(null);
  if (!value || typeof value !== "object" || Array.isArray(value)) return out;
  for (const [key, answer] of Object.entries(value as Record<string, unknown>)) if (typeof answer === "string") out[key] = answer;
  return out;
}
