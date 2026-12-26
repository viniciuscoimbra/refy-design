// Contrato do VideoCall (lote 10, 25/12/2026): a tela de uma chamada de vídeo com uma ou mais pessoas,
// com a própria imagem pequena no canto, os controles de microfone e câmera e o botão de sair. O refy
// não transmite vídeo: a web recebe um MediaStream ou um vídeo pronto; o celular recebe só o vídeo pronto.
// O MediaStream é tipo do DOM e fica fora do contrato, como o File em capture.ts.
import type { ReactNode } from "react";

/** Moment of the call: before joining, waiting for the other side, in the call, reconnecting or ended. */
export type VideoCallState = "preview" | "waiting" | "inCall" | "reconnecting" | "ended";

/**
 * One person in the call. The video comes ready as a node; on the web the component also accepts a
 * `MediaStream` in `stream` (VideoCallParticipant of the web package). Mobile accepts only `video`.
 */
export interface VideoCallParticipantBase {
  /** Stable id; also keeps the video element when the layout changes. */
  id: string;
  /** Name shown on the tile and used for the initials when the camera is off. */
  name: string;
  /** Ready video node (e.g. the element of the call SDK). On mobile this is the only way to show video. */
  video?: ReactNode;
  /** Microphone of this person is off: the tile shows the muted icon. */
  muted?: boolean;
  /** Camera of this person is off: the tile shows the Avatar with the initials. */
  cameraOff?: boolean;
  /** This is the person using the screen: small tile in the corner, video mirrored and silent. */
  isSelf?: boolean;
}

/**
 * Props for the VideoCall component. Mic and camera are controlled by the app: the buttons only report
 * the new value. The web widens the participant with `stream?: MediaStream`; mobile uses only `video`.
 */
export interface VideoCallCoreProps<P extends VideoCallParticipantBase = VideoCallParticipantBase> {
  /** People in the call, the person using the screen included (`isSelf`). */
  participants: P[];
  /** Moment of the call. Default `"inCall"`. */
  state?: VideoCallState;
  /** Accessible name of the call region. Default "Video call" in the page language. */
  label?: string;
  /** The person's microphone is on. */
  micOn: boolean;
  /** The person's camera is on. */
  cameraOn: boolean;
  /** Mic button pressed, with the value it asks for. */
  onToggleMic: (on: boolean) => void;
  /** Camera button pressed, with the value it asks for. */
  onToggleCamera: (on: boolean) => void;
  /** Shows the switch camera button (front and back on phones). */
  onSwitchCamera?: () => void;
  /** Shows the settings button (choose camera, microphone and speaker). */
  onSettings?: () => void;
  /** Leave button. It does not show in `"preview"` and `"ended"`. */
  onLeave: () => void;
  /** Content of the waiting area in `"waiting"`, e.g. an EmptyState. Default: a line saying the other side has not joined yet. */
  waitingMessage?: ReactNode;
  /** Content in `"ended"`, e.g. the call summary. Default: "Call ended". */
  endedMessage?: ReactNode;
}
