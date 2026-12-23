"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, PointerEvent } from "react";
import type { StoryItem, StoryItemType, StoryUser, StoryViewerCoreProps } from "../../contracts/story-viewer";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { useDialogFocusTrap } from "../../lib/useDialogFocusTrap";
import { initialsOf } from "./StoryRing";
import styles from "./StoryViewer.module.css";

export type { StoryItem, StoryItemType, StoryUser };

/** Props for the StoryViewer component. */
export interface StoryViewerProps extends StoryViewerCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {}

/** Seconds a photo stays on screen when the item has no `duration`. */
export const DEFAULT_STORY_DURATION = 5;
/** A press longer than this pauses instead of moving. */
const HOLD_MS = 250;
/** A downward touch swipe longer than this closes. */
const SWIPE_CLOSE = 80;
const TICK_MS = 50;

const icons = {
  pause: <path d="M8 5v14M16 5v14" />,
  play: <path d="M7 4.5v15l12-7.5z" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  previous: <path d="m15 18-6-6 6-6" />,
  next: <path d="m9 18 6-6-6-6" />,
};
const Icon = ({ name }: { name: keyof typeof icons }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {icons[name]}
  </svg>
);

// "Parar animações" e o modo leitura do AccessibilityPanel valem como movimento reduzido.
function reducedMotion(node: HTMLElement | null) {
  const view = node?.ownerDocument.defaultView ?? (typeof window === "undefined" ? null : window);
  if (!view) return false;
  return view.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(node?.closest('[data-refy-motion="reduce"], [data-refy-comfort~="motion"], [data-refy-comfort~="reading"]'));
}

/**
 * StoryViewer: stories em tela cheia, como no Instagram. Barras de progresso por item, avanço
 * automático (5 s por foto, a duração do vídeo), toque na metade esquerda volta e na direita avança,
 * segurar pausa, setas e espaço no teclado, deslizar para baixo fecha. Botões visíveis de pausar,
 * anterior, próximo e fechar. Com movimento reduzido abre pausado e sem transições.
 */
