// Contrato de props do Stack: o que a web e o nativo implementam igual.
// A web estende este tipo com os atributos do DOM e `as`; o nativo, com os do React Native.
import type { ReactNode } from "react";

export type StackDirection = "vertical" | "horizontal";
/** Steps of the theme spacing scale: none 0, xs --space-1, sm --space-2, md --space-4, lg --space-6, xl --space-8. */
export type StackGap = "none" | "xs" | "sm" | "md" | "lg" | "xl";
export type StackAlign = "stretch" | "start" | "center" | "end" | "baseline";
export type StackJustify = "start" | "center" | "end" | "space-between";

/** Props for the Stack component. */
export interface StackCoreProps {
  /** Children laid out in a line, in this order for reading and focus. */
  children?: ReactNode;
  /** Main axis. Default "vertical". */
  direction?: StackDirection;
  /** Space between children, from the theme spacing scale. Default "md". */
  gap?: StackGap;
  /** Cross axis alignment. Default "stretch". */
  align?: StackAlign;
  /** Main axis distribution. Default "start". */
  justify?: StackJustify;
  /** Children move to a new line when they do not fit. Default false. */
  wrap?: boolean;
}
