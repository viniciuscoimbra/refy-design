// Contrato do Countdown (curadoria lote 3, 20/12/2026): contagem regressiva de oferta, como na
// Amazon e no Mercado Livre. Web e Mobile implementam o mesmo contrato.

/** Which units show. "auto" shows days only while one day or more is left. "dhm" leaves the seconds out, as on a free-trial banner; its minutes round up, so "0 min" never shows before the end. */
export type CountdownFormat = "dhms" | "dhm" | "hms" | "ms" | "auto";

/** "inline" is one line of text; "boxes" puts each unit in a box with its name below. */
export type CountdownVariant = "inline" | "boxes";

export type CountdownSize = "sm" | "md" | "lg";

export type CountdownTone = "neutral" | "success" | "info" | "warn" | "danger";

/** Props for the Countdown component. */
export interface CountdownCoreProps {
  /** When the countdown ends: a Date, an ISO string or a timestamp in milliseconds. */
  to: Date | string | number;
  /** The current time for the first render, so server and browser show the same value. The clock takes over after mounting. */
  now?: Date | string | number;
  /** Units shown. Default "auto". */
  format?: CountdownFormat;
  /** Default "inline". */
  variant?: CountdownVariant;
  /** Text before the time, also read by screen readers, e.g. "Offer ends in". */
  label?: string;
  /** Text shown and announced once when the time is up. Default "Ended". */
  completedLabel?: string;
  /** Called once when the time is up, also when `to` is already in the past. */
  onComplete?: () => void;
  /** Default "md". */
  size?: CountdownSize;
  /** Color of the digits or boxes. Default "neutral". */
  tone?: CountdownTone;
}