export function StoryViewer({ users, open, startUserId, onOpenChange, onSeen, className, ...rest }: StoryViewerProps) {
  const m = useComponentMessages("storyViewer", enMessages.storyViewer);
  const dialog = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [userIndex, setUserIndex] = useState(0);
  const [itemIndex, setItemIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [videoLength, setVideoLength] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const press = useRef<{ x: number; y: number; id: number; touch: boolean; timer: ReturnType<typeof setTimeout> | null; held: boolean } | null>(null);

  const close = useCallback(() => onOpenChange?.(false), [onOpenChange]);
  useDialogFocusTrap(open, dialog, close);

  // Ao abrir: a pessoa pedida, no primeiro item que ela ainda não viu; pausado com movimento reduzido.
  useLayoutEffect(() => {
    if (!open) {
      setReady(false);
      setVideoLength(null);
      return;
    }
    const start = Math.max(0, users.findIndex((u) => u.id === startUserId));
    const firstNew = users[start]?.seen ? -1 : (users[start]?.items.findIndex((item) => !item.seen) ?? -1);
    const isReduced = reducedMotion(dialog.current);
    setUserIndex(start);
    setItemIndex(Math.max(0, firstNew));
    setElapsed(0);
    setReduced(isReduced);
    setPaused(isReduced);
    setHolding(false);
    // A abertura depende só de `open`: trocar `users` enquanto aberto (marcar como visto) não reinicia.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const user: StoryUser | undefined = users[userIndex];
  const item: StoryItem | undefined = user?.items[itemIndex];
  const duration = item?.type === "video" ? (videoLength ?? (item.duration ?? DEFAULT_STORY_DURATION) * 1000) : (item?.duration ?? DEFAULT_STORY_DURATION) * 1000;
  const stopped = paused || holding;

  const go = useCallback(
    (nextUser: number, nextItem: number) => {
      setUserIndex(nextUser);
      setItemIndex(nextItem);
      setElapsed(0);
      setReady(false);
      setVideoLength(null);
    },
    [],
  );
  const next = useCallback(() => {
    if (!user) return;
    if (itemIndex < user.items.length - 1) go(userIndex, itemIndex + 1);
    else if (userIndex < users.length - 1) go(userIndex + 1, 0);
    else close();
  }, [user, itemIndex, userIndex, users.length, go, close]);
  const previous = useCallback(() => {
    if (itemIndex > 0) go(userIndex, itemIndex - 1);
    else if (userIndex > 0) go(userIndex - 1, 0);
    else {
      setElapsed(0);
      if (video.current) video.current.currentTime = 0;
    }
  }, [itemIndex, userIndex, go]);

  // Item visto: avisa uma vez por item mostrado.
  useEffect(() => {
    if (open && user && item) onSeen?.(user.id, item.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user?.id, item?.id]);

  // Relógio da foto: conta só com a imagem carregada e sem pausa.
  useEffect(() => {
    if (!open || !item || item.type !== "image" || stopped || !ready) return;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      // O delta sai antes do updater: em lote, todos os updaters leriam o último `last`.
      const delta = now - last;
      last = now;
      setElapsed((value) => value + delta);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [open, item, stopped, ready]);
  useEffect(() => {
    if (open && item?.type === "image" && elapsed >= duration) next();
  }, [open, item, elapsed, duration, next]);

  // O vídeo segue a pausa; o próprio vídeo diz o tempo e o fim.
  useEffect(() => {
    const el = video.current;
    if (!el || item?.type !== "video") return;
    if (stopped) el.pause();
    else void el.play()?.catch(() => undefined);
  }, [stopped, item, ready]);

  if (!open || !user || !item) return null;

  const rtl = () => (dialog.current ? getComputedStyle(dialog.current).direction === "rtl" : false);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const forward = (event.key === "ArrowRight") !== rtl();
      if (forward) next();
      else previous();
    } else if (event.key === " " || event.key === "Spacebar") {
      // No botão de pausar também: sem isto, a tecla pausava aqui e o clique do botão despausava.
      event.preventDefault();
      setPaused((value) => !value);
    }
  };

  const endPress = () => {
    if (press.current?.timer) clearTimeout(press.current.timer);
    press.current = null;
    setHolding(false);
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const current = { x: event.clientX, y: event.clientY, id: event.pointerId, touch: event.pointerType === "touch", timer: null as ReturnType<typeof setTimeout> | null, held: false };
    current.timer = setTimeout(() => {
      current.held = true;
      setHolding(true);
    }, HOLD_MS);
    press.current = current;
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const current = press.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    const held = current.held;
    endPress();
    if (current.touch && dy > SWIPE_CLOSE && dy > Math.abs(dx)) return close();
    if (held) return;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0 !== rtl()) next();
      else previous();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const left = event.clientX < rect.left + rect.width / 2;
    if (left !== rtl()) previous();
    else next();
  };

  const position = m.position(user.name, itemIndex + 1, user.items.length);
  const progress = Math.min(1, duration > 0 ? elapsed / duration : 0);

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={m.viewer(user.name)}
      tabIndex={-1}
      className={cn(styles.viewer, reduced && styles.still, className)}
      onKeyDown={onKeyDown}
      {...rest}
    >
      <div className={styles.frame}>
        <div
          className={styles.stage}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={endPress}
          onContextMenu={(event) => event.preventDefault()}
        >
          {item.type === "video" ? (
            <video
              key={`${user.id}/${item.id}`}
              ref={video}
              className={styles.media}
              src={item.src}
              aria-label={item.alt}
              muted
              playsInline
              autoPlay={!stopped}
              preload="auto"
              onLoadedMetadata={(event) => {
                const seconds = event.currentTarget.duration;
                if (Number.isFinite(seconds) && seconds > 0) setVideoLength(seconds * 1000);
                setReady(true);
              }}
              onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime * 1000)}
              onEnded={next}
              onError={() => setReady(true)}
            />
          ) : (
            <img
              key={`${user.id}/${item.id}`}
              ref={(el) => {
                if (el?.complete && el.naturalWidth > 0) setReady(true);
              }}
              className={styles.media}
              src={item.src}
              alt={item.alt}
              draggable={false}
              onLoad={() => setReady(true)}
              onError={() => setReady(true)}
            />
          )}
        </div>

        <div className={styles.top}>
          <div className={styles.bars} aria-hidden="true">
            {user.items.map((entry, index) => (
              <span key={entry.id} className={styles.bar}>
                <span className={styles.fill} style={{ transform: `scaleX(${index < itemIndex ? 1 : index > itemIndex ? 0 : progress})` }} />
              </span>
            ))}
          </div>
          <div className={styles.meta}>
            <span className={styles.who} aria-hidden="true">
              <span className={styles.metaAvatar}>{user.avatar ? <img src={user.avatar} alt="" draggable={false} /> : initialsOf(user.name)}</span>
              <span className={styles.metaName}>{user.name}</span>
            </span>
            <span className={styles.srOnly} aria-live="polite" aria-atomic="true">
              {position}
            </span>
            <button type="button" className={styles.control} aria-label={m.pause} aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
              <Icon name={paused ? "play" : "pause"} />
            </button>
            <button type="button" className={styles.control} aria-label={m.close} onClick={close}>
              <Icon name="close" />
            </button>
          </div>
        </div>

        <button type="button" className={cn(styles.control, styles.side, styles.previous)} aria-label={m.previous} onClick={previous}>
          <Icon name="previous" />
        </button>
        <button type="button" className={cn(styles.control, styles.side, styles.nextButton)} aria-label={m.next} onClick={next}>
          <Icon name="next" />
        </button>
      </div>
    </div>
  );
}
