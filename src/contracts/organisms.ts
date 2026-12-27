// Contratos de organismos: AlertDialog, Drawer, Timeline, EventTimeline, PropertyCard, Matrix2x2.
// Ficam só na web: `width` do Drawer (aceita texto de CSS), `href` do autor da atividade,
// `mediaProps` e `actions` do PropertyCard (carregam atributos de HTML) e `className`.
import type { ReactNode } from "react";
import type { ActivityActorCore } from "./activity-item";
import type { BadgeTone } from "./badge";
import type { StatusDotTone } from "./status-dot";

/** Props for the AlertDialog component. */
export interface AlertDialogCoreProps {
  /** Shows the dialog. */
  open: boolean;
  /** Receives `false` when Cancel or Esc closes the dialog. Confirm does not close it: close it in `onConfirm` once the action ends. */
  onOpenChange: (open: boolean) => void;
  /** Question in the dialog title, such as "Delete the account?". */
  title: string;
  /** What happens if the person confirms. A failure message also goes here. */
  children: ReactNode;
  /** Runs the action. The dialog stays open until `open` turns `false`. */
  onConfirm: () => void;
  /** Text of the confirm button, a verb with its object such as "Delete account". Default "Confirm" in the active language. */
  confirmLabel?: string;
  /** Text of the cancel button. Default "Cancel" in the active language. */
  cancelLabel?: string;
  /** Paints the confirm button as danger, for an action that cannot be undone. */
  destructive?: boolean;
  /** While the action runs: confirm shows loading, and Cancel and Esc do nothing. */
  pending?: boolean;
  /** Keeps the confirm button off until a condition holds, such as typing the project name. */
  confirmDisabled?: boolean;
}

export type DrawerSide = "left" | "right" | "bottom" | "full";
/**
 * A height the bottom sheet stops at: `"peek"` (`peekHeight` px, enough for a summary), `"medium"`
 * (half the screen), `"large"` (almost the whole screen) or a fraction of the screen height, such as `0.4`.
 */
export type DrawerDetent = "peek" | "medium" | "large" | number;

/** Props for the Drawer component. */
export interface DrawerCoreProps {
  modal?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: DrawerSide;
  title?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  hideClose?: boolean;
  /**
   * Only with `side="bottom"`: the heights the sheet stops at, smallest first, such as
   * `["peek", "medium", "large"]`. With more than one, a handle on top switches height, and dragging
   * snaps to the nearest one. Without it the sheet fits its content, as before.
   */
  detents?: DrawerDetent[];
  /** Current height, one of `detents`. Without it the sheet starts at the first one and keeps its own state. */
  detent?: DrawerDetent;
  /** Receives the height the person chose by dragging or with the handle. */
  onDetentChange?: (detent: DrawerDetent) => void;
  /** Height of `"peek"`, in px. Default 120, and never less than the handle, title and footer together. */
  peekHeight?: number;
  /**
   * Dragging below the smallest height closes the sheet (default `true`); with `false` it stays at the
   * smallest height. Esc, the scrim and the close button still close it.
   */
  dismissible?: boolean;
}

export interface TimelineMilestone {
  id: string;
  /** A `Date` or an ISO 8601 string (`"2026-12-22"`): the card shows its month, day and year. */
  timestamp: Date | string;
  title: ReactNode;
  description?: ReactNode;
  media?: ReactNode;
  action?: ReactNode;
  status?: "completed" | "current" | "upcoming";
}

/** Props for the Timeline (marcos de uma jornada). */
export interface TimelineCoreProps {
  items: TimelineMilestone[];
  title?: ReactNode;
  description?: ReactNode;
  orientation?: "vertical" | "horizontal";
  locale?: string;
  timezone?: string;
  emptyMessage?: ReactNode;
}

export interface TimelineEventCore {
  id: string;
  /** A `Date` or an ISO 8601 string (`"2026-12-22T14:30"`). Other text, such as `"10 min ago"`, is shown as written, after the dated events and outside any day group. */
  timestamp: Date | string;
  title: ReactNode;
  description?: ReactNode;
  actor?: ActivityActorCore;
  icon?: ReactNode;
  metadata?: ReactNode;
  status?: { label: ReactNode; tone?: StatusDotTone; pulse?: boolean };
  badge?: { label: ReactNode; tone?: BadgeTone };
  action?: ReactNode;
}

/** Props for the EventTimeline (histórico de atividades), sem a lista de eventos. */
export interface EventTimelineCoreProps {
  title?: ReactNode;
  context?: ReactNode;
  locale?: string;
  timezone?: string;
  error?: string;
  onRetry?: () => void;
  emptyTitle?: ReactNode;
  emptyMessage?: ReactNode;
  density?: "default" | "compact";
  showHeader?: boolean;
  groupByDate?: boolean;
}

export type PropertyCardLayout = "grid" | "list" | "deck";
export interface PropertyCardBadge { label: ReactNode; tone?: BadgeTone }
export interface PropertyCardFact { label: string; value: ReactNode }

/** Props for the PropertyCard component, sem `mediaProps` e `actions`. */
export interface PropertyCardCoreProps {
  title: ReactNode;
  subtitle?: ReactNode;
  value?: ReactNode;
  valueSuffix?: ReactNode;
  address?: ReactNode;
  price?: ReactNode;
  priceSuffix?: ReactNode;
  media: { src: string; alt: string }[];
  layout?: PropertyCardLayout;
  matchScore?: number;
  badges?: PropertyCardBadge[];
  facts?: PropertyCardFact[];
  summary?: ReactNode;
  headerAction?: ReactNode;
  detailsAction?: ReactNode;
}

export interface MatrixPoint {
  id: string;
  label: string;
  x: number;
  y: number;
  prioritized?: boolean;
}

/** Props for the Matrix2x2 component. */
export interface Matrix2x2CoreProps {
  points: MatrixPoint[];
  xLabel?: string;
  yLabel?: string;
  quadrants?: { topLeft?: ReactNode; topRight?: ReactNode; bottomLeft?: ReactNode; bottomRight?: ReactNode };
  legend?: [string, string];
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onPointClick?: (point: MatrixPoint | null) => void;
  /** Writes each point's `label` beside it, so the matrix reads without a separate list. Points past 70% of the width get the name on their left. Default false: the name only goes to the tooltip and screen readers. */
  showLabels?: boolean;
  /** Height of the matrix area, in px. Default 460. On the web it is the minimum height: long quadrant labels can make it taller. */
  height?: number;
}
