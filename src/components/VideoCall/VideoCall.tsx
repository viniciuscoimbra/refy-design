"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import type { VideoCallCoreProps, VideoCallParticipantBase, VideoCallState } from "../../contracts/video-call";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Avatar } from "../Avatar/Avatar";
import styles from "./VideoCall.module.css";

export type { VideoCallParticipantBase, VideoCallState };

/** One person in the call on the web: besides `video`, a `MediaStream` the component plays in a `<video>`. */
export interface VideoCallParticipant extends VideoCallParticipantBase {
  /** Played in a `<video playsInline autoPlay>`, muted for `isSelf`. Ignored when `video` is given. Web only. */
  stream?: MediaStream | null;
}

/** Props for the VideoCall component. */
export interface VideoCallProps extends VideoCallCoreProps<VideoCallParticipant>, Omit<HTMLAttributes<HTMLElement>, "children"> {}

/** Iniciais de um nome: primeira letra do primeiro e do último nome. */
export function videoCallInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const first = Array.from(parts[0])[0] ?? "";
  const last = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] ?? "" : "";
  return (first + last).toLocaleUpperCase();
}

const icon = {
  mic: <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3" />,
  micOff: <path d="M15 9.3V6a3 3 0 0 0-5.7-1.3M9 9v3a3 3 0 0 0 4.6 2.5M19 11a7 7 0 0 1-1.2 3.9M5 11a7 7 0 0 0 10.7 6M12 18v3M4 4l16 16" />,
  camera: <path d="M3 7h12v10H3zM15 10.5 21 7v10l-6-3.5" />,
  cameraOff: <path d="M9 7h6v6M15 17H3V7h2M15 10.5 21 7v10l-4.5-2.6M3 3l18 18" />,
  switch: <path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4" />,
  settings: <path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM19.4 13a7.6 7.6 0 0 0 0-2l2-1.5-2-3.4-2.3.9a7.4 7.4 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7.4 7.4 0 0 0-1.7 1l-2.3-.9-2 3.4 2 1.5a7.6 7.6 0 0 0 0 2l-2 1.5 2 3.4 2.3-.9a7.4 7.4 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 1.7-1l2.3.9 2-3.4Z" />,
  leave: <path d="M3 13.5c5-4.7 13-4.7 18 0l-2.2 2.6-3.3-1.5v-2.4a10 10 0 0 0-7 0v2.4l-3.3 1.5Z" />,
};
const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={styles.icon}>{children}</svg>
);

/** O vídeo de uma pessoa: nó pronto ou MediaStream num <video>, mudo para a própria pessoa. */
function Media({ participant }: { participant: VideoCallParticipant }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { stream, isSelf, video } = participant;
  useEffect(() => {
    const el = ref.current;
    if (!el || video != null) return;
    el.srcObject = stream ?? null;
    if (stream) el.play?.()?.catch?.(() => {});
    return () => {
      el.srcObject = null;
    };
  }, [stream, video]);
  if (video != null) return <div className={styles.media}>{video}</div>;
  if (!stream) return null;
  return <video ref={ref} className={cn(styles.media, styles.video)} autoPlay playsInline muted={!!isSelf} />;
}

/**
 * VideoCall: a tela de uma chamada de vídeo. A outra pessoa grande, a própria imagem pequena no canto,
 * nome e microfone desligado em cada quadro, Avatar com as iniciais quando a câmera está desligada.
 * Microfone e câmera são controlados pelo app; o refy não transmite vídeo.
 */
