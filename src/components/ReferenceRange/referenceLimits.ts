// Sem React nem CSS: a mesma conta na web e no celular (packages/native/src/pure/referenceLimits.ts é cópia).
export type ReferenceRangeStatus = "criticalLow" | "low" | "normal" | "high" | "criticalHigh";

export interface ReferenceLimits {
  low: number;
  high: number;
  criticalLow?: number;
  criticalHigh?: number;
}

const finite = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

/**
 * Status de um valor pelos limites. A faixa normal inclui as pontas (70 a 99 aceita 70 e 99). Fora dela,
 * o valor igual ou além de `criticalLow` / `criticalHigh` é crítico; o resto é baixo ou alto.
 */
export function referenceStatus(value: number, { low, high, criticalLow, criticalHigh }: ReferenceLimits): ReferenceRangeStatus {
  if (value >= low && value <= high) return "normal";
  if (value < low) return finite(criticalLow) && value <= criticalLow ? "criticalLow" : "low";
  return finite(criticalHigh) && value >= criticalHigh ? "criticalHigh" : "high";
}

export interface ReferenceScaleInput extends ReferenceLimits {
  value: number;
  min?: number;
  max?: number;
}

/** Posições em porcentagem da barra (0 = ponta de início, 100 = ponta de fim). */
export interface ReferenceScale {
  min: number;
  max: number;
  /** Onde fica o ponto do valor, já preso entre 0 e 100. */
  position: number;
  /** O valor passou da ponta de início ou da de fim da barra. */
  outside: "below" | "above" | null;
  /** Começo e fim da faixa normal. */
  normal: [number, number];
  /** Fim da zona crítica baixa e começo da zona crítica alta, quando existem. */
  criticalLow: number | null;
  criticalHigh: number | null;
}

/**
 * Extremos da barra e posições. Sem `min`/`max`, a barra vai uma faixa normal inteira além de cada limite
 * (sem passar de 0 quando os limites são positivos), para a faixa normal ocupar o terço do meio; zona
 * crítica fora disso não aparece. O valor não muda os extremos: fora deles, fica preso
 * na ponta e `outside` diz de que lado.
 */
export function referenceScale({ value, low, high, criticalLow, criticalHigh, min, max }: ReferenceScaleInput): ReferenceScale {
  const lo = Math.min(low, high);
  const hi = Math.max(low, high);
  const span = hi - lo || Math.abs(hi) || 1;
  let start = finite(min) ? min : lo - span;
  if (!finite(min) && lo >= 0) start = Math.max(0, start);
  let end = finite(max) ? max : hi + span;
  if (!(end > start)) end = start + span;
  const pct = (n: number) => Math.min(100, Math.max(0, ((n - start) / (end - start)) * 100));
  const v = finite(value) ? value : start;
  return {
    min: start,
    max: end,
    position: pct(v),
    outside: v < start ? "below" : v > end ? "above" : null,
    normal: [pct(lo), pct(hi)],
    criticalLow: finite(criticalLow) ? pct(criticalLow) : null,
    criticalHigh: finite(criticalHigh) ? pct(criticalHigh) : null,
  };
}
