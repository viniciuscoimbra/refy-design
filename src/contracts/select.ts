// Contrato de props do Select: o que a web e o nativo implementam igual.
// A web estende este tipo com os atributos do DOM; o nativo, com os do React Native.

/** Props for the Select field. */
export interface SelectCoreProps {
  label?: string;
  hint?: string;
  error?: string;
  block?: boolean;
  /** Text shown while nothing is chosen, such as "Choose". On the web it is a first empty option; in a single choice, picking it clears the value. With `multiple`, `onValueChange` receives the value of the first chosen option in list order, or an empty string when none is chosen. On mobile it stays out of the list. */
  placeholder?: string;
  /** Receives the chosen option value. On the web `onChange` keeps receiving the DOM event. */
  onValueChange?: (value: string) => void;
}

/** One choice of the Select given as data. */
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}
