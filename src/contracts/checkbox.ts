// Contrato de props do Checkbox: o que a web e o nativo implementam igual.
// `onValueChange` é o mesmo nos dois. O `onChange` do input (web) e o `onCheckedChange` (nativo, antigo) seguem aceitos.
import type { ReactNode } from "react";

/** Props for the accessible Checkbox control. */
export interface CheckboxCoreProps {
  /** Rótulo à direita da caixa. */
  label?: ReactNode;
  /** Same as `label`: `<Checkbox>Accept the terms</Checkbox>`. `label` wins when both are given. */
  children?: ReactNode;
  /** Texto de apoio abaixo do rótulo. */
  description?: ReactNode;
  /** Etiqueta inline após o rótulo (ex.: um Badge). */
  tag?: ReactNode;
  /** Meta mono à direita da linha. */
  meta?: ReactNode;
  /** Linha com borda selecionável. */
  boxed?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  /** Receives the new state, on the web and on mobile. On mobile the old `onCheckedChange` keeps working, and with both only it runs. */
  onValueChange?: (checked: boolean) => void;
  /** Parcialmente marcada, como um "Selecionar todos" com só parte dos itens marcados. */
  indeterminate?: boolean;
  /** Erro abaixo do rótulo; marca a caixa como inválida para o leitor de tela. */
  error?: string;
}
