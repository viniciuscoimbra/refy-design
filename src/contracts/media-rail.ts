// Contrato de props do MediaRail: o que a web e o nativo implementam igual.
import type { ReactNode } from "react";

/** One card in the rail. */
export interface MediaRailItem {
  /** Stable identity of the item. Default: `title`. */
  key?: string;
  /** Square media of the card: an image that fills the frame. */
  media: ReactNode;
  /** Single-line title, cut with an ellipsis. */
  title: string;
  /** Supporting line below the title. */
  subtitle?: ReactNode;
  /** Closing detail in emphasis, such as a price or a date. */
  meta?: ReactNode;
  /** Decorative badge in the corner of the media, such as an icon; hidden from screen readers. */
  badge?: ReactNode;
  /** Target of the card; without it the card is not a link. */
  href?: string;
}

/** Props of the horizontal rail of media cards. */
export interface MediaRailCoreProps {
  /** Cards in reading order. */
  items: MediaRailItem[];
  /** Accessible name of the list, usually the section title. */
  label: string;
  /** Press on a card: in-app navigation or opening a detail. A card with it and no `href` is a button. */
  onItemPress?: (item: MediaRailItem) => void;
}
