// Contrato de props do Input: o que a web e o nativo implementam igual.
// A web estende este tipo com os atributos do DOM; o nativo, com os do React Native.
import type { ReactNode } from "react";

/** Props for the text Input field. */
export interface InputCoreProps {
  /** Rótulo mono uppercase acima do campo. */
  label?: string;
  /** Texto de apoio abaixo do campo. */
  hint?: string;
  /** Mensagem de erro (substitui hint e pinta a borda). */
  error?: string;
  /** Conteúdo fixo à esquerda (ícone ou prefixo tipo "example.com/"). */
  prefix?: ReactNode;
  /** Conteúdo fixo à direita (ícone ou sufixo). */
  suffix?: ReactNode;
  block?: boolean;
  /** Shows a copy button at the end of the field, for a read-only invite link, an API key or a Pix code. On the web it copies the value to the clipboard; on mobile the app copies in `onCopy`. */
  copyable?: boolean;
  /** Called with the value when the copy button is pressed. On mobile, copy here (for example with expo-clipboard). */
  onCopy?: (value: string) => void;
  /** Receives the typed text, on the web and on mobile. On the web `onChange` keeps receiving the DOM event; on mobile `onChangeText` keeps working, and with both only `onChangeText` runs. */
  onValueChange?: (value: string) => void;
}
