// Contrato do ReferenceRange (lote 10, 25/12/2026): resultado de exame com a faixa de referência,
// como nos portais de paciente. Web e Mobile implementam o mesmo contrato e a mesma conta de status.

/** Where a result falls against its limits. */
export type ReferenceRangeStatus = "criticalLow" | "low" | "normal" | "high" | "criticalHigh";

/** Props for the ReferenceRange component. */
export interface ReferenceRangeCoreProps {
  /** Name of the test, e.g. "Fasting glucose". It also names the meter for screen readers. */
  label: string;
  /** The result. */
  value: number;
  /** Unit written after the numbers, e.g. "mg/dL". */
  unit?: string;
  /** Lowest normal value. The normal range includes both ends. */
  low: number;
  /** Highest normal value. */
  high: number;
  /** A result at or below this is "Critical low". */
  criticalLow?: number;
  /** A result at or above this is "Critical high". */
  criticalHigh?: number;
  /** Start of the bar. Default: one normal range below `low`, not below 0 when the limits are positive. */
  min?: number;
  /** End of the bar. Default: one normal range above `high`. A result past `min` or `max` sits at the end with an arrow. */
  max?: number;
  /** Forces the status (e.g. when the lab already flagged it). Default: worked out from the limits. */
  status?: ReferenceRangeStatus;
  /** How numbers are written, as in Intl.NumberFormat (e.g. `{ maximumFractionDigits: 1 }`). */
  formatOptions?: Intl.NumberFormatOptions;
  /** BCP 47 language for the numbers. Default: the `LocaleProvider` language on the web, pt-BR on mobile. */
  locale?: string;
}
