import type { ChangeEvent, ChangeEventHandler } from "react";

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * Junta o `onChange` nativo (evento) ao `onValueChange` (valor). Os campos que desenham um controle
 * nativo entregam o evento no `onChange`, como o React; os demais campos do refy entregam o valor.
 * `onValueChange` dá o valor também nos nativos, sem mudar o `onChange` de quem já usa.
 */
export function withValueChange<T extends Control, V>(
  onChange: ChangeEventHandler<T> | undefined,
  onValueChange: ((value: V) => void) | undefined,
  read: (event: ChangeEvent<T>) => V,
): ChangeEventHandler<T> | undefined {
  if (!onValueChange) return onChange;
  return (event) => {
    onChange?.(event);
    onValueChange(read(event));
  };
}
