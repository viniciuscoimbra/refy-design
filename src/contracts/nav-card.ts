// Contrato de props do NavCard: o que a web e o nativo implementam igual.
// Navegar é do ambiente: `href`/`onClick` na web, `onPress` no nativo.
import type { ReactNode } from "react";

/** Props for the NavCard component. */
export interface NavCardCoreProps {
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  leading?: ReactNode;
  disabled?: boolean;
  current?: boolean;
  variant?: "solid" | "dashed";
  showChevron?: boolean;
  /** Short label above the title (e.g. "Next", "Previous"). */
  eyebrow?: ReactNode;
  /** `back` points the chevron backwards and puts it on the left; `forward` aligns the text to the right. Default: chevron on the right, text on the left. */
  direction?: "back" | "forward";
}
