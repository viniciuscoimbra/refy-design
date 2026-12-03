import type { CSSProperties } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button";
import { Callout } from "../Callout";
import { IconButton } from "../IconButton";
import { ProgressBar } from "../ProgressBar";
import styles from "./VoiceRecorder.module.css";

import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export type VoiceRecorderState = "idle" | "listening" | "paused" | "error" | "fallback";
/** `panel`: three-band panel. `compact`: one row that takes the place of the composer while recording. */
export type VoiceRecorderVariant = "panel" | "compact";

export interface VoiceRecorderProps {
  state?: VoiceRecorderState;
  /** `compact` turns listening/paused into a single row up to 56 px tall; idle, error and fallback stay the same. */
  variant?: VoiceRecorderVariant;
  /** Current duration in seconds. */
  duration?: number;
  /** Input level from 0 to 100. */
  level?: number;
  /** Preview the consumer can edit after finishing. */
  transcript?: string;
  errorMessage?: string;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  onFinish?: () => void;
  onRetry?: () => void;
  onUseFallback?: () => void;
  className?: string;
}

const micIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="2" width="6" height="12" rx="3" />
    <path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8" />
  </svg>
);

const pauseIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
);
const resumeIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m8 5 11 7-11 7z" /></svg>
);
const discardIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  </svg>
);
const sendIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

/** Altura relativa de cada uma das 16 barras da onda compacta; a altura final segue `level`. */
const COMPACT_BARS = [0.45, 0.7, 1, 0.6, 0.85, 0.5, 0.95, 0.65, 0.8, 0.4, 0.9, 0.55, 0.75, 1, 0.6, 0.5];

function formatDuration(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60).toString().padStart(2, "0")}:${(safe % 60).toString().padStart(2, "0")}`;
}

/**
 * Captura de voz visual e controlada. A integração com Web Speech/MediaRecorder
 * pertence ao app; esta molécula resolve estados, controles e fallback.
 */
export function VoiceRecorder({
  state = "idle",
  variant = "panel",
  duration = 0,
  level = 0,
  errorMessage: errorMessageProp,
  onStart,
  onPause,
  onResume,
  onCancel,
  onFinish,
  onRetry,
  onUseFallback,
  className,
}: VoiceRecorderProps) {
  const m = useComponentMessages("voiceRecorder", enMessages.voiceRecorder);
  const errorMessage = errorMessageProp ?? m.error;
  const normalizedLevel = Math.max(0, Math.min(100, level));

  if (state === "error") {
    return (
      <Callout
        className={className}
        tone="danger"
        role="alert"
        icon={micIcon}
        title={m.errorTitle}
        action={
          <div className={styles.errorActions}>
            <Button size="sm" variant="primary" onClick={onRetry}>{m.retry}</Button>
            <Button size="sm" variant="secondary" onClick={onUseFallback}>{m.useDictation}</Button>
          </div>
        }
      >
        {errorMessage}
      </Callout>
    );
  }

  if (state === "fallback") {
    return (
      <Callout
        className={className}
        tone="note"
        icon={micIcon}
        title={m.fallbackTitle}
        action={<Button size="sm" variant="secondary" onClick={onUseFallback}>{m.gotIt}</Button>}
      >
        {m.fallbackHint}
      </Callout>
    );
  }

  if (state === "idle") {
    return (
      <div className={cn(styles.idle, className)}>
        <IconButton aria-label={m.start} variant="solid" size="lg" icon={micIcon} onClick={onStart} />
        <div className={styles.idleCopy}>
          <strong>{m.prefer}</strong>
          <span>{m.preferHint}</span>
        </div>
      </div>
    );
  }

  const listening = state === "listening";
  if (variant === "compact") {
    return (
      <div
        role="group"
        aria-label={listening ? m.recording : m.paused}
        className={cn(styles.compact, !listening && styles.isPaused, className)}
        style={{ "--voice-level": normalizedLevel } as CSSProperties}
      >
        <IconButton aria-label={m.discard} variant="ghost" icon={discardIcon} onClick={onCancel} />
        <div className={styles.strip}>
          <span className={styles.dot} data-voice-dot aria-hidden="true" />
          <time className={styles.compactTime} dateTime={`PT${Math.max(0, Math.floor(duration) || 0)}S`}>{formatDuration(duration)}</time>
          <div className={styles.compactWave} aria-hidden="true">
            {COMPACT_BARS.map((factor, index) => (
              <i key={index} data-voice-bar style={{ "--bar-factor": factor } as CSSProperties} />
            ))}
          </div>
        </div>
        {onPause && (
          <IconButton
            aria-label={listening ? m.pause : m.resume}
            variant="outline"
            icon={listening ? pauseIcon : resumeIcon}
            onClick={listening ? onPause : onResume}
          />
        )}
        <IconButton aria-label={m.send} variant="solid" icon={sendIcon} onClick={onFinish} />
      </div>
    );
  }
  return (
    <section className={cn(styles.panel, !listening && styles.isPaused, className)} aria-label={m.panel}>
      <div className={styles.header}>
        <span className={styles.mic} aria-hidden="true">{micIcon}</span>
        <div className={styles.statusCopy}>
          <strong>{listening ? m.listening : m.paused}</strong>
          <span>{listening ? m.listeningHint : m.pausedHint}</span>
        </div>
        <time className={styles.time} dateTime={`PT${Math.floor(duration)}S`}>{formatDuration(duration)}</time>
      </div>

      <div className={styles.meter} style={{ "--voice-level": normalizedLevel } as CSSProperties}>
        <div className={styles.wave} aria-hidden="true">
          {[0.55, 0.85, 1, 0.72, 0.42, 0.7, 0.92, 0.6].map((factor, index) => (
            <i key={index} style={{ "--bar-factor": factor } as CSSProperties} />
          ))}
        </div>
        <ProgressBar
          value={listening ? normalizedLevel : 0}
          size="sm"
          aria-label={listening ? m.level(Math.round(normalizedLevel)) : m.micPaused}
        />
      </div>

      <div className={styles.footer}>
        <Button size="sm" variant="ghost" onClick={onCancel}>{m.cancel}</Button>
        <IconButton
          aria-label={listening ? m.pause : m.resume}
          variant="outline"
          icon={listening ? pauseIcon : resumeIcon}
          onClick={listening ? onPause : onResume}
        />
        <Button size="sm" variant="primary" onClick={onFinish}>{m.finish}</Button>
      </div>
    </section>
  );
}