export function VideoCall({
  participants,
  state = "inCall",
  label,
  micOn,
  cameraOn,
  onToggleMic,
  onToggleCamera,
  onSwitchCamera,
  onSettings,
  onLeave,
  waitingMessage,
  endedMessage,
  className,
  ...rest
}: VideoCallProps) {
  const m = useComponentMessages("videoCall", enMessages.videoCall);
  const endedRef = useRef<HTMLDivElement>(null);
  const prevState = useRef<VideoCallState>(state);
  // Os controles somem no fim: o foco que estava neles vai para a mensagem de fim, e não para o corpo.
  useLayoutEffect(() => {
    const was = prevState.current;
    prevState.current = state;
    if (state === "ended" && was !== "ended") {
      const active = document.activeElement;
      if (!active || active === document.body) endedRef.current?.focus();
    }
  }, [state]);

  const self = participants.find((p) => p.isSelf);
  const others = participants.filter((p) => !p.isSelf);
  // Um a um (ou na espera): a própria imagem pequena no canto. Em grupo, ela entra na grade como mais um quadro.
  const selfSmall = !!self && state !== "preview" && (state === "waiting" || others.length === 1);
  const cells = state === "preview" ? (self ? [self] : []) : others.length === 1 ? others : self ? [...others, self] : others;

  const tile = (p: VideoCallParticipant, small = false) => {
    const camOff = p.cameraOff || (p.isSelf && !cameraOn);
    const micOff = p.muted || (p.isSelf && !micOn);
    // Sem vídeo ainda (o SDK não entregou, ou é um rascunho), o quadro mostra as iniciais em vez de ficar vazio.
    const noMedia = p.video == null && !p.stream;
    const name = p.isSelf ? m.you(p.name) : p.name;
    return (
      <div key={p.id} role="group" aria-label={name} className={cn(styles.tile, small && styles.small, p.isSelf && styles.self)} data-camera-off={camOff || undefined}>
        {/* O vídeo fica montado com a câmera desligada: o áudio da outra pessoa vem nele. */}
        <Media participant={p} />
        {(camOff || noMedia) && (
          <div className={styles.off}>
            <Avatar initials={videoCallInitials(p.name)} seed={p.name} size={small ? "lg" : "xl"} aria-hidden="true" />
            {camOff && <span className={styles.srOnly}>{m.cameraOff}</span>}
          </div>
        )}
        <span className={styles.name} aria-hidden="true">
          {micOff && (
            <span className={styles.mutedIcon}>
              <Svg>{icon.micOff}</Svg>
            </span>
          )}
          <span className={styles.nameText}>{name}</span>
        </span>
        {micOff && <span className={styles.srOnly}>{m.micOff}</span>}
      </div>
    );
  };

  const status = state === "reconnecting" ? m.reconnecting : state === "ended" ? m.ended : "";
  const showControls = state !== "ended";

  return (
    <section aria-label={label ?? m.label} className={cn(styles.root, className)} data-state={state} {...rest}>
      <span className={styles.srOnly} role="status">{status}</span>
      {state === "ended" ? (
        <div ref={endedRef} tabIndex={-1} className={styles.ended}>
          {endedMessage ?? <p className={styles.endedText}>{m.ended}</p>}
        </div>
      ) : (
        <div className={styles.stage}>
          {state === "waiting" ? (
            <div className={styles.waiting}>{waitingMessage ?? <p className={styles.waitingText}>{m.waiting}</p>}</div>
          ) : (
            <div className={styles.others} data-count={Math.min(Math.max(cells.length, 1), 4)}>
              {cells.map((p) => tile(p))}
            </div>
          )}
          {self && selfSmall && tile(self, true)}
          {state === "reconnecting" && (
            <div className={styles.notice} aria-hidden="true">
              <span className={styles.spinner} />
              {m.reconnecting}
            </div>
          )}
        </div>
      )}
      {showControls && (
        <div role="group" aria-label={m.controls} className={styles.controls}>
          <button type="button" className={styles.control} aria-label={m.microphone} title={m.microphone} aria-pressed={micOn} onClick={() => onToggleMic(!micOn)}>
            <Svg>{micOn ? icon.mic : icon.micOff}</Svg>
          </button>
          <button type="button" className={styles.control} aria-label={m.camera} title={m.camera} aria-pressed={cameraOn} onClick={() => onToggleCamera(!cameraOn)}>
            <Svg>{cameraOn ? icon.camera : icon.cameraOff}</Svg>
          </button>
          {onSwitchCamera && (
            <button type="button" className={styles.control} aria-label={m.switchCamera} title={m.switchCamera} onClick={onSwitchCamera}>
              <Svg>{icon.switch}</Svg>
            </button>
          )}
          {onSettings && (
            <button type="button" className={styles.control} aria-label={m.settings} title={m.settings} onClick={onSettings}>
              <Svg>{icon.settings}</Svg>
            </button>
          )}
          {state !== "preview" && (
            <button type="button" className={styles.leave} aria-label={m.leaveCall} onClick={onLeave}>
              <Svg>{icon.leave}</Svg>
              <span>{m.leave}</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
