// TagsInput (curadoria lote 2): texto vira etiqueta, como em GitHub, Linear, Ant e Mantine.

/** Props for the TagsInput component. */
export interface TagsInputCoreProps {
  /** Visible label above the field, also its accessible name. E.g. "Labels". */
  label: string;
  /** Hides `label` from the screen and keeps it for screen readers. */
  hideLabel?: boolean;
  /** Controlled list of tags. */
  value?: string[];
  /** Tags at first (uncontrolled). Default `[]`. */
  defaultValue?: string[];
  /** Called with the new list when a tag is added or removed. */
  onChange?: (tags: string[]) => void;
  /** Text inside the empty field, e.g. "Add a label". */
  placeholder?: string;
  /** Most tags allowed. Past it the field says the limit was reached. */
  max?: number;
  /** Accepts the same tag twice. Default `false` (comparison ignores case). */
  allowDuplicates?: boolean;
  /** Checks a tag before it is added; return a message to refuse it and show the message. */
  validate?: (tag: string) => string | undefined;
  /** Known tags offered in a list under the field; the field still accepts new ones. */
  suggestions?: string[];
  /** Text below the field. */
  hint?: string;
  /** Error below the field; colors the border. */
  error?: string;
  /** Turns off the field and the remove buttons. */
  disabled?: boolean;
}
