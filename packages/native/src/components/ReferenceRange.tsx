import { useMemo } from "react";
import { I18nManager, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { ReferenceRangeCoreProps, ReferenceRangeStatus } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { Badge } from "./Badge";
import type { BadgeTone } from "./Badge";
import { referenceScale, referenceStatus } from "../pure/referenceLimits";

export type { ReferenceRangeStatus };
export { referenceScale, referenceStatus };
export interface ReferenceRangeProps extends ReferenceRangeCoreProps, Omit<ViewProps, "children"> {}

// Os mesmos textos da web em português (src/lib/messages/pt.ts, referenceRange).
const STATUS: Record<ReferenceRangeStatus, string> = { criticalLow: "Crítico baixo", low: "Baixo", normal: "Normal", high: "Alto", criticalHigh: "Crítico alto" };
const TONE: Record<ReferenceRangeStatus, BadgeTone> = { criticalLow: "danger", low: "warn", normal: "success", high: "warn", criticalHigh: "danger" };

/**
 * Resultado de exame com a faixa de referência, a mesma conta da web: barra com a faixa normal, ponto do
 * valor, selo com a palavra do status e "Normal: 70 a 99 mg/dL". Valor além das pontas fica preso na
 * ponta com uma seta. O leitor de tela ouve um elemento só com nome, valor, unidade, status e faixa.
 */
export function ReferenceRange({ label, value, unit, low, high, criticalLow, criticalHigh, min, max, status: forced, formatOptions, locale = "pt-BR", style, ...rest }: ReferenceRangeProps) {
  const t = useRefy();
  const format = useMemo(() => {
    try {
      return new Intl.NumberFormat(locale, formatOptions);
    } catch {
      return new Intl.NumberFormat(undefined, formatOptions);
    }
  }, [locale, formatOptions]);
  const scale = referenceScale({ value, low, high, criticalLow, criticalHigh, min, max });
  const status = forced ?? referenceStatus(value, { low, high, criticalLow, criticalHigh });
  const valueText = format.format(value);
  const withUnit = unit ? `${valueText} ${unit}` : valueText;
  const rangeText = `Normal: ${format.format(Math.min(low, high))} a ${format.format(Math.max(low, high))}${unit ? ` ${unit}` : ""}`;
  const outside = scale.outside === "below" ? "abaixo do começo da escala" : scale.outside === "above" ? "acima do fim da escala" : null;
  const summary = `${outside ? `${withUnit}, ${outside}` : withUnit}, ${STATUS[status]}. ${rangeText}`;
  const tone = t.pick<string>(status === "normal" ? "--good" : status === "low" || status === "high" ? "--weak" : "--critical");
  const good = t.pick<string>("--good");
  const marker = t.pick<number>("--reference-range-marker-size", "--space-4", 16);
  const track = t.pick<number>("--reference-range-track-height", "--space-2", 8);
  const radius = t.pick<number>("--reference-range-radius", 999);
  const zone = (start: number, size: number, color: string, extra?: object) => (
    <View style={{ position: "absolute", top: 0, bottom: 0, start: `${start}%`, width: `${size}%`, borderRadius: radius, backgroundColor: color, ...extra }} />
  );
  // A seta aponta para fora da barra: para o fim em "above", para o começo em "below", e o RTL inverte.
  const flip = (scale.outside === "below") !== I18nManager.isRTL;
  const now = Math.min(scale.max, Math.max(scale.min, value));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: scale.min, max: scale.max, now: Number.isFinite(now) ? now : scale.min, text: summary }}
      {...rest}
      style={[{ gap: t.pick<number>("--reference-range-gap", "--space-2", 8), minWidth: 0 }, style]}
    >
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", columnGap: t.pick<number>("--space-3", 12), rowGap: t.pick<number>("--space-1", 4) }}>
        <Text style={{ flexShrink: 1, fontSize: t.pick<number>("--text-sm", 13), color: t.pick<string>("--ink-1"), ...t.font("--font-body", "--weight-medium") }}>{label}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: t.pick<number>("--space-2", 8) }}>
          <Text style={{ fontSize: t.pick<number>("--text-lg", 18), color: t.pick<string>("--ink-1"), ...t.font("--font-headline", "--weight-bold"), fontVariant: ["tabular-nums"] }}>
            {valueText}
            {unit ? <Text style={{ fontSize: t.pick<number>("--text-xs", 12), color: t.pick<string>("--ink-3"), ...t.font("--font-body", "--weight-regular") }}>{` ${unit}`}</Text> : null}
          </Text>
          <Badge tone={TONE[status]}>{STATUS[status]}</Badge>
        </View>
      </View>
      <View style={{ height: track, marginVertical: (marker - track) / 2, marginHorizontal: marker / 2, borderRadius: radius, backgroundColor: t.pick<string>("--reference-range-track-background", t.mix(t.pick<string>("--ink-1"), 10, "transparent")) }}>
        {scale.criticalLow != null && scale.criticalLow > 0 && zone(0, scale.criticalLow, t.pick<string>("--reference-range-critical-background", t.mix(t.pick<string>("--critical"), 25, "transparent")))}
        {scale.criticalHigh != null && scale.criticalHigh < 100 && zone(scale.criticalHigh, 100 - scale.criticalHigh, t.pick<string>("--reference-range-critical-background", t.mix(t.pick<string>("--critical"), 25, "transparent")))}
        {zone(scale.normal[0], scale.normal[1] - scale.normal[0], t.pick<string>("--reference-range-normal-background", t.mix(good, 45, "transparent")), { borderWidth: 1, borderColor: t.mix(good, 70, "transparent") })}
        {scale.outside ? (
          <Svg width={marker} height={marker} viewBox="0 0 12 12" style={{ position: "absolute", top: (track - marker) / 2, start: `${scale.position}%`, marginStart: -marker / 2, transform: [{ scaleX: flip ? -1 : 1 }] }}>
            <Path d="M2 0 11 6 2 12z" fill={tone} />
          </Svg>
        ) : (
          <View style={{ position: "absolute", top: (track - marker) / 2, start: `${scale.position}%`, marginStart: -marker / 2, width: marker, height: marker, borderRadius: marker / 2, backgroundColor: tone, borderWidth: 2, borderColor: t.pick<string>("--reference-range-marker-ring", "--surface") }} />
        )}
      </View>
      <Text style={{ fontSize: t.pick<number>("--text-xs", 12), color: t.pick<string>("--ink-3"), ...t.font(["--interface-detail-font", "--font-mono"], "--weight-regular"), fontVariant: ["tabular-nums"] }}>{rangeText}</Text>
    </View>
  );
}
