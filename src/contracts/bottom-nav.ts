// Contrato do BottomNav (curadoria lote 4, 20/12/2026): abas no rodapé do celular para a navegação
// principal, como nos apps de banco, entrega e redes sociais. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

/** One destination in the BottomNav. */
export interface BottomNavItem {
  /** Id returned by `onSelect` and compared with `value`. */
  id: string;
  /** Label shown under the icon. It is also the name read aloud. */
  label: string;
  /** Icon of the destination. It is decorative: the name comes from `label`. */
  icon: ReactNode;
  /** Link target. With `href` the item is a link; without it, a button that calls `onSelect`. */
  href?: string;
  /** Notice on the icon: `true` draws a dot, a number draws a counter. `0` and `false` draw nothing. */
  badge?: boolean | number;
  /** What screen readers hear for the notice, e.g. "3 unread messages". Default from the locale messages. */
  badgeLabel?: string;
  /** Turns off this destination. */
  disabled?: boolean;
}

/** The raised primary action in the middle of the bar, such as "Create". */
export interface BottomNavAction {
  /** Name of the action, read aloud. */
  label: string;
  /** Icon of the action. */
  icon: ReactNode;
  /** Called when the action is pressed. */
  onSelect?: () => void;
  /** Link target, when the action opens a page. */
  href?: string;
}

export type BottomNavPosition = "sticky" | "fixed" | "static";

/** Props for the BottomNav component. */
export interface BottomNavCoreProps {
  /** Three to five destinations, in visual order. */
  items: BottomNavItem[];
  /** Id of the current destination; it gets `aria-current="page"`. Use with `onSelect`. */
  value?: string;
  /** Starting destination when `value` is not controlled. */
  defaultValue?: string;
  /** Called with the `id` of the destination the person pressed. */
  onSelect?: (id: string) => void;
  /** Raised primary action in the middle of the bar; the destinations split around it. */
  action?: BottomNavAction;
  /** Accessible name of the navigation. Default from the locale messages ("Main"). */
  label?: string;
  /** Badge counts above this show as "99+". Default 99. */
  max?: number;
  /** "sticky" stays at the bottom of the scroll area, "fixed" at the bottom of the screen, "static" in the flow. Default "sticky". */
  position?: BottomNavPosition;
}
