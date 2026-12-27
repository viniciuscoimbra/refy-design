// Contrato de props do Money: o que a web e o nativo implementam igual.

/** Props for the Money component. */
export interface MoneyCoreProps {
  /** Amount in currency units (412.8, not cents). */
  value: number;
  /** ISO 4217 code (USD, EUR, BRL). Default: the currency of the page language (`useCurrency`). */
  currency?: string;
  /** BCP 47 tag the amount is written in. Default: the `LocaleProvider` language. */
  locale?: string;
  /** Writes `+` before positive amounts, for credits next to debits. Default false. */
  signed?: boolean;
}
