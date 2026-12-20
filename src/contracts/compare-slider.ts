// Contrato do CompareSlider (curadoria lote 3, 20/12/2026): antes e depois com divisória
// arrastável, como em lojas de reforma e edição de foto. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

export type CompareSliderOrientation = "horizontal" | "vertical";

/** Props for the CompareSlider component. */
export interface CompareSliderCoreProps {
  /** The "before" layer, usually an image. It sits on the start side (left, or top when vertical). */
  before: ReactNode;
  /** The "after" layer, the same size as `before`. It sits on the end side (right, or bottom when vertical). */
  after: ReactNode;
  /** Where the divider is, from 0 to 100: how much of the frame shows `before`. Use with `onPositionChange`. */
  position?: number;
  /** Starting position when `position` is not controlled. Default 50. */
  defaultPosition?: number;
  /** Called with the new position, from 0 to 100, while the divider is dragged, clicked or moved with the keys. */
  onPositionChange?: (position: number) => void;
  /** "vertical" splits top and bottom. Default "horizontal". */
  orientation?: CompareSliderOrientation;
  /** Tag on the "before" side and in the spoken value. Default "Before", from the locale. */
  beforeLabel?: string;
  /** Tag on the "after" side and in the spoken value. Default "After", from the locale. */
  afterLabel?: string;
  /** Shows the two tags over the images. Default `true`. */
  showLabels?: boolean;
  /** Width divided by height, e.g. 4 / 3. Without it, the frame takes the height of `before`. */
  aspectRatio?: number;
  /** Accessible name of the divider. Default "Before and after", from the locale. */
  label?: string;
}
