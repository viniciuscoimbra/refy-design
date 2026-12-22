// Arquivo .env sem DOM: ler (comentários, aspas, export), escrever e validar as chaves. Cópia idêntica
// no pacote nativo (packages/native/src/components/envText.ts), conferida pelo teste de paridade.

/** Um par lido de um .env. */
export interface EnvPair {
  key: string;
  value: string;
}

/** Nome de variável de ambiente: letra ou "_" e depois letras, números e "_". */
export const ENV_KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

export type EnvKeyProblem = "invalid" | "duplicate" | "empty";

/** Um texto colado parece um .env quando tem mais de uma linha ou começa com `CHAVE=`. */
export function looksLikeEnv(text: string) {
  const t = text.trim();
  return /[\r\n]/.test(t) || /^(?:export\s+)?[A-Za-z_][A-Za-z0-9_.-]*\s*=/.test(t);
}

const unescapeDouble = (s: string) => s.replace(/\\([nrt"\\$])/g, (_, c: string) => (c === "n" ? "\n" : c === "r" ? "\r" : c === "t" ? "\t" : c));

/**
 * Lê um .env: ignora linhas vazias e comentários (#), aceita `export CHAVE=valor`, valor entre aspas
 * duplas (com \n e várias linhas), entre aspas simples (literal) ou sem aspas (o " #" em diante é
 * comentário). Linhas sem "=" contam em `skipped`.
 */
export function parseEnv(text: string): { pairs: EnvPair[]; skipped: number } {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const pairs: EnvPair[] = [];
  let skipped = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith("#")) continue;
    const m = /^(?:export\s+)?([^=\s]+)\s*=\s*(.*)$/.exec(line);
    if (!m) {
      skipped++;
      continue;
    }
    const key = m[1];
    let rest = m[2];
    let value: string;
    const quote = rest[0];
    if (quote === '"' || quote === "'" || quote === "`") {
      // Procura a aspa de fechamento, que pode estar em outra linha.
      let body = rest.slice(1);
      let close = findClose(body, quote);
      while (close === -1 && i + 1 < lines.length) {
        i++;
        body += "\n" + lines[i];
        close = findClose(body, quote);
      }
      if (close === -1) close = body.length;
      value = body.slice(0, close);
      if (quote === '"') value = unescapeDouble(value);
    } else {
      const hash = rest.search(/\s#/);
      if (hash !== -1) rest = rest.slice(0, hash);
      value = rest.trim();
    }
    pairs.push({ key, value });
  }
  return { pairs, skipped };
}

function findClose(body: string, quote: string) {
  for (let i = 0; i < body.length; i++) {
    if (body[i] === "\\" && quote === '"') i++;
    else if (body[i] === quote) return i;
  }
  return -1;
}

/** Escreve um .env: `CHAVE=valor`, com aspas duplas quando o valor tem espaço, #, aspas ou quebra de linha. */
export function toEnv(pairs: readonly EnvPair[]) {
  return pairs
    .filter((p) => p.key.trim())
    .map(({ key, value }) => {
      const needsQuotes = /[\s#"'`\\=$]/.test(value);
      const v = needsQuotes ? `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r")}"` : value;
      return `${key.trim()}=${v}`;
    })
    .join("\n")
    .concat(pairs.some((p) => p.key.trim()) ? "\n" : "");
}

/**
 * Problema de cada chave, na ordem: "empty" (sem chave, mas com valor), "invalid" (fora do padrão) ou
 * "duplicate" (a mesma chave já apareceu numa linha anterior). Linha toda vazia não é erro.
 */
export function envKeyProblems(pairs: readonly EnvPair[], pattern: RegExp = ENV_KEY_PATTERN): (EnvKeyProblem | undefined)[] {
  const seen = new Set<string>();
  return pairs.map(({ key, value }) => {
    const k = key.trim();
    if (!k) return value ? "empty" : undefined;
    if (!pattern.test(k)) return "invalid";
    if (seen.has(k)) return "duplicate";
    seen.add(k);
    return undefined;
  });
}
