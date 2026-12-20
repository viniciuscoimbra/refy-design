// Contrato do StoryViewer e do StoryRing (curadoria lote 3, 20/12/2026): stories como no Instagram.
// A família se chama StoryViewer para não se confundir com os arquivos *.stories.tsx. Web e Mobile
// implementam o mesmo contrato.

/** Media of a story item. */
export type StoryItemType = "image" | "video";

/** One item in a person's stories: a photo or a video. */
export interface StoryItem {
  /** Stable id, returned by `onSeen`. */
  id: string;
  /** "image" or "video". */
  type: StoryItemType;
  /** Address of the photo or the video. */
  src: string;
  /** Text read in place of the media, e.g. "Sunset over the beach". */
  alt: string;
  /** Seconds on screen. Default 5 for a photo; a video uses its own length. */
  duration?: number;
  /** The person already saw this item. Counts out of "3 new". */
  seen?: boolean;
}

/** A person with stories. */
export interface StoryUser {
  /** Stable id, used by `startUserId` and `onSeen`. */
  id: string;
  /** Name shown under the ring and at the top of the viewer. */
  name: string;
  /** Photo address. Without it, the initials show. */
  avatar?: string;
  /** Every item was seen: the ring turns gray. */
  seen?: boolean;
  /** Items in order. */
  items: StoryItem[];
}

/** Ring size. Default "md". */
export type StoryRingSize = "sm" | "md" | "lg";

/** Props for the StoryRing component: a scrollable row of rings, one per person. */
export interface StoryRingCoreProps {
  /** People in order. Each one is a button named "View stories by Ana, 3 new". */
  users: StoryUser[];
  /** Called with the person's id when their ring is pressed. Open the StoryViewer there. */
  onSelect?: (userId: string) => void;
  /** Ring size. Default "md". */
  size?: StoryRingSize;
  /** Accessible name of the row. Default "Stories". */
  label?: string;
}

/** Props for the StoryViewer component. */
export interface StoryViewerCoreProps {
  /** People and their items, in the order the viewer moves through them. */
  users: StoryUser[];
  /** The viewer is open, full screen. */
  open: boolean;
  /** Person whose stories open first. Default: the first one. */
  startUserId?: string;
  /** Called with false when the viewer closes: Esc, the close button, a swipe down or the end of the last item. */
  onOpenChange?: (open: boolean) => void;
  /** Called with the person's id and the item's id each time an item shows. Mark it as seen there. */
  onSeen?: (userId: string, itemId: string) => void;
}
