// Contrato do PaymentCardInput (curadoria lote 2, 20/12/2026): número, validade e CVV, como no Stripe.
// Só interface: o componente não guarda, não envia e não consulta nada. Web e Mobile implementam o mesmo.

/** Card brand found from the first digits. "unknown" until a prefix matches. */
export type PaymentCardBrand = "visa" | "mastercard" | "amex" | "elo" | "hipercard" | "discover" | "diners" | "unknown";

/** Field of the card form. */
export type PaymentCardField = "number" | "expiry" | "cvc" | "name";

/** Why a field is not valid yet: "incomplete" (too short or empty), "invalid" (fails Luhn or a bad month) or "expired". */
export type PaymentCardError = "incomplete" | "invalid" | "expired";

/** Layout: "auto" puts the fields in one row when the container is wide and stacks them when narrow. */
export type PaymentCardLayout = "auto" | "inline" | "stacked";

/** What `onChange` receives on every change. */
export interface PaymentCardValue {
  /** Card number, digits only. */
  number: string;
  /** Expiry as "MM/YY". */
  expiry: string;
  /** Security code, digits only. */
  cvc: string;
  /** Name on the card; empty without `showName`. */
  name: string;
  /** Brand found from the number. */
  brand: PaymentCardBrand;
  /** True when every field is filled and valid. */
  complete: boolean;
  /** Current error of each field that is not valid, shown or not. */
  errors: Partial<Record<PaymentCardField, PaymentCardError>>;
}

/** Props for the PaymentCardInput component. */
export interface PaymentCardInputCoreProps {
  /** Title of the group, also its accessible name. Default "Card details". */
  label?: string;
  /** Hides `label` from the screen and keeps it for screen readers. */
  hideLabel?: boolean;
  /** Adds the "Name on card" field, required when shown. Default `false`. */
  showName?: boolean;
  /** Called on every change with the digits, the brand, `complete` and the errors. Nothing is stored or sent. */
  onChange?: (value: PaymentCardValue) => void;
  /** Text below the fields. */
  hint?: string;
  /** Error from outside, e.g. "Card declined"; shown below the fields and colors the border. */
  error?: string;
  /** Turns off every field. */
  disabled?: boolean;
  /** "auto" (default) follows the container width; "inline" or "stacked" fix the layout. */
  layout?: PaymentCardLayout;
}
