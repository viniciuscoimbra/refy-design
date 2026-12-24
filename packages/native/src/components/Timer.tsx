import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, AppState, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { TimerCoreProps, TimerLap, TimerMode, TimerSize } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { Button } from "./Button";
import { clock, elapsed, minuteOf, nextTick, parts, pause, shown, start, toTime } from "../pure/timerClock";
import type { TimerState } from "../pure/timerClock";

export type { TimerLap, TimerMode, TimerSize };
export interface TimerProps extends TimerCoreProps, Omit<ViewProps, "children"> {}

/** "24 minutos e 10 segundos": o mesmo texto da web em português, sem depender do Intl do Hermes. */
export function timerDuration(ms: number, mode: TimerMode) {
  const { hours, minutes, seconds } = parts(ms, mode);
  const word = (n: number, one: string, many: string) => `${n} ${n === 0 || n === 1 ? one : many}`;
  const items: string[] = [];
  if (hours) items.push(word(hours, "hora", "horas"));
  if (minutes) items.push(word(minutes, "minuto", "minutos"));
  if (!hours && (seconds || !minutes)) items.push(word(seconds, "segundo", "segundos"));
  return items.length === 1 ? items[0] : `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
}

/**
 * Cronômetro ou contagem regressiva de uma tarefa. O tempo sai do relógio (Date.now) e continua
 * certo depois de o app voltar do segundo plano. O leitor de tela ouve início, pausa, cada minuto
 * cheio e o fim, nunca cada segundo.
 */
export function Timer({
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
  style,
  ...rest
}: TimerProps) {
  const t = useRefy();
  const since = toTime(startedAt);
  const [state, setState] = useState<TimerState>(() => ({ banked: 0, since: (runningProp ?? defaultRunning ?? since !== null) ? (since ?? Date.now()) : null }));
  const [now, setNow] = useState(() => Date.now());
  const [laps, setLaps] = useState<TimerLap[]>([]);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const finished = useRef(false);
  const lastMinute = useRef<number | null>(null);

  const running = state.since !== null;
  const counted = elapsed(state, now);
  const value = shown(mode, duration, counted);
  const done = mode === "countdown" && duration > 0 && value === 0;
  const status = (ms: number) => (mode === "countdown" ? `faltam ${timerDuration(ms, mode)}` : `${timerDuration(ms, mode)} contados`);
  const say = (text: string) => AccessibilityInfo.announceForAccessibility?.(text);

  useEffect(() => {
    if (runningProp === undefined) return;
    const time = Date.now();
    setState((s) => (runningProp ? start(s, time) : pause(s, time)));
    setNow(time);
  }, [runningProp]);

  useEffect(() => {
    if (!running) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => { if (timer) clearTimeout(timer); timer = undefined; };
    const tick = () => {
      stop();
      const time = Date.now();
      setNow(time);
      const total = elapsed(state, time);
      const left = shown(mode, duration, total);
      if (mode === "countdown" && left === 0) return;
      timer = setTimeout(tick, nextTick(mode === "countdown" ? left : total, mode));
    };
    tick();
    const sub = AppState.addEventListener("change", (s) => (s === "active" ? tick() : stop()));
    return () => { stop(); sub.remove(); };
  }, [running, state, mode, duration]);

  useEffect(() => {
    if (!done) { finished.current = false; return; }
    if (finished.current) return;
    finished.current = true;
    setState((s) => pause(s, Date.now()));
    say(`${label}: o tempo acabou`);
    finishRef.current?.();
    onRunningChange?.(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const minute = minuteOf(value, mode);
  useEffect(() => {
    if (!running) { lastMinute.current = null; return; }
    if (lastMinute.current !== null && lastMinute.current !== minute && !done) say(status(minute * 60000));
    lastMinute.current = minute;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minute, running]);

  const setRunning = (next: boolean) => {
    const time = Date.now();
    if (runningProp === undefined) setState((s) => (next ? start(s, time) : pause(s, time)));
    setNow(time);
    say(next ? `${label} ${counted > 0 ? "retomado" : "iniciado"}` : `${label} pausado, ${status(value)}`);
    onRunningChange?.(next);
  };
  const reset = () => {
    const time = Date.now();
    const keep = runningProp === true;
    setState({ banked: 0, since: keep ? time : null });
    if (running && !keep && runningProp === undefined) onRunningChange?.(false);
    setNow(time);
    setLaps([]);
    say(`${label} zerado`);
    onReset?.();
  };
  const lap = () => {
    const total = elapsed(state, Date.now());
    const previous = laps.length ? laps[laps.length - 1].total : 0;
    const next = { index: laps.length + 1, lap: total - previous, total };
    setLaps((l) => [...l, next]);
    say(`Volta ${next.index}: ${clock(next.lap, "stopwatch")}`);
    onLap?.(next);
  };

  const fontSize = size === "sm" ? t.pick<number>("--text-h5", 20) : size === "lg" ? t.pick<number>("--text-h1", 40) : t.pick<number>("--text-h3", 28);
  const name = done ? `${label}: o tempo acabou` : `${label}, ${status(minute * 60000)}`;
  const canLap = showLaps && mode === "stopwatch";
  const buttonSize = size === "lg" ? "md" : "sm";

  return (
    <View {...rest} style={[{ gap: 12, alignItems: "flex-start" }, style]}>
      <View accessible accessibilityRole="timer" accessibilityLabel={name}>
        <Text style={{ color: t.pick<string>(done ? "--good-ink" : "--ink-1"), fontSize, lineHeight: fontSize * 1.1, fontVariant: ["tabular-nums"], ...t.font("--font-heading", "--weight-bold") }}>{clock(value, mode)}</Text>
      </View>
      {controls ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {!done ? (
            <Button size={buttonSize} variant={running ? "secondary" : "primary"} onPress={() => setRunning(!running)}>
              {running ? "Pausar" : counted > 0 ? "Retomar" : "Iniciar"}
            </Button>
          ) : null}
          {canLap && running ? <Button size={buttonSize} variant="secondary" onPress={lap}>Volta</Button> : null}
          {counted > 0 ? <Button size={buttonSize} variant="ghost" onPress={reset}>Zerar</Button> : null}
        </View>
      ) : null}
      {canLap && laps.length ? (
        <View accessibilityLabel="Voltas" style={{ alignSelf: "stretch", maxWidth: 384 }}>
          {[...laps].reverse().map((item) => (
            <View key={item.index} style={{ flexDirection: "row", gap: 12, paddingVertical: 4, borderBottomWidth: 1, borderColor: t.pick<string>("--line") }}>
              <Text style={{ flex: 1, color: t.pick<string>("--ink-2"), fontSize: t.pick<number>("--text-sm", 13) }}>Volta {item.index}</Text>
              <Text style={{ color: t.pick<string>("--ink-1"), fontVariant: ["tabular-nums"], fontSize: t.pick<number>("--text-sm", 13) }}>{clock(item.lap, "stopwatch")}</Text>
              <Text style={{ color: t.pick<string>("--ink-2"), fontVariant: ["tabular-nums"], fontSize: t.pick<number>("--text-sm", 13) }}>{clock(item.total, "stopwatch")}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
