import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { LayoutChangeEvent, ViewProps } from "react-native";
import Svg, { Circle, Line, Rect } from "react-native-svg";
import type { StatusDotTone, UptimeBarCoreProps, UptimeDay, UptimeStatus } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { hitSlopFor } from "../primitives";
import { StatusDot } from "./StatusDot";
import { fitRange, formatUptime, uptimePercent, uptimeWindow } from "./uptime";

export type { UptimeDay, UptimeStatus };
export interface UptimeBarProps extends UptimeBarCoreProps, Omit<ViewProps, "children"> {}

/** Nome de cada estado em português, o mesmo texto da web. */
export const uptimeStatusLabel: Record<UptimeStatus, string> = {
  operational: "Operacional",
  degraded: "Desempenho degradado",
  partial: "Interrupção parcial",
  major: "Interrupção grave",
  maintenance: "Manutenção",
  nodata: "Sem dados",
};
const tones: Record<UptimeStatus, StatusDotTone> = { operational: "good", degraded: "warn", partial: "warn", major: "critical", maintenance: "info", nodata: "neutral" };
const dateFormat = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", year: "numeric" });

/** "19 de dez. de 2026: Interrupção parcial. 98,38% de disponibilidade. Nota": o que o leitor de tela lê do dia. */
export function uptimeDayLabel(d: UptimeDay & { day: Date }) {
  const parts = [uptimeStatusLabel[d.status]];
  if (d.uptime != null && d.status !== "nodata") parts.push(`${formatUptime(d.uptime, "pt-BR")} de disponibilidade`);
  if (d.note) parts.push(d.note);
  return `${dateFormat.format(d.day)}: ${parts.join(". ")}`;
}

const HEIGHT = 32;

/**
 * Disponibilidade por dia. No celular não cabe um alvo de 44 pt por dia: a barra é um único
 * controle ajustável. O leitor de tela passa de dia em dia deslizando para cima e para baixo, e o
 * toque escolhe o dia pela posição; a legenda abaixo mostra data, estado e nota do dia escolhido.
 */
export function UptimeBar({ days, range = 90, responsive = true, label, status, uptime, style, ...rest }: UptimeBarProps) {
  const t = useRefy();
  const total = Math.max(1, Math.round(range));
  const [width, setWidth] = useState(0);
  const shown = responsive && width > 0 ? fitRange(total, width) : total;
  const visible = uptimeWindow(days, shown);
  const [picked, setPicked] = useState<number | null>(null);
  const selected = Math.min(picked ?? shown - 1, shown - 1);
  const percent = uptime ?? uptimePercent(visible);
  const percentText = percent != null ? `${formatUptime(percent, "pt-BR")} de disponibilidade` : undefined;
  const ink2 = t.pick<string>("--ink-2");
  const small = { color: t.pick<string>("--ink-3"), fontSize: t.pick<number>("--text-xs", 12), ...t.font("--font-body", "--weight-regular") };
  const fills: Record<UptimeStatus, string> = {
    operational: t.pick<string>("--good"),
    degraded: t.pick<string>("--weak"),
    partial: t.mix(t.pick<string>("--weak"), 50, t.pick<string>("--critical")),
    major: t.pick<string>("--critical"),
    maintenance: t.pick<string>("--info"),
    nodata: "transparent",
  };
  const surface = t.pick<string>("--surface");
  const step = width / shown;

  const marks = visible.map((d, i) => {
    const x = i * step + 1;
    const w = Math.max(1, step - 2);
    const color = fills[d.status];
    const shapes = [
      <Rect key="r" x={x} y={0} width={w} height={HEIGHT} rx={2} fill={color} stroke={d.status === "nodata" ? t.pick<string>("--line-strong") : i === selected && picked != null ? t.pick<string>("--ink-1") : undefined} strokeWidth={1} />,
    ];
    // Forma além da cor, como na web: faixas, listras, xadrez e pontos.
    if (d.status === "degraded") for (let y = 5; y < HEIGHT; y += 5) shapes.push(<Line key={`d${y}`} x1={x} x2={x + w} y1={y} y2={y} stroke={surface} strokeWidth={1} />);
    if (d.status === "partial" || d.status === "major") for (let y = -w; y < HEIGHT; y += 6) shapes.push(<Line key={`p${y}`} x1={x} x2={x + w} y1={y + w} y2={y} stroke={surface} strokeWidth={1} />);
    if (d.status === "major") for (let y = -w; y < HEIGHT; y += 6) shapes.push(<Line key={`m${y}`} x1={x} x2={x + w} y1={y} y2={y + w} stroke={surface} strokeWidth={1} />);
    if (d.status === "maintenance") for (let y = 3; y < HEIGHT; y += 5) shapes.push(<Circle key={`c${y}`} cx={x + w / 2} cy={y} r={1} fill={surface} />);
    return shapes;
  });

  const day = visible[selected];
  return (
    <View {...rest} style={[{ gap: 8 }, style]}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 12, rowGap: 4 }}>
        {label ? <Text style={{ color: t.pick<string>("--ink-1"), fontSize: t.pick<number>("--text-sm", 13), ...t.font("--font-body", "--weight-semibold") }}>{label}</Text> : null}
        {status ? <StatusDot tone={tones[status]}>{uptimeStatusLabel[status]}</StatusDot> : null}
        {percentText ? <Text style={{ marginLeft: "auto", color: ink2, fontSize: t.pick<number>("--text-sm", 13), fontVariant: ["tabular-nums"] }}>{percentText}</Text> : null}
      </View>
      <Pressable
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`${label ?? "Disponibilidade"}, últimos ${shown} dias`}
        accessibilityValue={{ text: day ? uptimeDayLabel(day) : undefined }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => setPicked(Math.max(0, Math.min(shown - 1, selected + (e.nativeEvent.actionName === "increment" ? 1 : -1))))}
        onPress={(e) => step > 0 && setPicked(Math.max(0, Math.min(shown - 1, Math.floor(e.nativeEvent.locationX / step))))}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        hitSlop={hitSlopFor(HEIGHT)}
        style={{ height: HEIGHT }}
      >
        {width > 0 ? <Svg width={width} height={HEIGHT}>{marks}</Svg> : null}
      </Pressable>
      {picked != null && day ? <Text style={{ color: ink2, fontSize: t.pick<number>("--text-sm", 13) }}>{uptimeDayLabel(day)}</Text> : null}
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={small}>{`${shown} dias atrás`}</Text>
        <Text style={small}>Hoje</Text>
      </View>
    </View>
  );
}
