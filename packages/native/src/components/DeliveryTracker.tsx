import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import { geoMercator, geoPath } from "d3-geo";
import type {
  DeliveryAreaKind,
  DeliveryCoordinate,
  DeliveryEta,
  DeliveryMapData,
  DeliveryMarker,
  DeliveryStage,
  DeliveryStageId,
  DeliveryTrackerCoreProps,
  DeliveryTrackerStatus,
} from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { Badge } from "./Badge";
import { StatusDot } from "./StatusDot";

export type { DeliveryCoordinate, DeliveryEta, DeliveryMapData, DeliveryMarker, DeliveryStage, DeliveryStageId, DeliveryTrackerStatus };
export interface DeliveryTrackerProps extends DeliveryTrackerCoreProps, Omit<ViewProps, "children"> {
  /** Altura do mapa em pt. Padrão 200. */
  mapHeight?: number;
}

// Os mesmos textos da web em português (src/lib/messages/pt.ts, deliveryTracker).
const text = {
  label: "Acompanhamento da entrega",
  stages: "Etapas da entrega",
  stage: { placed: "Pedido feito", preparing: "Preparando", "out-for-delivery": "Saiu para entrega", arriving: "Chegando", delivered: "Entregue" } as Record<string, string>,
  state: { done: "concluída", current: "etapa atual", upcoming: "ainda não começou", missed: "não alcançada" },
  status: { active: "A caminho", delayed: "Atrasado", cancelled: "Cancelado", delivered: "Entregue" } as Record<DeliveryTrackerStatus, string>,
  eta: (from: string, to: string) => `Chega entre ${from} e ${to}`,
  etaDelayed: (from: string, to: string) => `Agora chega entre ${from} e ${to}`,
  deliveredAt: (time: string) => `Entregue às ${time}`,
  cancelled: "Este pedido foi cancelado",
  map: "Mapa da entrega",
  courier: "Entregador",
  destination: "Destino",
  courierMarker: (name: string, distance: string) => `${name}, a ${distance} do destino`,
  destinationMarker: (name: string) => `${name}, destino`,
  mapText: (name: string, distance: string, destination: string) => `${name} está a ${distance} de ${destination}.`,
  mapTextNoCourier: (destination: string) => `Entrega em ${destination}.`,
};

type StageState = keyof typeof text.state;
const badgeTone = { active: "info", delayed: "warn", cancelled: "danger", delivered: "success" } as const;

/** Distância em km entre dois pontos [longitude, latitude] (haversine), a mesma conta da web. */
/**
 * Caminho SVG de uma linha ou contorno, ponto a ponto pela projeção. Área não passa pelo geoPath porque
 * o d3-geo lê o polígono na esfera: um contorno no sentido anti-horário pintaria o mundo inteiro.
 */
function projectedPath(points: readonly DeliveryCoordinate[], project: (point: DeliveryCoordinate) => [number, number] | null, closed: boolean) {
  const xy = points.map(project).filter((point): point is [number, number] => point !== null && Number.isFinite(point[0]) && Number.isFinite(point[1]));
  if (xy.length < (closed ? 3 : 2)) return "";
  const d = xy.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  return closed ? `${d}Z` : d;
}

