// Contrato do InstallmentPicker (curadoria lote 5, 20/12/2026): escolha de parcelamento de um valor,
// "12x de R$ 41,58 sem juros", como no checkout das lojas brasileiras. Web e Mobile implementam o mesmo contrato.

/** One installment option of an InstallmentPicker. */
export interface InstallmentOption {
  /** Number of installments. It is also the value returned by `onChange`. */
  count: number;
  /** Amount of each installment, in currency units (41.58, not cents). */
  amount: number;
  /** Amount of the first installment when it differs from the others, e.g. when it absorbs the rounding remainder. */
  firstAmount?: number;
  /** Total paid with this option. Default `amount × count`. */
  total?: number;
  /** Monthly interest rate as a fraction (0.0199 = 1.99%). 0 or empty means interest-free. */
  rate?: number;
  /** Turns off this option. */
  disabled?: boolean;
}

export type InstallmentPickerVariant = "list" | "compact";

/** Props for the InstallmentPicker component. */
export interface InstallmentPickerCoreProps {
  /** Language and region the component formats dates and amounts with, such as "en-US", also in what it opens inside. On the web the default is the `LocaleProvider` locale and the texts keep coming from its messages; on mobile the default is "pt-BR", the texts are in Portuguese and the number counters keep their own format. */
  locale?: string;
  /** Name of the group, shown above it and read aloud. Default from the locale messages ("Installments"). */
  label?: string;
  /** Ready options, as your payment provider returns them. When given, `amount` and the rates are ignored. */
  options?: InstallmentOption[];
  /** Amount to split, in currency units. The options are computed with `computeInstallments`. */
  amount?: number;
  /** Monthly interest rate as a fraction (0.0199 = 1.99%), applied after `interestFreeUpTo` with the Price table. Default 0. */
  monthlyRate?: number;
  /** Largest number of installments. Default 12. */
  maxInstallments?: number;
  /** Options up to this count are interest-free. Default 1. */
  interestFreeUpTo?: number;
  /** Options whose installment would fall below this amount are left out, e.g. 5 for "minimum installment R$ 5". */
  minInstallmentAmount?: number;
  /** ISO 4217 currency code used to format the amounts in the `locale`. Default "BRL". */
  currency?: string;
  /** Chosen number of installments, or `null` for none. Use with `onChange`. */
  value?: number | null;
  /** Starting choice when `value` is not controlled. */
  defaultValue?: number | null;
  /** Called with the number of installments the person chose. */
  onChange?: (count: number) => void;
  /** "list" shows every option as a radio card; "compact" is a select for tight spaces. Default "list". */
  variant?: InstallmentPickerVariant;
  /** Turns off the whole group. */
  disabled?: boolean;
}
