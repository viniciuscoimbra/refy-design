// Truncate (curadoria lote 2): texto longo com "ver mais", como em Airbnb, Amazon e GitHub.
import type { ReactNode } from "react";

/** Props for the Truncate component. */
export interface TruncateCoreProps {
  /** The long text. Plain text and inline elements such as links or bold. */
  children: ReactNode;
  /** How many lines show while closed. Default 3. */
  lines?: number;
  /** Controlled open state. */
  expanded?: boolean;
  /** Open at first (uncontrolled). Default `false`. */
  defaultExpanded?: boolean;
  /** Called when "Show more" or "Show less" is pressed. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Text of the button that opens. Default from the messages: "Show more". */
  moreLabel?: string;
  /** Text of the button that closes. Default from the messages: "Show less". */
  lessLabel?: string;
  /** Fades the last line out while closed. Default `false`. */
  fade?: boolean;
}
