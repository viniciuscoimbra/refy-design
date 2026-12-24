// Conta do DateInput, igual na web e no celular (packages/native/src/pure/dateParts.ts é cópia).
// A data vive como texto "AAAA-MM-DD" e é conferida por partes, no calendário local: nunca
// `new Date("AAAA-MM-DD")`, que lê a data em UTC e volta um dia a oeste de Greenwich.

export type DateField = "day" | "month" | "year";
export interface DateDigits {
  day: string;
  month: string;
  year: string;
}
export type DateProblem = "incomplete" | "invalid" | "min" | "max" | "required";

export const EMPTY: DateDigits = { day: "", month: "", year: "" };
export const LENGTH: Record<DateField, number> = { day: 2, month: 2, year: 4 };

const pad = (n: number, size: number) => String(n).padStart(size, "0");

/** Quantos dias tem o mês (fevereiro de ano bissexto tem 29). */
export const daysIn = (year: number, month: number) => [31, (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];

/** "2000-02-29" vira dígitos; texto que não é AAAA-MM-DD vira vazio. */
export function fromIso(value: string | null | undefined): DateDigits {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  return match ? { year: match[1], month: match[2], day: match[3] } : EMPTY;
}

/** A data dos três campos em "AAAA-MM-DD", ou o motivo de não ser aceita. Vazio sem `required` não é problema. */
export function check(digits: DateDigits, limits: { min?: string; max?: string; required?: boolean } = {}): { value: string | null; problem: DateProblem | null } {
  const { day, month, year } = digits;
  if (!day && !month && !year) return { value: null, problem: limits.required ? "required" : null };
  if (day.length < 1 || month.length < 1 || year.length < 4) return { value: null, problem: "incomplete" };
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  if (!m || m > 12 || !d || d > daysIn(y, m) || y < 1) return { value: null, problem: "invalid" };
  const value = `${pad(y, 4)}-${pad(m, 2)}-${pad(d, 2)}`;
  // Texto AAAA-MM-DD compara na ordem do calendário.
  if (limits.min && value < limits.min) return { value: null, problem: "min" };
  if (limits.max && value > limits.max) return { value: null, problem: "max" };
  return { value, problem: null };
}

/** Ordem dos campos no idioma: dia/mês/ano no português e no espanhol, mês/dia/ano no inglês dos EUA. */
export function fieldOrder(locale: string): DateField[] {
  try {
    const parts = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(new Date(2000, 10, 22));
    const order = parts.map((p) => p.type).filter((t): t is DateField => t === "day" || t === "month" || t === "year");
    if (order.length === 3) return order;
  } catch {
    // Sem Intl completo (Hermes antigo): cai na ordem do português.
  }
  return ["day", "month", "year"];
}

/** Uma data colada inteira ("31/12/2000", "2000-12-31", "12/31/2000" no inglês) vira os três campos, ou null. */
export function fromPaste(text: string, order: DateField[]): DateDigits | null {
  const iso = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*$/.exec(text);
  if (iso) return { year: iso[1], month: iso[2].padStart(2, "0"), day: iso[3].padStart(2, "0") };
  const pieces = text.trim().split(/[\s./-]+/);
  if (pieces.length !== 3 || pieces.some((p) => !/^\d+$/.test(p))) return null;
  const digits = { ...EMPTY };
  order.forEach((field, i) => {
    digits[field] = field === "year" ? pieces[i] : pieces[i].padStart(2, "0");
  });
  return digits.year.length === 4 && digits.day.length <= 2 && digits.month.length <= 2 ? digits : null;
}

/** Só algarismos, no tamanho do campo. */
export const clean = (field: DateField, text: string) => text.replace(/\D/g, "").slice(0, LENGTH[field]);

/** Um campo está pronto para pular ao próximo: cheio, ou um dígito que já não pode ter segundo (dia 4–9, mês 2–9). */
export const ready = (field: DateField, text: string) => text.length >= LENGTH[field] || (field === "day" && /^[4-9]$/.test(text)) || (field === "month" && /^[2-9]$/.test(text));
