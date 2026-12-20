// Regras puras do Mentions: achar o gatilho no cursor, filtrar sem acento, inserir e manter as
// menções no lugar quando o texto muda. O Mobile tem uma cópia igual (packages/native).
import type { MentionOption, MentionRef } from "@refy-design/web/contracts";

/** Sem acento e sem caixa: "João" e "joao" batem. */
export const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const MAX_QUERY = 40;

export interface MentionQuery {
  trigger: string;
  /** Posição do gatilho. */
  start: number;
  /** O que veio depois do gatilho até o cursor. */
  query: string;
}

/**
 * Gatilho válido antes do cursor: no começo do texto ou depois de espaço ou "(", sem espaço até o
 * cursor e fora de uma menção existente. "ana@x.com" não abre a lista.
 */
export function findQuery(text: string, caret: number, triggers: string[], mentions: MentionRef[]): MentionQuery | null {
  for (let i = caret - 1; i >= 0 && caret - i <= MAX_QUERY + 2; i--) {
    const char = text[i];
    if (/\s/.test(char)) return null;
    const trigger = triggers.find((t) => text.startsWith(t, i) && i + t.length <= caret);
    if (!trigger) continue;
    const before = i === 0 ? "" : text[i - 1];
    if (before && !/[\s(]/.test(before)) continue;
    if (mentions.some((m) => i >= m.start && i < m.end)) return null;
    return { trigger, start: i, query: text.slice(i + trigger.length, caret) };
  }
  return null;
}

/** Filtra por trecho do nome; quem começa com o texto vem primeiro. */
export function filterOptions(options: MentionOption[], query: string, limit: number): MentionOption[] {
  const q = normalize(query.trim());
  if (!q) return options.slice(0, limit);
  const scored: [number, MentionOption][] = [];
  for (const option of options) {
    const name = normalize(option.label);
    const at = name.indexOf(q);
    if (at < 0) continue;
    const wordStart = at === 0 ? 0 : /\s/.test(name[at - 1]) ? 1 : 2;
    scored.push([wordStart, option]);
  }
  return scored.sort((a, b) => a[0] - b[0]).slice(0, limit).map(([, option]) => option);
}

/** Trecho do nome que bate com a busca, em posições do nome original (para destacar). */
export function matchRange(label: string, query: string): [number, number] | null {
  const q = normalize(query.trim());
  if (!q) return null;
  let flat = "";
  const origin: number[] = [];
  Array.from(label).reduce((offset, char) => {
    const n = normalize(char);
    for (let k = 0; k < n.length; k++) origin.push(offset);
    flat += n;
    return offset + char.length;
  }, 0);
  const at = flat.indexOf(q);
  if (at < 0) return null;
  const last = origin[at + q.length - 1];
  return [origin[at], last + (label.codePointAt(last)! > 0xffff ? 2 : 1)];
}

const sameText = (text: string, m: MentionRef) => text.slice(m.start, m.end) === m.trigger + m.label;
const byStart = (a: MentionRef, b: MentionRef) => a.start - b.start;

/** Menções de opções conhecidas já presentes no texto inicial (o nome mais longo ganha). */
export function scanMentions(text: string, options: MentionOption[], triggers: string[]): MentionRef[] {
  const found: MentionRef[] = [];
  const sorted = [...options].sort((a, b) => b.label.length - a.label.length);
  for (let i = 0; i < text.length; i++) {
    if (i > 0 && !/[\s(]/.test(text[i - 1])) continue;
    const trigger = triggers.find((t) => text.startsWith(t, i));
    if (!trigger) continue;
    const option = sorted.find((o) => text.startsWith(o.label, i + trigger.length));
    if (!option) continue;
    const end = i + trigger.length + option.label.length;
    found.push({ id: option.id, label: option.label, trigger, start: i, end });
    i = end - 1;
  }
  return found;
}

/** Mantém as menções coerentes com um texto que mudou por fora (valor controlado). */
export function reconcile(prev: string, next: string, mentions: MentionRef[]): MentionRef[] {
  if (prev === next) return mentions.filter((m) => sameText(next, m));
  let p = 0;
  const shortest = Math.min(prev.length, next.length);
  while (p < shortest && prev[p] === next[p]) p++;
  let s = 0;
  while (s < shortest - p && prev[prev.length - 1 - s] === next[next.length - 1 - s]) s++;
  const prevEnd = prev.length - s;
  const delta = next.length - prev.length;
  return mentions
    .flatMap((m) => {
      if (m.end <= p) return [m];
      if (m.start >= prevEnd) return [{ ...m, start: m.start + delta, end: m.end + delta }];
      return [];
    })
    .filter((m) => sameText(next, m))
    .sort(byStart);
}

export interface MentionEdit {
  text: string;
  mentions: MentionRef[];
  /** Cursor a aplicar quando a edição foi ampliada (menção apagada inteira). */
  caret?: number;
}

/**
 * Edição do usuário. Apagar parte de uma menção apaga a menção inteira, como no Slack; digitar
 * dentro dela a desfaz e o texto fica comum.
 */
export function applyEdit(prev: string, next: string, mentions: MentionRef[]): MentionEdit {
  if (next.length < prev.length) {
    let p = 0;
    while (p < next.length && prev[p] === next[p]) p++;
    let s = 0;
    while (s < next.length - p && prev[prev.length - 1 - s] === next[next.length - 1 - s]) s++;
    const removedEnd = prev.length - s;
    const inserted = next.slice(p, next.length - s);
    if (!inserted) {
      let from = p;
      let to = removedEnd;
      for (const m of mentions) {
        if (m.end > from && m.start < to) {
          from = Math.min(from, m.start);
          to = Math.max(to, m.end);
        }
      }
      if (from !== p || to !== removedEnd) {
        const text = prev.slice(0, from) + prev.slice(to);
        const delta = to - from;
        const kept = mentions
          .filter((m) => m.end <= from || m.start >= to)
          .map((m) => (m.start >= to ? { ...m, start: m.start - delta, end: m.end - delta } : m));
        return { text, mentions: kept, caret: from };
      }
    }
  }
  return { text: next, mentions: reconcile(prev, next, mentions) };
}

/**
 * Troca "@an" (do gatilho ao cursor) por "@Ana Souza " e devolve o cursor depois do espaço.
 * `null` quando não cabe em `maxLength`.
 */
export function insertMention(
  text: string,
  mentions: MentionRef[],
  at: MentionQuery,
  caret: number,
  option: MentionOption,
  maxLength?: number,
): MentionEdit | null {
  const token = at.trigger + option.label;
  const spaced = text[caret] === " " ? token : `${token} `;
  const next = text.slice(0, at.start) + spaced + text.slice(caret);
  if (maxLength !== undefined && next.length > maxLength) return null;
  const delta = next.length - text.length;
  const ref: MentionRef = { id: option.id, label: option.label, trigger: at.trigger, start: at.start, end: at.start + token.length };
  const kept = mentions
    .filter((m) => m.end <= at.start || m.start >= caret)
    .map((m) => (m.start >= caret ? { ...m, start: m.start + delta, end: m.end + delta } : m));
  return { text: next, mentions: [...kept, ref].sort(byStart), caret: at.start + token.length + 1 };
}
