// Lógica pura do JsonTreeView, sem React: igual na web e no celular (packages/native/src/pure/jsonTree.ts
// é cópia deste arquivo). Transforma um valor JSON em linhas com id, rótulo, tipo e prévia, e escreve o
// caminho de cada uma como JavaScript ou como JSON Pointer. Os tipos repetem os do contrato
// (contracts/json-tree-view.ts) para este arquivo ser igual nas duas cópias.
type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
type JsonPathFormat = "js" | "pointer";

export type JsonKind = "object" | "array" | "string" | "number" | "boolean" | "null";
export type JsonSegment = string | number;

export interface JsonRow {
  /** "#" seguido do JSON Pointer: único mesmo com chave vazia, com "." ou com "/". */
  id: string;
  /** Chave do objeto ou posição na lista; a raiz sozinha usa o nome dado. */
  label: string;
  kind: JsonKind;
  /** Texto da linha para string, number, boolean e null; vazio para objeto e lista. */
  preview: string;
  /** Quantos itens o objeto ou a lista tem. */
  count: number;
  segments: JsonSegment[];
  value: JsonValue;
  depth: number;
  children?: JsonRow[];
}

const escapePointer = (key: string) => key.replace(/~/g, "~0").replace(/\//g, "~1");
const identifier = /^[A-Za-z_$][\w$]*$/;

export const jsonKind = (value: unknown): JsonKind =>
  value === null ? "null" : Array.isArray(value) ? "array" : typeof value === "object" ? "object" : typeof value === "string" ? "string" : typeof value === "number" ? "number" : typeof value === "boolean" ? "boolean" : "null";

/** Prévia de um valor simples. Texto longo é cortado por caractere (não por unidade UTF-16) e ganha reticências. */
export function jsonPreview(value: JsonValue, maxStringLength = 80): string {
  if (typeof value === "string") {
    const chars = Array.from(value);
    const cut = chars.length > maxStringLength ? `${chars.slice(0, Math.max(0, maxStringLength)).join("")}…` : value;
    return JSON.stringify(cut);
  }
  if (value === null || typeof value !== "object") return String(value);
  return "";
}

/** Caminho de uma linha. "js": data.items[0]["first-name"]; "pointer": /items/0/first-name. */
export function jsonPath(segments: JsonSegment[], format: JsonPathFormat = "js", rootName = "data"): string {
  if (format === "pointer") return segments.map((s) => `/${escapePointer(String(s))}`).join("");
  return segments.reduce<string>((path, s) => (typeof s === "number" ? `${path}[${s}]` : identifier.test(s) ? `${path}.${s}` : `${path}[${JSON.stringify(s)}]`), rootName);
}

/**
 * Linhas de um valor JSON. Objeto ou lista na raiz viram as linhas de cima; um valor simples vira uma
 * linha só com o nome da raiz. Objeto e lista vazios não abrem: mostram {} e [] como prévia.
 */
export function jsonRows(data: JsonValue, { rootName = "data", maxStringLength = 80 }: { rootName?: string; maxStringLength?: number } = {}): JsonRow[] {
  const seen = new Set<object>();
  const row = (value: JsonValue, label: string, segments: JsonSegment[], depth: number): JsonRow => {
    const kind = jsonKind(value);
    const id = `#${segments.map((s) => `/${escapePointer(String(s))}`).join("")}`;
    if (kind !== "object" && kind !== "array") return { id, label, kind, preview: jsonPreview(value, maxStringLength), count: 0, segments, value, depth };
    const entries: [JsonSegment, JsonValue][] = kind === "array" ? (value as JsonValue[]).map((v, i) => [i, v]) : Object.entries(value as Record<string, JsonValue>);
    // Objeto montado em código pode apontar para si mesmo; JSON de verdade não, então a volta para no primeiro reencontro.
    if (seen.has(value as object)) return { id, label, kind, preview: kind === "array" ? "[…]" : "{…}", count: 0, segments, value, depth };
    seen.add(value as object);
    const children = entries.length ? entries.map(([k, v]) => row(v, k === "" ? '""' : String(k), [...segments, k], depth + 1)) : undefined;
    seen.delete(value as object);
    return { id, label, kind, preview: entries.length ? "" : kind === "array" ? "[]" : "{}", count: entries.length, segments, value, depth, children };
  };
  const root = row(data, rootName, [], 0);
  return root.children ?? [root];
}

/** Ids das linhas que abrem até `depth` níveis (1 abre só as de cima). */
export function jsonExpandedIds(rows: JsonRow[], depth: number): string[] {
  const out: string[] = [];
  const walk = (list: JsonRow[], level: number) => {
    for (const r of list) {
      if (!r.children || level > depth) continue;
      out.push(r.id);
      walk(r.children, level + 1);
    }
  };
  walk(rows, 1);
  return out;
}

/** Mapa de id para linha, para achar caminho e valor da linha escolhida. */
export function jsonIndex(rows: JsonRow[]): Map<string, JsonRow> {
  const map = new Map<string, JsonRow>();
  const walk = (list: JsonRow[]) => list.forEach((r) => (map.set(r.id, r), r.children && walk(r.children)));
  walk(rows);
  return map;
}
