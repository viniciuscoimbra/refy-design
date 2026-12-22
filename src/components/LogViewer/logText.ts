// Texto do LogViewer sem DOM: cores ANSI viram segmentos com nome de cor (o componente troca o nome por
// token), nível lido do começo da linha e ocorrências da busca. Cópia idêntica no pacote nativo
// (packages/native/src/components/logText.ts), conferida pelo teste de paridade.

export type LogTextLevel = "debug" | "info" | "warn" | "error";
export type AnsiColor = "black" | "red" | "green" | "yellow" | "blue" | "magenta" | "cyan" | "white";

/** Trecho de uma linha com o mesmo estilo ANSI. */
export interface AnsiSegment {
  text: string;
  fg?: AnsiColor;
  bg?: AnsiColor;
  bold?: boolean;
  dim?: boolean;
  italic?: boolean;
  underline?: boolean;
}

const colors: AnsiColor[] = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];
// Qualquer sequência de escape CSI (ESC [ … letra) ou OSC (ESC ] … BEL); só as SGR ("m") mudam o estilo.
const escape = /\u001b\[([0-9;?]*)([A-Za-z])|\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)|\u001b[()][A-Za-z0-9]|\u001b[=>]/g;

type Style = Omit<AnsiSegment, "text">;

function apply(style: Style, params: string): Style {
  const codes = params === "" ? [0] : params.split(";").map((p) => Number(p) || 0);
  const next: Style = { ...style };
  for (let i = 0; i < codes.length; i++) {
    const c = codes[i];
    if (c === 0) {
      for (const key of Object.keys(next) as (keyof Style)[]) delete next[key];
    } else if (c === 1) next.bold = true;
    else if (c === 2) next.dim = true;
    else if (c === 3) next.italic = true;
    else if (c === 4) next.underline = true;
    else if (c === 22) {
      delete next.bold;
      delete next.dim;
    } else if (c === 23) delete next.italic;
    else if (c === 24) delete next.underline;
    else if (c >= 30 && c <= 37) next.fg = colors[c - 30];
    else if (c >= 90 && c <= 97) next.fg = colors[c - 90];
    else if (c === 39) delete next.fg;
    else if (c >= 40 && c <= 47) next.bg = colors[c - 40];
    else if (c >= 100 && c <= 107) next.bg = colors[c - 100];
    else if (c === 49) delete next.bg;
    // 256 cores e RGB (38;5;n, 38;2;r;g;b) não têm token: pula os parâmetros e mantém a cor atual.
    else if (c === 38 || c === 48) i += codes[i + 1] === 5 ? 2 : codes[i + 1] === 2 ? 4 : 0;
  }
  return next;
}

/** Quebra a linha em trechos de estilo ANSI; sequências que não são de cor somem. */
export function parseAnsi(input: string): AnsiSegment[] {
  const out: AnsiSegment[] = [];
  let style: Style = {};
  let last = 0;
  const push = (text: string) => {
    if (!text) return;
    const prev = out[out.length - 1];
    if (prev && sameStyle(prev, style)) prev.text += text;
    else out.push({ text, ...style });
  };
  escape.lastIndex = 0;
  for (let m = escape.exec(input); m; m = escape.exec(input)) {
    push(input.slice(last, m.index));
    if (m[2] === "m") style = apply(style, m[1]);
    last = m.index + m[0].length;
  }
  push(input.slice(last));
  return out;
}

function sameStyle(a: Style, b: Style) {
  return a.fg === b.fg && a.bg === b.bg && !!a.bold === !!b.bold && !!a.dim === !!b.dim && !!a.italic === !!b.italic && !!a.underline === !!b.underline;
}

/** O texto sem as sequências ANSI: é o que a busca, a cópia e o leitor de tela recebem. */
export function stripAnsi(input: string) {
  return input.replace(escape, "");
}

const levelPattern = /^\s*(?:\d{4}-\d{2}-\d{2}[T ][\d:.]+Z?\s+)?[[(]?(fatal|error|err|warning|warn|info|notice|debug|trace)\b[\])]?:?/i;

/** Nível lido do começo da linha ("ERROR", "[warn]", "info:"), para quem passa só `lines`. */
export function detectLevel(text: string): LogTextLevel | undefined {
  const m = levelPattern.exec(stripAnsi(text));
  if (!m) return undefined;
  const word = m[1].toLowerCase();
  if (word === "fatal" || word === "error" || word === "err") return "error";
  if (word === "warning" || word === "warn") return "warn";
  if (word === "debug" || word === "trace") return "debug";
  return "info";
}

/** Início de cada ocorrência de `query` em `text`, sem diferenciar maiúsculas, sem sobreposição. */
export function findMatches(text: string, query: string): number[] {
  if (!query) return [];
  const hay = text.toLocaleLowerCase();
  const needle = query.toLocaleLowerCase();
  const out: number[] = [];
  for (let i = hay.indexOf(needle); i !== -1; i = hay.indexOf(needle, i + needle.length)) out.push(i);
  return out;
}

/** Trecho pronto para desenhar: estilo ANSI e, se cair numa ocorrência, qual (índice na linha). */
export interface LogPiece extends AnsiSegment {
  match?: number;
}

/**
 * Corta os trechos ANSI nas ocorrências da busca (`starts`, de `findMatches`, com o mesmo `length`).
 * Uma ocorrência que atravessa dois estilos vira dois pedaços com o mesmo `match`.
 */
export function splitPieces(segments: AnsiSegment[], starts: number[], length: number): LogPiece[] {
  if (!starts.length || !length) return segments;
  const out: LogPiece[] = [];
  let offset = 0;
  for (const seg of segments) {
    const end = offset + seg.text.length;
    let cursor = offset;
    for (let k = 0; k < starts.length && cursor < end; k++) {
      const a = Math.max(starts[k], cursor);
      const b = Math.min(starts[k] + length, end);
      if (b <= a) continue;
      if (a > cursor) out.push({ ...seg, text: seg.text.slice(cursor - offset, a - offset) });
      out.push({ ...seg, text: seg.text.slice(a - offset, b - offset), match: k });
      cursor = b;
    }
    if (cursor < end) out.push({ ...seg, text: seg.text.slice(cursor - offset) });
    offset = end;
  }
  return out;
}
