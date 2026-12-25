// Contrato de props do Textarea: o que a web e o nativo implementam igual.
// A web estende este tipo com os atributos do DOM; o nativo, com os do React Native.

/** Props for the Textarea field. */
export interface TextareaCoreProps {
  label?: string;
  hint?: string;
  error?: string;
  block?: boolean;
  /** Mostra embaixo do campo quantos caracteres foram digitados, e o limite quando há `maxLength` (`42/280`). */
  showCount?: boolean;
  /** Receives the typed text, on the web and on mobile. On the web `onChange` keeps receiving the DOM event; on mobile `onChangeText` keeps working, and with both only `onChangeText` runs. */
  onValueChange?: (value: string) => void;
}
