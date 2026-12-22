// Contrato do PresenceAvatars e do PresenceCursors (curadoria lote 6, 20/12/2026): quem está vendo agora,
// com a pilha de avatares e a camada de cursores ao vivo. Web e Mobile implementam o mesmo contrato.

export type PresenceStatus = "active" | "away";

/** A person who has the page open right now. */
export interface PresencePerson {
  /** Stable id. It also picks the person's color, so the same id gets the same color on every screen. */
  id: string;
  /** Full name, shown in the tooltip and in the list, and read aloud. */
  name: string;
  /** Photo URL. Without it, the initials of `name` are shown. */
  avatar?: string;
  /** Ring and cursor color, as a CSS color or `var(--token)`. Default: one of the chart colors, chosen by `id`. */
  color?: string;
  /** "active" is looking at the page now, "away" has the tab open but is idle. Default "active". */
  status?: PresenceStatus;
}

/** Where a person's pointer is, relative to the container. */
export interface PresenceCursor {
  /** The `id` of the person in `people`. Cursors with no matching person are not drawn. */
  id: string;
  /** Horizontal position from 0 (left edge) to 1 (right edge). */
  x: number;
  /** Vertical position from 0 (top edge) to 1 (bottom edge). */
  y: number;
}

/** Props for the PresenceAvatars component. */
export interface PresenceAvatarsCoreProps {
  /** Who is viewing now, in the order they should appear. */
  people: PresencePerson[];
  /** Maximum avatars in the stack; the rest becomes a "+N" button that opens the list. Default 4. */
  max?: number;
  /** Accessible name of the group. Default from the locale messages ("3 people viewing"). */
  label?: string;
}

/** Props for the PresenceCursors component. */
export interface PresenceCursorsCoreProps {
  /** The same people given to PresenceAvatars: they give each cursor its name and color. */
  people: PresencePerson[];
  /** Pointer positions, from 0 to 1 inside the container. Away people are not drawn. */
  cursors: PresenceCursor[];
}
