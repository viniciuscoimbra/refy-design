// Contrato do MaskedValue (curadoria lote 5, 20/12/2026): valor sensível, como saldo ou número de
// cartão, com um botão de olho que oculta e mostra, e um grupo que oculta vários de uma vez, como nos
// apps de banco. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

export type MaskedValueSize = "sm" | "md" | "lg";

/** Props for the MaskedValue component. */
export interface MaskedValueCoreProps {
  /** Language and region the component formats dates and amounts with, such as "en-US", also in what it opens inside. On the web the default is the `LocaleProvider` locale and the texts keep coming from its messages; on mobile the default is "pt-BR", the texts are in Portuguese and the number counters keep their own format. */
  locale?: string;
  /** The value. A number is formatted in the `locale` (as money with `currency`); a string is shown as is. */
  value: number | string;
  /** ISO 4217 code, e.g. "BRL". Formats a number as money and keeps the symbol in the mask: "R$ ••••". */
  currency?: string;
  /** Extra `Intl.NumberFormat` options for a number, e.g. `{ maximumFractionDigits: 0 }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** What the value is, e.g. "balance". Names the eye button: "Show balance". */
  label: string;
  /** Whether the value shows (controlled). Inside a MaskedValueGroup the group decides. */
  visible?: boolean;
  /** Whether the value starts shown when `visible` is not controlled. Default `false`. */
  defaultVisible?: boolean;
  /** Called with the new state when the eye button is pressed. */
  onVisibleChange?: (visible: boolean) => void;
  /** Text shown in place of the value when hidden. Default: "••••", with the currency symbol when there is one. */
  mask?: string;
  /** Shows the eye button next to the value. Default `true`, and `false` inside a MaskedValueGroup, whose single button controls every value. */
  toggle?: boolean;
  /** Text size: "lg" for the main balance of a screen. Default "md". */
  size?: MaskedValueSize;
  /** Shows a copy button next to the eye: it copies the real value even while hidden, as for an API key or a Pix key. On the web it uses the clipboard; on mobile the app copies in `onCopy`. */
  copyable?: boolean;
  /** Called with the real value after the copy button is pressed. */
  onCopy?: (value: string) => void;
}

/** Props for the MaskedValueGroup component. */
export interface MaskedValueGroupCoreProps {
  /** What the values are, e.g. "balances". Names the group's eye button: "Show balances". */
  label: string;
  /** Whether the values show (controlled). */
  visible?: boolean;
  /** Whether the values start shown when `visible` is not controlled. Default `false`. */
  defaultVisible?: boolean;
  /** Called with the new state when the group's eye button is pressed. */
  onVisibleChange?: (visible: boolean) => void;
  /** Where the group's eye button goes: before or after the values, or "none" to draw your own with `useMaskedValueGroup`. Default "start". */
  togglePlacement?: "start" | "end" | "none";
  /** The content, with one or more MaskedValue anywhere inside. */
  children: ReactNode;
}
