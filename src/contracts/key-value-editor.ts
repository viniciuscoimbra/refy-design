// Contrato do KeyValueEditor (curadoria lote 6, 20/12/2026): editor de variáveis de ambiente, como nas
// configurações de projeto de uma plataforma de deploy: pares chave/valor, chave validada, valor oculto,
// colar um .env inteiro e exportar. Web e Mobile implementam o mesmo contrato.

/** One variable of a KeyValueEditor. */
export interface KeyValuePair {
  /** Name of the variable, e.g. "DATABASE_URL". */
  key: string;
  /** Value of the variable. */
  value: string;
  /** Hides this value even when `maskValues` is off, or shows it with `false` even when it is on. */
  secret?: boolean;
}

/** Props for the KeyValueEditor component. */
export interface KeyValueEditorCoreProps {
  /** The variables (controlled). */
  value?: readonly KeyValuePair[];
  /** The variables at first when `value` is not controlled. */
  defaultValue?: readonly KeyValuePair[];
  /** Called with the whole list after each change: typing, adding, removing or pasting. */
  onChange?: (pairs: KeyValuePair[]) => void;
  /** Name of the list, e.g. "Environment variables". */
  label: string;
  /** Hides saved values behind an eye button, like MaskedValue. Default `true`. */
  maskValues?: boolean;
  /** Shows "Add variable". Default `true`. */
  allowAdd?: boolean;
  /** Shows a remove button on each row. Default `true`. */
  allowRemove?: boolean;
  /** Pattern a key must match. Default: letters, digits and "_", not starting with a digit. */
  keyPattern?: RegExp;
  /** Pasting a whole .env into a key field, or into "Paste .env", turns it into rows. Default `true`. */
  allowPaste?: boolean;
  /** Shows "Copy as .env", which copies every variable in .env format. Default `false`. */
  allowExport?: boolean;
  /** Every field is read only and the buttons that change the list are gone. */
  readOnly?: boolean;
  /** Name of the key column, for a list that is not variables, e.g. "Field". Default "Key". */
  keyLabel?: string;
  /** Name of the value column. Default "Value". */
  valueLabel?: string;
  /** Text of the add button, e.g. "Add field". Default "Add variable". */
  addLabel?: string;
  /** Placeholder of an empty key. Default "KEY_NAME". */
  keyPlaceholder?: string;
  /** Placeholder of an empty value. Default "value". */
  valuePlaceholder?: string;
}
