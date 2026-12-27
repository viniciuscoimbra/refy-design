// Contrato de props do StickyBar e do StickyFooter: o que a web e o nativo implementam igual.
import type { ReactNode } from "react";

/** Props for the StickyBar component. */
export interface StickyBarCoreProps {
  title: ReactNode;
  meta?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  visible?: boolean;
}

/** Props for the StickyFooter component. */
export interface StickyFooterCoreProps {
  start?: ReactNode;
  children?: ReactNode;
  /**
   * `sticky` (default) stays at the end of the nearest scroll container; `fixed` stays at the bottom of the screen.
   * On the web `fixed` inserts a spacer so it does not cover content; on mobile it is placed over the bottom of its
   * parent, and the screen leaves room for it.
   */
  position?: "sticky" | "fixed";
}
