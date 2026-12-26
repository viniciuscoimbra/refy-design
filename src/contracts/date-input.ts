// Contrato do DateInput (curadoria lote 7, 24/12/2026): data digitada em dia, mês e ano, sem
// calendário, para datas que a pessoa já sabe (nascimento, emissão e validade de documento). Para
// escolher uma data num calendário, use o DatePicker. Web e Mobile implementam o mesmo contrato.

/** Why a typed date is not accepted. */
export type DateInputProblem = "incomplete" | "invalid" | "min" | "max" | "required";

/** Props for the DateInput component. */
export interface DateInputCoreProps {
  /** Language and region of the date, which sets the order of day, month and year, such as "en-US". On the web the default is the `LocaleProvider` locale and the texts keep coming from its messages; on mobile the default is "pt-BR" and the texts are in Portuguese. */
  locale?: string;
  /** Name of the date, shown above the fields and read with each of them, e.g. "Date of birth". */
  label: string;
  /** The date as "YYYY-MM-DD", or null while there is none. A null sent back while the person is still typing does not clear what they typed. */
  value?: string | null;
  /** First date, when it controls itself. */
  defaultValue?: string | null;
  /** Called with "YYYY-MM-DD" when the three fields make a real date inside `min` and `max`, and with null otherwise. */
  onChange?: (value: string | null) => void;
  /** Earliest date accepted, "YYYY-MM-DD". */
  min?: string;
  /** Latest date accepted, "YYYY-MM-DD". */
  max?: string;
  /** Says "Enter the date" when the fields are left empty. */
  required?: boolean;
  disabled?: boolean;
  /** Help text below the fields, e.g. "You must be 18 or older". */
  hint?: string;
  /** Error from the app (shown instead of the component's own). */
  error?: string;
}
