import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, AppState, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { CountdownCoreProps, CountdownFormat, CountdownSize, CountdownTone, CountdownVariant } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { countdownParts, secondsLeft, spokenParts, toTime } from "./countdownTime";
import type { CountdownUnit } from "./countdownTime";

export type { CountdownFormat, CountdownSize, CountdownTone, CountdownVariant };
export interface CountdownProps extends CountdownCoreProps, Omit<ViewProps, "children"> {}

const words: Record<CountdownUnit, [string, string]> = { day: ["dia", "dias"], hour: ["hora", "horas"], minute: ["minuto", "minutos"], second: ["segundo", "segundos"] };
/** "dia" ou "dias": no português 0 e 1 são singulares ("00 segundo"), como no Intl.PluralRules("pt-BR") da web. */
export const countdownUnit = (unit: CountdownUnit, n: number) => words[unit][n === 0 || n === 1 ? 0 : 1];

/** "2 horas e 5 minutos": o mesmo texto que a web monta com Intl em português, sem depender do Intl do Hermes. */
export function countdownDuration(total: number) {
  const parts = spokenParts(total).map(({ unit, value }) => `${value} ${countdownUnit(unit, value)}`);
  if (!parts.length) return "menos de um minuto";
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} e ${parts[parts.length - 1]}`;
}

const inks: Record<CountdownTone, [string, string]> = {
  neutral: ["--ink-1", "--surface-2"],
  success: ["--good-ink", "--good-soft"],
  info: ["--info-ink", "--info-soft"],
  warn: ["--weak-ink", "--weak-soft"],
  danger: ["--critical-ink", "--critical-soft"],
};
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Contagem regressiva. O leitor de tela lê "Termina em 2 horas e 5 minutos" no rótulo, que muda
 * uma vez por minuto; o fim é anunciado uma vez. Com o app em segundo plano o relógio para e
 * recalcula ao voltar.
 */
export function Countdown({ to, now, format = "auto", variant = "inline", label, completedLabel = "Encerrado", onComplete, size = "md", tone = "neutral", style, ...rest }: CountdownProps) {
  const t = useRefy();
  const target = toTime(to) ?? Number.NaN;
  const [current, setCurrent] = useState(() => toTime(now) ?? Date.now());
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;
  const fired = useRef(false);
  const ranWhileMounted = useRef(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => { if (timer) clearTimeout(timer); timer = undefined; };
    const tick = () => {
      stop();
      const time = Date.now();
      setCurrent(time);
      const left = target - time;
      if (Number.isFinite(left) && left > 0) timer = setTimeout(tick, left % 1000 || 1000);
    };
    tick();
    const sub = AppState.addEventListener("change", (state) => (state === "active" ? tick() : stop()));
    return () => { stop(); sub.remove(); };
  }, [target]);

  const total = secondsLeft(target, current);
  const done = total === 0;

  useEffect(() => {
    if (!done) { fired.current = false; ranWhileMounted.current = true; return; }
    if (fired.current) return;
    fired.current = true;
    completeRef.current?.();
    if (ranWhileMounted.current) AccessibilityInfo.announceForAccessibility?.(completedLabel);
  }, [done, completedLabel]);

  const [ink, box] = inks[tone];
  const fontSize = size === "sm" ? t.pick<number>("--text-sm", 13) : size === "lg" ? t.pick<number>("--text-lg", 18) : t.pick<number>("--text-md", 15);
  const muted = { color: t.pick<string>("--ink-2"), fontSize, ...t.font("--font-body", "--weight-regular") };
  const duration = countdownDuration(total);
  const name = done ? completedLabel : label ? `${label} ${duration}` : `Termina em ${duration}`;
  const parts = countdownParts(total, format);

  let visual;
  if (done) visual = <Text style={muted}>{completedLabel}</Text>;
  else if (variant === "boxes")
    visual = (
      <View style={{ flexDirection: "row", gap: 8 }}>
        {parts.map(({ unit, value }) => (
          <View key={unit} style={{ minWidth: fontSize * 3.6, alignItems: "center", paddingVertical: 8, paddingHorizontal: 8, borderRadius: t.pick<number>("--radius-md", 8), borderWidth: 1, borderColor: t.pick<string>(tone === "neutral" ? "--line" : box), backgroundColor: t.pick<string>(box) }}>
            <Text style={{ color: t.pick<string>(ink), fontSize: fontSize * 1.6, lineHeight: fontSize * 1.8, fontVariant: ["tabular-nums"], ...t.font("--font-heading", "--weight-bold") }}>{pad(value)}</Text>
            <Text style={{ color: t.pick<string>("--ink-2"), fontSize: t.pick<number>(size === "sm" ? "--text-2xs" : "--text-xs", 11) }}>{countdownUnit(unit, value)}</Text>
          </View>
        ))}
      </View>
    );
  else {
    const day = parts[0].unit === "day" ? parts[0] : null;
    const clock = (day ? parts.slice(1) : parts).map((p) => pad(p.value)).join(":");
    visual = (
      <Text style={{ color: t.pick<string>(ink), fontSize, fontVariant: ["tabular-nums"], ...t.font("--font-body", "--weight-semibold") }}>
        {day ? `${day.value}d ${clock}` : clock}
      </Text>
    );
  }

  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={name} {...rest} style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }, style]}>
      {label && !done ? <Text style={muted}>{label}</Text> : null}
      {visual}
    </View>
  );
}