export function deliveryDistanceKm(a: DeliveryCoordinate, b: DeliveryCoordinate) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b[1] - a[1]) * rad) / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(((b[0] - a[0]) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** "800 m" abaixo de 1 km, "1,2 km" acima, no locale pedido. */
export function deliveryDistanceText(km: number, locale = "pt-BR") {
  const rounded = Math.max(100, Math.round(km * 10) * 100);
  if (rounded < 1000) return `${rounded.toLocaleString(locale)} m`;
  return `${(Math.round(km * 10) / 10).toLocaleString(locale)} km`;
}

const toDate = (value: Date | string | undefined) => {
  if (value === undefined) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

/** Hora "19:40" no locale e fuso pedidos; sem Intl com fuso no aparelho, cai na hora local. */
export function deliveryHour(date: Date, locale = "pt-BR", timeZone?: string, format?: Intl.DateTimeFormatOptions) {
  try {
    return new Intl.DateTimeFormat(locale, { ...(format ?? { hour: "numeric", minute: "2-digit" }), timeZone }).format(date);
  } catch {
    return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  }
}

/**
 * Acompanhamento de entrega: etapas com a hora e a atual marcada, previsão de chegada e, com `map`,
 * entregador e destino num desenho em react-native-svg. A mudança de etapa ou de estado é anunciada
 * uma vez pelo leitor de tela (nada ao montar).
 */
export function DeliveryTracker({ stages, current, status = "active", eta, note, map, onMarkerSelect, label, locale = "pt-BR", timeZone, stageTimeFormat, mapHeight = 200, style, ...rest }: DeliveryTrackerProps) {
  const t = useRefy();
  const [width, setWidth] = useState(0);
  const hour = (date: Date) => deliveryHour(date, locale, timeZone);
  const stageTime = (date: Date) => deliveryHour(date, locale, timeZone, stageTimeFormat);
  const stageLabel = (stage: DeliveryStage) => stage.label ?? text.stage[stage.id] ?? stage.id;
  const currentIndex = Math.max(0, stages.findIndex((stage) => stage.id === current));
  const currentStage = stages[currentIndex];
  const stateOf = (index: number): StageState =>
    status === "delivered" || index < currentIndex ? "done" : index === currentIndex ? "current" : status === "cancelled" ? "missed" : "upcoming";

  const from = toDate(eta?.from);
  const to = toDate(eta?.to);
  const etaText = from && to ? (status === "delayed" ? text.etaDelayed : text.eta)(hour(from), hour(to)) : undefined;
  const deliveredTime = toDate(currentStage?.time);
  const headline =
    status === "delivered"
      ? deliveredTime ? text.deliveredAt(hour(deliveredTime)) : text.status.delivered
      : status === "cancelled"
        ? text.cancelled
        : etaText ?? (currentStage ? stageLabel(currentStage) : text.status[status]);
  const spoken =
    status === "delivered" || status === "cancelled" ? headline : [currentStage ? stageLabel(currentStage) : "", etaText ?? ""].filter(Boolean).join(". ");

  const key = `${current}|${status}`;
  const lastKey = useRef(key);
  useEffect(() => {
    if (lastKey.current === key) return;
    lastKey.current = key;
    AccessibilityInfo.announceForAccessibility(spoken);
  }, [key, spoken]);

  const courier = map?.courier && status !== "delivered" && status !== "cancelled" ? map.courier : undefined;
  const courierName = map?.courierLabel ?? text.courier;
  const destinationName = map?.destinationLabel ?? text.destination;
  const distance = map && courier ? deliveryDistanceText(deliveryDistanceKm(courier, map.destination), locale) : undefined;
  const mapText = !map
    ? ""
    : distance
      ? map.destinationLabel ? text.mapText(courierName, distance, map.destinationLabel) : `${text.courierMarker(courierName, distance)}.`
      : text.mapTextNoCourier(destinationName);

  // Mesma projeção da web (Mercator do d3-geo), ajustada ao espaço do mapa.
  const drawing = useMemo(() => {
    if (!map || width <= 0) return null;
    const route = map.route && map.route.length > 1 ? map.route : undefined;
    const points: DeliveryCoordinate[] = [map.destination, ...(courier ? [courier] : []), ...(route ?? [])];
    const projection = geoMercator();
    const pad = 28;
    if (points.length > 1) projection.fitExtent([[pad, pad], [width - pad, mapHeight - pad]], { type: "MultiPoint", coordinates: points });
    else projection.center(map.destination).scale(200000).translate([width / 2, mapHeight / 2]);
    const project = (point: DeliveryCoordinate) => projection(point);
    return {
      // Áreas e ruas não entram no enquadramento, que segue a rota e os marcadores, como na web.
      areas: (map.areas ?? []).map((area) => ({ kind: area.kind ?? "building", d: projectedPath(area.shape, project, true) })).filter((area) => area.d),
      streets: (map.streets ?? []).map((street) => projectedPath(street, project, false)).filter(Boolean),
      route: route ? geoPath(projection)({ type: "LineString", coordinates: route }) ?? "" : "",
      destination: projection(map.destination) ?? [width / 2, mapHeight / 2],
      courier: courier ? projection(courier) ?? undefined : undefined,
    };
  }, [map, courier, width, mapHeight]);

  const ink1 = t.pick<string>("--ink-1"), ink2 = t.pick<string>("--ink-2"), ink3 = t.pick<string>("--ink-3");
  const surface = t.pick<string>("--surface");
  const line = t.pick<string>("--line");
  const good = t.pick<string>("--good");
  const primary = t.pick<string>("--primary");
  const sm = t.size("--text-sm", 14), xs = t.size("--text-xs", 12), h4 = t.size("--text-h4", 20);
  const s = (name: string, fallback: number) => t.size(name, fallback);

  const mapBase = t.pick<string>("--surface-container-high", "--surface-2");
  const areaFill = (kind: DeliveryAreaKind) =>
    kind === "park" ? t.mix(good, 22, mapBase) : kind === "water" ? t.mix(t.pick<string>("--info"), 24, mapBase) : t.mix(ink1, 7, mapBase);

  const markerButton = (kind: DeliveryMarker, at: [number, number]) => (
    <Pressable
      key={kind}
      accessibilityRole="button"
      accessibilityLabel={kind === "courier" ? text.courierMarker(courierName, distance ?? "") : text.destinationMarker(destinationName)}
      onPress={() => onMarkerSelect?.(kind)}
      style={{ position: "absolute", left: at[0] - 22, top: at[1] - 22, width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
    >
      <View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: surface, alignItems: "center", justifyContent: "center", backgroundColor: kind === "courier" ? primary : ink1 }}>
        <View style={{ width: 10, height: 10, borderRadius: kind === "courier" ? 5 : 2, backgroundColor: kind === "courier" ? t.pick<string>("--on-primary") : surface }} />
      </View>
    </Pressable>
  );

  return (
    <View accessibilityLabel={label ?? text.label} style={[{ width: "100%", gap: s("--space-4", 16) }, style]} {...rest}>
      <View style={{ alignItems: "flex-start", gap: s("--space-2", 8) }}>
        <Badge tone={badgeTone[status]} dot>{text.status[status]}</Badge>
        <Text accessibilityRole="header" style={{ color: ink1, fontSize: h4, lineHeight: Math.round(h4 * 1.25), ...t.font(["--font-headline", "--font-body"], "--weight-semi") }}>{headline}</Text>
        {note ? <Text style={{ color: ink2, fontSize: sm, lineHeight: Math.round(sm * 1.5), ...t.font("--font-body", "--weight-regular") }}>{note}</Text> : null}
      </View>

      {map ? (
        <View style={{ gap: s("--space-2", 8), padding: s("--space-2", 8), borderWidth: 1, borderColor: line, borderRadius: t.pick<number>("--radius-lg", 12), backgroundColor: surface }}>
          <View accessibilityLabel={`${text.map}. ${mapText}`} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: mapHeight, borderRadius: t.pick<number>("--radius-md", 8), overflow: "hidden", backgroundColor: t.pick<string>("--surface-container-high", "--surface-2") }}>
            {drawing ? (
              <>
                <Svg width={width} height={mapHeight} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  {drawing.areas.map((area, index) => <Path key={`a${index}`} d={area.d} fill={areaFill(area.kind)} />)}
                  {drawing.streets.map((d, index) => <Path key={`s${index}`} d={d} fill="none" stroke={surface} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />)}
                  {drawing.route ? <Path d={drawing.route} fill="none" stroke={primary} strokeWidth={3} strokeDasharray="6 5" strokeLinecap="round" strokeLinejoin="round" /> : null}
                </Svg>
                {markerButton("destination", drawing.destination)}
                {drawing.courier ? markerButton("courier", drawing.courier) : null}
              </>
            ) : null}
          </View>
          <Text style={{ color: ink2, fontSize: sm, lineHeight: Math.round(sm * 1.5), paddingHorizontal: s("--space-2", 8), ...t.font("--font-body", "--weight-regular") }}>{mapText}</Text>
        </View>
      ) : null}

      <View accessibilityLabel={text.stages}>
        {stages.map((stage, index) => {
          const state = stateOf(index);
          const time = toDate(stage.time);
          const done = state === "done";
          const isCurrent = index === currentIndex;
          const dotTone = state === "current" ? (status === "cancelled" ? "critical" : status === "delayed" ? "warn" : "info") : "neutral";
          return (
            <View
              key={stage.id}
              accessible
              accessibilityLabel={`${stageLabel(stage)}, ${text.state[state]}${time ? `, ${stageTime(time)}` : ""}`}
              accessibilityState={{ selected: isCurrent }}
              style={{ flexDirection: "row", alignItems: "center", gap: s("--space-3", 12), minHeight: 44 }}
            >
              {index < stages.length - 1 ? (
                <View style={{ position: "absolute", left: done ? 11 : 11.5, top: 34, bottom: -10, width: done ? 2 : 1, backgroundColor: done ? good : line }} />
              ) : null}
              <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: state === "current" ? 2 : 1, borderColor: done ? good : state === "current" ? ink1 : line, backgroundColor: done ? good : surface }}>
                {done ? <Text style={{ color: t.pick<string>("--on-good"), fontSize: xs, ...t.font("--font-body", "--weight-bold") }}>✓</Text> : <StatusDot tone={dotTone} />}
              </View>
              <Text style={{ flex: 1, minWidth: 0, color: state === "upcoming" || state === "missed" ? ink3 : ink1, fontSize: sm, textDecorationLine: state === "missed" ? "line-through" : "none", ...t.font("--font-body", isCurrent ? "--weight-semi" : "--weight-regular") }}>{stageLabel(stage)}</Text>
              {time ? <Text style={{ color: ink2, fontSize: xs, fontVariant: ["tabular-nums"], ...t.font(["--font-mono", "--font-body"], "--weight-regular") }}>{stageTime(time)}</Text> : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}
