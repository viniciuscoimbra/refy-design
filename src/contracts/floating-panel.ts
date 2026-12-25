// Contrato do FloatingPanel (curadoria lote 9, 25/12/2026): janela solta sobre a página, que se arrasta
// pelo título, muda de tamanho pelo canto e minimiza, sem prender o foco. Só web: no celular não há
// janela solta, e a gaveta (Drawer) ou a folha (Sheet) cumprem o papel.
import type { ReactNode } from "react";

/** Top-left corner of the panel, in pixels from the top-left of the browser window. */
export interface FloatingPanelPosition {
  x: number;
  y: number;
}

/** Width and height of the panel, in pixels. */
export interface FloatingPanelSize {
  width: number;
  height: number;
}

/** Where the panel first appears when no position is given. */
export type FloatingPanelPlacement = "top-start" | "top-end" | "bottom-start" | "bottom-end" | "center";

/** Props for the FloatingPanel component. */
export interface FloatingPanelCoreProps {
  /** Title in the bar, also the accessible name of the panel. */
  title: string;
  children: ReactNode;
  /** Controlled: whether the panel is on screen. */
  open?: boolean;
  /** First state when it controls itself. Default `true`. */
  defaultOpen?: boolean;
  /** Called with `false` by Close and Escape. */
  onOpenChange?: (open: boolean) => void;
  /** Controlled: only the title bar shows. */
  minimized?: boolean;
  defaultMinimized?: boolean;
  onMinimizedChange?: (minimized: boolean) => void;
  /** Controlled position. Kept inside the window when the window shrinks. */
  position?: FloatingPanelPosition;
  defaultPosition?: FloatingPanelPosition;
  /** Called after dragging, arrow keys or the Move menu. */
  onPositionChange?: (position: FloatingPanelPosition) => void;
  /** Where it first appears without a position, measured from the window edges, start and end following the text direction. Default `"bottom-end"`. */
  placement?: FloatingPanelPlacement;
  /** Controlled size. */
  size?: FloatingPanelSize;
  /** First size. Default 360 × 280. */
  defaultSize?: FloatingPanelSize;
  onSizeChange?: (size: FloatingPanelSize) => void;
  /** Smallest size the corner and the keys allow. Default 240 × 160. */
  minSize?: FloatingPanelSize;
  /** Shows the corner to resize and the size items of the menu. Default `true`. */
  resizable?: boolean;
  /** Shows Minimize. Default `true`. */
  minimizable?: boolean;
  /** Shows Close and lets Escape close. Default `true`. */
  closable?: boolean;
}
