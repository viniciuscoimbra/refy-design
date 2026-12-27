// Contrato do SiteHeader (24/12/2026): cabeçalho de site público, composição fina sobre
// NavigationMenu e Drawer. Pedido do benchmark de sites: o mesmo site feito cinco vezes saiu com cinco
// cabeçalhos, e em três o logo claro sumiu no fundo claro. Só web: no app a navegação vem do roteador.
import type { ReactNode } from "react";

/** One link of the header. `entries` opens a menu on wide screens and a group in the drawer. */
export interface SiteHeaderLink {
  id: string;
  label: string;
  href?: string;
  entries?: { id: string; label: string; href?: string }[];
}

/** The header's single call to action, such as "Book a visit" or "Start free". */
export interface SiteHeaderAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

/** Background of the header: `surface` is the page surface; `brand` is the brand color, with text and logo in its readable color. */
export type SiteHeaderTone = "surface" | "brand";

/** Props for the SiteHeader component. */
export interface SiteHeaderCoreProps {
  /** Logo drawn for light backgrounds: an `<img>`, an SVG or text. An SVG drawn in `currentColor` follows the bar by itself. Pass `logo`, `logoInverse` or both; without either, `homeLabel` shows as text. */
  logo?: ReactNode;
  /** Logo drawn for dark backgrounds. The header measures its own background and shows the logo made for it. When only one is given and the background does not suit it, an image logo sits on a plate of the opposite tone, so it never disappears. */
  logoInverse?: ReactNode;
  /** Name of the home link, e.g. "Casa Lume". With a logo it is the accessible name of the link; without one it is the visible text, cut with an ellipsis when space runs out. */
  homeLabel: string;
  /** Where the logo leads. Default "/". */
  homeHref?: string;
  /** Links of the site, in order. Up to five read well on a wide screen. */
  links: SiteHeaderLink[];
  /** Id of the link of the current page. */
  activeId?: string;
  /** Called with the id of the link chosen, for client routing; without it the links follow `href`. The logo always follows `homeHref`. */
  onNavigate?: (id: string) => void;
  /** The single call to action. It stays in the bar at every width; on a narrow screen only the links go to the drawer. */
  action?: SiteHeaderAction;
  /** Default "surface". */
  tone?: SiteHeaderTone;
  /** Sticks to the top of the page while scrolling. Default false. */
  sticky?: boolean;
}
