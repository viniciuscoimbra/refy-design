// Valores do DataGrid sem React: formatar no idioma, ler o que se digita ou cola e montar/ler TSV.
// Sem imports: packages/native guarda cópia idêntica (src/pure/gridValues.ts), conferida no smoke test.

/** O que estas funções leem de uma coluna (DataGridColumn cabe aqui). */
export interface GridColumnLike {
  type?: "text" | "number" | "select" | "checkbox" | "date";
  options?: { value: string; label: string }[];
  format?: Intl.NumberFormatOptions;
}
type DataGridCellValue = string | number | boolean | null;

/** Resultado de ler um texto para uma coluna: o valor pronto ou o motivo de não servir. */
export type GridCoerce = { ok: true; value: DataGridCellValue } | { ok: false; reason: "number" | "date" | "option" };

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Separadores de milhar e decimal do idioma, lidos do próprio Intl. */
export function numberSeparators(locale: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  return {
    group: parts.find((part) => part.type === "group")?.value ?? ",",
    decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
  };
}

/** Número digitado ou colado: "1234.5" sempre vale; "1.234,5" vale no idioma que usa vírgula. `null` é vazio; `undefined`, inválido. */
export function parseGridNumber(text: string, locale: string): number | null | undefined {
  const raw = text.trim().replace(/[\s\u00a0\u202f]/g, "");
  if (!raw) return null;
  if (/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(raw) && !(raw.includes(".") && numberSeparators(locale).decimal !== "." && /^\d{1,3}(\.\d{3})+$/.test(raw))) return Number(raw);
  const { group, decimal } = numberSeparators(locale);
  const cleaned = raw
    .replace(new RegExp(escapeRegExp(group).replace(/\s/g, ""), "g"), "")
    .replace(new RegExp(escapeRegExp(decimal), "g"), ".")
    .replace(/[^\d.+-]/g, "");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return undefined;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : undefined;
}

const isoPattern = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Data de "YYYY-MM-DD" montada pelas partes: `new Date("2026-12-20")` é UTC e vira dia 19 a oeste de Greenwich. */
export function dateFromIso(iso: string): Date | null {
  const match = isoPattern.exec(iso);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/** "YYYY-MM-DD" de uma data local. */
export function isoFromDate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Data digitada ou colada: "YYYY-MM-DD" ou dia, mês e ano na ordem do idioma ("12/20/2026" em inglês, "20/12/2026" em português). */
export function parseGridDate(text: string, locale: string): string | null | undefined {
  const raw = text.trim();
  if (!raw) return null;
  if (isoPattern.test(raw)) return dateFromIso(raw) ? raw : undefined;
  const numbers = raw.split(/\D+/).filter(Boolean).map(Number);
  if (numbers.length !== 3) return undefined;
  const order = new Intl.DateTimeFormat(locale, { year: "numeric", month: "numeric", day: "numeric" })
    .formatToParts(new Date(2001, 10, 22))
    .map((part) => part.type)
    .filter((type) => type === "year" || type === "month" || type === "day");
  if (order.length !== 3) return undefined;
  const at = (type: string) => numbers[order.indexOf(type as never)];
  let year = at("year");
  if (year < 100) year += 2000;
  const date = new Date(year, at("month") - 1, at("day"));
  if (date.getFullYear() !== year || date.getMonth() !== at("month") - 1 || date.getDate() !== at("day")) return undefined;
  return isoFromDate(date);
}

const truthy = /^(true|1|yes|y|x|✓|✔|sim|s|sí|si|verdadeiro|verdadero)$/i;
const falsy = /^(false|0|no|n|não|nao|falso)?$/i;

/** Lê um texto para o tipo da coluna (o que se digita, escolhe ou cola). */
export function coerceGridValue(text: string, column: GridColumnLike, locale: string): GridCoerce {
  const type = column.type ?? "text";
  if (type === "number") {
    const value = parseGridNumber(text, locale);
    return value === undefined ? { ok: false, reason: "number" } : { ok: true, value };
  }
  if (type === "date") {
    const value = parseGridDate(text, locale);
    return value === undefined ? { ok: false, reason: "date" } : { ok: true, value };
  }
  if (type === "checkbox") {
    const raw = text.trim();
    if (truthy.test(raw)) return { ok: true, value: true };
    if (falsy.test(raw)) return { ok: true, value: false };
    return { ok: false, reason: "option" };
  }
  if (type === "select") {
    const raw = text.trim().toLocaleLowerCase();
    if (!raw) return { ok: true, value: null };
    const option = column.options?.find((entry) => entry.value.toLocaleLowerCase() === raw || entry.label.toLocaleLowerCase() === raw);
    return option ? { ok: true, value: option.value } : { ok: false, reason: "option" };
  }
  return { ok: true, value: text === "" ? null : text };
}

/** Valor vazio para a regra de obrigatório: `null`, texto em branco ou caixa desmarcada não contam. */
export const isEmptyGridValue = (value: unknown) => value === null || value === undefined || (typeof value === "string" && value.trim() === "");

/** Texto mostrado na célula, no idioma da página. */
export function displayGridValue(value: unknown, column: GridColumnLike, locale: string): string {
  if (value === null || value === undefined || value === "") return "";
  const type = column.type ?? "text";
  if (type === "number" && typeof value === "number") return new Intl.NumberFormat(locale, column.format).format(value);
  if (type === "date" && typeof value === "string") {
    const date = dateFromIso(value);
    return date ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date) : value;
  }
  if (type === "select") return column.options?.find((option) => option.value === value)?.label ?? String(value);
  return String(value);
}

