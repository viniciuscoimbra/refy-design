// Contrato do InlineEdit (curadoria lote 4, 20/12/2026): texto que vira campo ao clicar, como o
// título de um card em ferramentas de tarefas e documentos. Web e Mobile implementam o mesmo contrato.

export type InlineEditSize = "sm" | "md" | "lg";

/** Props for the InlineEdit component. */
export interface InlineEditCoreProps {
  /** What the text is, e.g. "Title". Names the field and the button: "Edit title: Launch plan". */
  label: string;
  /** Saved text. Use with `onConfirm` to keep it in your state. */
  value?: string;
  /** Starting text when `value` is not controlled. */
  defaultValue?: string;
  /** Called with the new text when the person confirms a change. Return a Promise to show "Saving…"; if it rejects, the field stays open with the error (a rejected string is shown as is). */
  onConfirm?: (value: string) => void | Promise<void>;
  /** Called when the person cancels with Esc or the cancel button. */
  onCancel?: () => void;
  /** Checks the text before it is confirmed. Return a message to block it and show the error, or `undefined` when it is fine. */
  validate?: (value: string) => string | undefined;
  /** Text shown when there is no value. Default "Add title", from the locale and `label`. */
  placeholder?: string;
  /** Edits in a multi-line field: Enter adds a line and Ctrl or Cmd + Enter confirms. */
  multiline?: boolean;
  /** Confirms when the field loses focus. Default `true`; with `false`, leaving the field cancels. */
  confirmOnBlur?: boolean;
  /** Shows the confirm and cancel buttons next to the field. Default `true`. */
  showActions?: boolean;
  /** Longest text allowed, in characters. */
  maxLength?: number;
  /** Text size: "lg" for a page title, "sm" for a table cell. Default "md". */
  size?: InlineEditSize;
  /** Shows the text without letting it be edited. */
  disabled?: boolean;
  /** What opens the field: one click or tap (default), or `doubleClick`, as in a table cell that a single click only selects. Enter, F2 and screen readers still open it at once. */
  activateOn?: "click" | "doubleClick";
  /** Makes the text a heading of this level, for the title of a page or a section: `1` gives an `<h1>` around the edit button on the web and a header for screen readers on mobile. Default: no heading. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}
