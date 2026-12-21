// Contrato do MiniPlayer (curadoria lote 5, 20/12/2026): player fixo no rodapé enquanto a pessoa navega,
// como nos apps de música e podcast. Web e Mobile implementam o mesmo contrato; o áudio diverge (DIVERGENCIAS.md).

/** The track shown in the MiniPlayer. */
export interface MiniPlayerTrack {
  /** Stable id. A new id announces the track to screen readers. */
  id: string;
  /** Track title, shown and read aloud. */
  title: string;
  /** Artist, show or author, shown under the title. */
  artist?: string;
  /** Cover image URL. It is decorative: the name comes from `title`. */
  artwork?: string;
  /** Audio file. On the web, the player plays it itself; without it, your app plays and drives `playing` and `currentTime`. */
  src?: string;
  /** Length in seconds, before the file loads. */
  duration?: number;
}

export type MiniPlayerPosition = "sticky" | "fixed" | "static";

/** Props for the MiniPlayer component. */
export interface MiniPlayerCoreProps {
  /** The current track. */
  track: MiniPlayerTrack;
  /** Whether it is playing. Use with `onPlayingChange`. */
  playing?: boolean;
  /** Starting state when `playing` is not controlled. Default `false`. */
  defaultPlaying?: boolean;
  /** Called when play or pause is pressed, and when a track ends with no `onNext`. */
  onPlayingChange?: (playing: boolean) => void;
  /** Position in seconds, when your app plays the audio. With `track.src`, the player tracks it itself. */
  currentTime?: number;
  /** Goes to the previous track. Without it, the button is not shown. */
  onPrevious?: () => void;
  /** Goes to the next track; also called when a track with `src` ends. Without it, the button is not shown. */
  onNext?: () => void;
  /** Opens the full player. Without it, the expand button is not shown. */
  onExpand?: () => void;
  /** Accessible name of the player region. Default from the locale messages ("Player"). */
  label?: string;
  /** "sticky" stays at the bottom of the scroll area, "fixed" at the bottom of the screen, "static" in the flow. Default "sticky". */
  position?: MiniPlayerPosition;
  /** Sits right above a BottomNav, offset by its height, instead of at the very bottom. Default `false`. */
  aboveBottomNav?: boolean;
}
