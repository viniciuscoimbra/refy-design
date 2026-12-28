"use client";
import { forwardRef, useEffect, useRef, useState } from "react";
import type { HTMLAttributes } from "react";
import type { TimerCoreProps, TimerLap, TimerMode, TimerSize } from "../../contracts/timer";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Button } from "../Button";
import { clock, elapsed, minuteOf, nextTick, parts, pause, shown, start, toTime } from "./timerClock";
import type { TimerState } from "./timerClock";
import styles from "./Timer.module.css";

export type { TimerLap, TimerMode, TimerSize };

/** Props for the Timer component. */
export interface TimerProps extends TimerCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onReset"> {}

/**
 * Timer: cronômetro ou contagem regressiva de uma tarefa. O tempo sai do relógio (Date.now), não da
 * soma de intervalos, e continua certo depois de a aba ficar em segundo plano. O leitor de tela não
 * ouve cada segundo: o nome do `role="timer"` muda uma vez por minuto, e início, pausa, cada minuto
 * cheio e o fim são avisados uma vez.
 */
export const Timer = forwardRef<HTMLDivElement, TimerProps>(function Timer(
  {
    label,
    mode = "stopwatch",
    duration = 0,
    startedAt,
    running: runningProp,
    defaultRunning,
    onRunningChange,
    onFinish,
    laps: showLaps = false,
    onLap,
    onReset,
    controls = true,
    size = "md",
    className,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("timer", enMessages.timer);
  const locale = useLocale();
  const since = toTime(startedAt);
  const initialRunning = runningProp ?? defaultRunning ?? since !== null;
  const [state, setState] = useState<TimerState>(() => ({ banked: 0, since: initialRunning ? (since ?? Date.now()) : null }));
  const [now, setNow] = useState(() => Date.now());
  const [laps, setLaps] = useState<TimerLap[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const finished = useRef(false);
  const lastMinute = useRef<number | null>(null);

  const running = state.since !== null;
  const counted = elapsed(state, now);
  const value = shown(mode, duration, counted);
  const done = mode === "countdown" && duration > 0 && value === 0;

  // O pai manda: `running` vira começo ou pausa no relógio, sem perder o que já foi contado.
  useEffect(() => {
    if (runningProp === undefined) return;
    const time = Date.now();
    setState((s) => (runningProp ? start(s, time) : pause(s, time)));
    setNow(time);
  }, [runningProp]);

  useEffect(() => {
    if (!running) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      if (timer) clearTimeout(timer);
      timer = undefined;
      const time = Date.now();
      setNow(time);
      const left = shown(mode, duration, elapsed(state, time));
      if (mode === "countdown" && left === 0) return;
      if (document.visibilityState !== "hidden") timer = setTimeout(tick, nextTick(mode === "countdown" ? left : elapsed(state, time), mode));
    };
    const visibility = () => (document.visibilityState === "hidden" ? timer && clearTimeout(timer) : tick());
    tick();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [running, state, mode, duration]);

  const spoken = (ms: number) => {
    const { hours, minutes, seconds } = parts(ms, mode);
    const unit = (n: number, u: "hour" | "minute" | "second") => new Intl.NumberFormat(locale, { style: "unit", unit: u, unitDisplay: "long" }).format(n);
    const items: string[] = [];
    if (hours) items.push(unit(hours, "hour"));
    if (minutes) items.push(unit(minutes, "minute"));
    if (!hours && (seconds || !minutes)) items.push(unit(seconds, "second"));
    const List = (Intl as unknown as { ListFormat?: new (l: string, o: { type: "conjunction"; style: "long" }) => { format: (items: string[]) => string } }).ListFormat;
    return List ? new List(locale, { type: "conjunction", style: "long" }).format(items) : items.join(", ");
  };

  // Fim da contagem: avisa uma vez e para.
  useEffect(() => {
    if (!done) {
      finished.current = false;
      return;
    }
    if (finished.current) return;
    finished.current = true;
    setState((s) => pause(s, Date.now()));
    setAnnouncement(m.finished(label));
    finishRef.current?.();
    onRunningChange?.(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  // Um aviso por minuto cheio enquanto roda, nunca a cada segundo.
  const minute = minuteOf(value, mode);
  useEffect(() => {
    if (!running) {
      lastMinute.current = null;
      return;
    }
    if (lastMinute.current !== null && lastMinute.current !== minute && !done) setAnnouncement(mode === "countdown" ? m.left(spoken(minute * 60000)) : m.elapsed(spoken(minute * 60000)));
    lastMinute.current = minute;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minute, running]);

  const setRunning = (next: boolean) => {
    const time = Date.now();
    if (runningProp === undefined) setState((s) => (next ? start(s, time) : pause(s, time)));
    setNow(time);
    setAnnouncement(next ? (counted > 0 ? m.resumed(label) : m.started(label)) : m.paused(label, mode === "countdown" ? m.left(spoken(value)) : m.elapsed(spoken(value))));
    onRunningChange?.(next);
  };
  const reset = () => {
    const time = Date.now();
    // Sozinho, zerar também para; com o pai mandando, segue no estado que ele deu.
    const keep = runningProp === true;
    setState({ banked: 0, since: keep ? time : null });
    if (running && !keep && runningProp === undefined) onRunningChange?.(false);
    setNow(time);
    setLaps([]);
    setAnnouncement(m.reset(label));
    onReset?.();
  };
  const lap = () => {
    const time = Date.now();
    const total = elapsed(state, time);
    const previous = laps.length ? laps[laps.length - 1].total : 0;
    const next = { index: laps.length + 1, lap: total - previous, total };
    setLaps((l) => [...l, next]);
    setAnnouncement(m.lapTaken(next.index, clock(next.lap, "stopwatch")));
    onLap?.(next);
  };

  const minuteName = mode === "countdown" ? m.left(spoken(minuteOf(value, mode) * 60000)) : m.elapsed(spoken(minuteOf(value, mode) * 60000));
  const name = done ? m.finished(label) : `${label}, ${minuteName}`;
  const canLap = showLaps && mode === "stopwatch";

  return (
    <div ref={ref} className={cn(styles.root, styles[size], className)} data-running={running || undefined} data-done={done || undefined} {...rest}>
      <div role="timer" aria-label={name} className={styles.time}>
        <span aria-hidden="true" suppressHydrationWarning>
          {size === "lg"
            ? [...clock(value, mode)].map((char, index) => (
                <span key={index} className={/\d/.test(char) ? styles.digit : undefined}>
                  {char}
                </span>
              ))
            : clock(value, mode)}
        </span>
      </div>
      {controls && (
        <div className={styles.controls} role="group" aria-label={label}>
          {!done && (
            <Button size={size === "lg" ? "md" : "sm"} variant={running ? "secondary" : "primary"} onClick={() => setRunning(!running)}>
              {running ? m.pause : counted > 0 ? m.resume : m.start}
            </Button>
          )}
          {canLap && running && (
            <Button size={size === "lg" ? "md" : "sm"} variant="secondary" onClick={lap}>
              {m.lap}
            </Button>
          )}
          {counted > 0 && (
            <Button size={size === "lg" ? "md" : "sm"} variant="ghost" onClick={reset}>
              {m.resetButton}
            </Button>
          )}
        </div>
      )}
      {canLap && laps.length > 0 && (
        <ol className={styles.laps} aria-label={m.lapsLabel}>
          {[...laps].reverse().map((item) => (
            <li key={item.index}>
              <span>{m.lapName(item.index)}</span>
              <span className={styles.lapTime}>{clock(item.lap, "stopwatch")}</span>
              <span className={styles.lapTotal}>{clock(item.total, "stopwatch")}</span>
            </li>
          ))}
        </ol>
      )}
      <span role="status" className={styles.srOnly}>
        {announcement}
      </span>
    </div>
  );
});
