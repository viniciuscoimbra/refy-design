// Contrato de props do Chip: o que a web e o nativo implementam igual.
// A web estende este tipo com os atributos do DOM; o nativo, com os do React Native.
import type { ReactNode } from "react";

export type ChipTone = "neutral" | "critical" | "warning" | "success" | "info";
export type ChipSelectionMode = "toggle" | "radio";

/** Props for the selectable Chip control. */
export interface ChipCoreProps {
  /** Seleção compacta embutida em campos; filtro preserva o padrão. */
  variant?: "filter" | "selection";
  /** Estado selecionado (filtro ativo). */
  selected?: boolean;
  /** Contador à direita (ex.: número de itens no filtro). */
  count?: number;
  /** Ponto semântico opcional para filtros de severidade/status. */
  tone?: ChipTone;
  /** Toggle usa `aria-pressed`; radio usa `role=radio` + `aria-checked`. */
  selectionMode?: ChipSelectionMode;
  /** Revela o check animado quando selecionado. */
  showCheck?: boolean;
  /** Ícone de fechar — dispara onRemove. */
  removable?: boolean;
  onRemove?: () => void;
  leadingIcon?: ReactNode;
  children: ReactNode;
  /** Value of the chip inside a ChipGroup. Defaults to the text of `children`. */
  value?: string;
}

export type ChipGroupMode = "single" | "multiple";

/** Props for the group that gives Chips radio or toggle semantics. */
export interface ChipGroupCoreProps {
  /** Visible label of the group, with the field label tokens. */
  label: ReactNode;
  /** `single`: one chip at a time, as radios. `multiple`: each chip toggles. Default `single`. */
  mode?: ChipGroupMode;
  /** Selected value (`single`) or values (`multiple`), controlled. */
  value?: string | string[];
  /** Initial selection in uncontrolled state. */
  defaultValue?: string | string[];
  /** Receives the value (`single`) or the list of values (`multiple`). */
  onChange?: (value: string | string[]) => void;
  /** Hides the label visually; it keeps naming the group. */
  hideLabel?: boolean;
  /** Chips with `value` (or plain text children). */
  children: ReactNode;
}