/** Texto que vai para a área de transferência: número cru, data ISO, rótulo da opção, TRUE/FALSE. Colar de volta lê o mesmo. */
export function copyGridValue(value: unknown, column: GridColumnLike): string {
  const type = column.type ?? "text";
  if (type === "checkbox") return value ? "TRUE" : "FALSE";
  if (value === null || value === undefined) return "";
  if (type === "select") return column.options?.find((option) => option.value === value)?.label ?? String(value);
  return String(value);
}

/** Texto do editor ao começar a editar: número no idioma sem milhar, data ISO, rótulo da opção. */
export function editGridValue(value: unknown, column: GridColumnLike, locale: string): string {
  if (value === null || value === undefined) return "";
  const type = column.type ?? "text";
  if (type === "number" && typeof value === "number") return String(value).replace(".", numberSeparators(locale).decimal);
  if (type === "select") return column.options?.find((option) => option.value === value)?.label ?? String(value);
  return String(value);
}

/** Lê TSV como as planilhas copiam: tab entre colunas, quebra entre linhas, aspas para campo com tab, quebra ou aspas. */
export function parseTsv(text: string): string[][] {
  const source = text.replace(/\r\n?/g, "\n").replace(/\n$/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let index = 0;
  let quoted = false;
  while (index < source.length) {
    const char = source[index];
    if (quoted) {
      if (char === '"' && source[index + 1] === '"') {
        field += '"';
        index += 2;
        continue;
      }
      if (char === '"') {
        quoted = false;
        index += 1;
        continue;
      }
      field += char;
      index += 1;
      continue;
    }
    if (char === '"' && field === "") {
      quoted = true;
    } else if (char === "\t") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
    index += 1;
  }
  row.push(field);
  rows.push(row);
  return rows;
}

/** Monta TSV com aspas só onde precisa, para colar numa planilha ou de volta na grade. */
export function toTsv(matrix: string[][]) {
  return matrix
    .map((row) => row.map((field) => (/[\t\n"]/.test(field) ? `"${field.replace(/"/g, '""')}"` : field)).join("\t"))
    .join("\n");
}

/** Direção da ordem de uma coluna, com os nomes do `aria-sort`. */
export type GridSortDirection = "ascending" | "descending";

/**
 * Compara dois valores de célula pelo tipo da coluna: número pelo valor, caixa com falso antes de
 * verdadeiro, opção pelo texto que aparece, data pela data e texto no idioma, com "2" antes de "10".
 * Vazio fica sempre no fim, nas duas direções.
 */
export function compareGridValues(a: DataGridCellValue | undefined, b: DataGridCellValue | undefined, column: GridColumnLike, locale: string, direction: GridSortDirection = "ascending") {
  const emptyA = isEmptyGridValue(a) && (column.type ?? "text") !== "checkbox";
  const emptyB = isEmptyGridValue(b) && (column.type ?? "text") !== "checkbox";
  if (emptyA || emptyB) return emptyA === emptyB ? 0 : emptyA ? 1 : -1;
  const factor = direction === "ascending" ? 1 : -1;
  const type = column.type ?? "text";
  if (type === "number" && typeof a === "number" && typeof b === "number") return (a - b) * factor;
  if (type === "checkbox") return (Number(Boolean(a)) - Number(Boolean(b))) * factor;
  const text = (value: DataGridCellValue | undefined) => (type === "select" ? column.options?.find((option) => option.value === value)?.label ?? String(value) : String(value));
  if (type === "date") return text(a) < text(b) ? -factor : text(a) > text(b) ? factor : 0;
  return text(a).localeCompare(text(b), locale, { numeric: true, sensitivity: "base" }) * factor;
}

/** Índices das linhas na ordem da coluna; empate mantém a ordem de chegada. */
export function sortGridRows(values: (DataGridCellValue | undefined)[], column: GridColumnLike, locale: string, direction: GridSortDirection) {
  return values
    .map((value, index) => ({ value, index }))
    .sort((x, y) => compareGridValues(x.value, y.value, column, locale, direction) || x.index - y.index)
    .map((item) => item.index);
}

/**
 * Ordem de exibição a partir de uma ordem guardada por id: as linhas que já tinham lugar ficam nele,
 * as novas entram no fim na ordem em que chegaram e as que saíram somem. Assim editar uma célula da
 * coluna ordenada não faz a linha pular.
 */
export function reconcileGridOrder(savedIds: string[], ids: string[]) {
  const position = new Map(ids.map((id, index) => [id, index]));
  const order: number[] = [];
  const placed = new Set<number>();
  for (const id of savedIds) {
    const index = position.get(id);
    if (index === undefined || placed.has(index)) continue;
    order.push(index);
    placed.add(index);
  }
  ids.forEach((_, index) => {
    if (!placed.has(index)) order.push(index);
  });
  return order;
}
