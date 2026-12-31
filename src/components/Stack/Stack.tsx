import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import type { StackAlign, StackCoreProps, StackDirection, StackGap, StackJustify } from "../../contracts/stack";
import { cn } from "../../lib/cn";
import styles from "./Stack.module.css";

export type { StackAlign, StackDirection, StackGap, StackJustify };

/** Element the Stack renders. Use "ul" or "ol" when the children are `li`. Web only. */
export type StackElement = "div" | "section" | "nav" | "ul" | "ol" | "main" | "article";

/** Props for the Stack component. */
export interface StackProps extends StackCoreProps, HTMLAttributes<HTMLElement> {
  /** Element to render: "div" (default), "section", "nav", "ul", "ol", "main" or "article". Web only. */
  as?: StackElement;
}

/**
 * Stack: primitiva de layout que põe os filhos numa linha, vertical ou horizontal, com o espaço
 * entre eles tirado da escala do tema (--space-*). Só arruma: não tem papel, cor nem borda.
 */
export const Stack = forwardRef<HTMLElement, StackProps>(function Stack(
  { as: Element = "div", direction = "vertical", gap = "md", align = "stretch", justify = "start", wrap = false, className, children, ...rest },
  ref,
) {
  return (
    <Element
      ref={ref as never}
      className={cn(styles.stack, className)}
      data-direction={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? "" : undefined}
      {...rest}
    >
      {children}
    </Element>
  );
});
