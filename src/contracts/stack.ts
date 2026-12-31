// Contrato de props do Stack: o que a web e o nativo implementam igual.
// A web estende este tipo com os atributos do DOM e `as`; o nativo, com os do React Native.
import type { ReactNode } from "react";

export type StackDirection = "vertical" | "horizontal";
/** Steps of the theme spacing scale by name: none 0, xs --space-1, sm --space-2, md --space-4, lg --space-6, xl --space-8. */
export type StackGapName = "none" | "xs" | "sm" | "md" | "lg" | "xl";
/** The same scale by number: `gap={4}` is --space-4, the same as "md". 0 is none. */
export type StackGapStep = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
/** Space between children: a step name ("md") or the step number of the theme scale (4). */
export type StackGap = StackGapName | StackGapStep;
export type StackAlign = "stretch" | "start" | "center" | "end" | "baseline";
/** "between" is another name for "space-between". */
export type StackJustify = "start" | "center" | "end" | "space-between" | "between";

/** Props for the Stack component. */
export interface StackCoreProps {
  /** Children laid out in a line, in this order for reading and focus. */
  children?: ReactNode;
  /** Main axis. Default "vertical". */
  direction?: StackDirection;
  /** Space between children, from the theme spacing scale: a step name ("md") or its number (4 is --space-4). Default "md". */
  gap?: StackGap;
  /** Cross axis alignment. Default "stretch". */
  align?: StackAlign;
  /** Main axis distribution. Default "start". */
  justify?: StackJustify;
  /** Children move to a new line when they do not fit. Default false. */
  wrap?: boolean;
}
