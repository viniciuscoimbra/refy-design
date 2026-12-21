"use client";
import { forwardRef, useEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import type { MiniPlayerCoreProps, MiniPlayerPosition, MiniPlayerTrack } from "../../contracts/mini-player";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { formatClock } from "../AudioPlayer/AudioPlayer";
import styles from "./MiniPlayer.module.css";

export type { MiniPlayerPosition, MiniPlayerTrack };

/** Props for the MiniPlayer component. */
export interface MiniPlayerProps extends MiniPlayerCoreProps, Omit<HTMLAttributes<HTMLElement>, "children"> {}

/**
 * MiniPlayer: player fixo no rodapé enquanto a pessoa navega. Capa, título e artista, anterior,
 * tocar/pausar, próxima, barra fina de progresso e botão de abrir o player inteiro. Reaproveita do
 * AudioPlayer o relógio (`formatClock`), os textos de tocar/pausar e o `<audio preload="none">`.
 * Região com nome; a troca de faixa é anunciada numa região viva. Fica acima do BottomNav com
 * `aboveBottomNav` (deslocado por `--bottom-nav-height`) e soma a área segura do rodapé.
 */
export const MiniPlayer = forwardRef<HTMLElement, MiniPlayerProps>(function MiniPlayer(
  {
    track,
    playing: playingProp,
    defaultPlaying = false,
    onPlayingChange,
    currentTime,
    onPrevious,
    onNext,
    onExpand,
    label,
    position = "sticky",
    aboveBottomNav = false,
    className,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("miniPlayer", enMessages.miniPlayer);
  const a = useComponentMessages("audioPlayer", enMessages.audioPlayer);
  const audio = useRef<HTMLAudioElement>(null);
  const [innerPlaying, setInnerPlaying] = useState(defaultPlaying);
  const playing = playingProp !== undefined ? playingProp : innerPlaying;
  const [time, setTime] = useState(0);
  const [loadedDuration, setLoadedDuration] = useState<number | undefined>(undefined);
  const [announcement, setAnnouncement] = useState("");
  const firstTrack = useRef(track.id);

  const setPlaying = (next: boolean) => {
    if (playingProp === undefined) setInnerPlaying(next);
    onPlayingChange?.(next);
  };

  // Faixa nova: zera o tempo e anuncia. Na montagem não anuncia (a região viva nasce vazia).
  useEffect(() => {
    setTime(0);
    setLoadedDuration(undefined);
    if (firstTrack.current === track.id) return;
    firstTrack.current = "";
    setAnnouncement(m.nowPlaying(track.title, track.artist));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track.id]);

  // Com `src`, o próprio player toca: segue o estado `playing`, também depois de trocar de faixa.
  useEffect(() => {
    const node = audio.current;
    if (!node || !track.src) return;
    if (playing && node.paused) void node.play().catch(() => setPlaying(false));
    else if (!playing && !node.paused) node.pause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, track.src]);

  const now = currentTime ?? time;
  const duration = loadedDuration ?? track.duration ?? 0;
  const progress = duration ? Math.min(100, Math.max(0, (now / duration) * 100)) : 0;

  return (
    <section
      ref={ref}
      aria-label={label ?? m.label}
      className={cn(styles.bar, styles[position], aboveBottomNav && styles.aboveNav, className)}
      {...rest}
    >
      <div
        className={styles.progress}
        role="progressbar"
        aria-label={m.progress}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration) || 0}
        aria-valuenow={Math.round(now)}
        aria-valuetext={a.positionText(formatClock(now), duration ? formatClock(duration) : "--:--")}
        style={{ "--mini-player-progress": `${progress}%` } as CSSProperties}
      />
      <div className={styles.row}>
        {/* Clique na capa ou no título abre o player inteiro; no teclado, o botão de abrir faz o mesmo. */}
        <div className={cn(styles.info, onExpand && styles.clickable)} onClick={onExpand}>
          {track.artwork ? <img className={styles.artwork} src={track.artwork} alt="" /> : <span className={styles.artwork} aria-hidden="true" />}
          <div className={styles.text}>
            <span className={styles.title}>{track.title}</span>
            {track.artist && <span className={styles.artist}>{track.artist}</span>}
          </div>
        </div>
        <div className={styles.controls}>
          {onPrevious && (
            <button type="button" className={styles.button} onClick={onPrevious} aria-label={m.previous}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM9.5 12 19 5.5v13z" /></svg>
            </button>
          )}
          <button
            type="button"
            className={cn(styles.button, styles.play)}
            onClick={() => setPlaying(!playing)}
            aria-label={playing ? a.pause(track.title) : a.play(track.title)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l11-6.5z" />}
            </svg>
          </button>
          {onNext && (
            <button type="button" className={styles.button} onClick={onNext} aria-label={m.next}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM14.5 12 5 5.5v13z" /></svg>
            </button>
          )}
          {onExpand && (
            <button type="button" className={cn(styles.button, styles.expand)} onClick={onExpand} aria-label={m.expand(track.title)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg>
            </button>
          )}
        </div>
      </div>
      <span className={styles.live} aria-live="polite" aria-atomic="true">{announcement}</span>
      {track.src && (
        <audio
          ref={audio}
          src={track.src}
          preload="none"
          onPlay={() => !playing && setPlaying(true)}
          onPause={(event) => playing && !event.currentTarget.ended && setPlaying(false)}
          onEnded={() => (onNext ? onNext() : setPlaying(false))}
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => Number.isFinite(event.currentTarget.duration) && setLoadedDuration(event.currentTarget.duration)}
        />
      )}
    </section>
  );
});
