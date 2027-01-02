"use client";
import { cloneElement, forwardRef, isValidElement, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode, SVGProps } from "react";
import { createPortal } from "react-dom";
import { geoMercator } from "d3-geo";
import type {
  DeliveryArea,
  DeliveryAreaKind,
  DeliveryCoordinate,
  DeliveryEta,
  DeliveryMapData,
  DeliveryMarker,
  DeliveryStage,
  DeliveryStageId,
  DeliveryTrackerCoreProps,
  DeliveryTrackerStatus,
} from "../../contracts/delivery-tracker";
import { Badge } from "../Badge";
import type { BadgeTone } from "../Badge/Badge";
import { D3Chart } from "../Charts/D3Chart";
import { StatusDot } from "../StatusDot";
import type { StatusDotTone } from "../StatusDot/StatusDot";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { distanceKm, projectedPath, toDate } from "./deliveryMath";
import styles from "./DeliveryTracker.module.css";

export type { DeliveryArea, DeliveryAreaKind, DeliveryCoordinate, DeliveryEta, DeliveryMapData, DeliveryMarker, DeliveryStage, DeliveryStageId, DeliveryTrackerStatus };

/** Props for the DeliveryTracker component. */
export interface DeliveryTrackerProps extends DeliveryTrackerCoreProps, Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The stages, in order. */
  stages: DeliveryStage[];
  /** Id of the stage the delivery is in now. A change is announced once to screen readers. */
  current: string;
  /** Height of the map in pixels. Default 240. */
  mapHeight?: number;
}

type StageState = "done" | "current" | "upcoming" | "missed";

const statusTone: Record<DeliveryTrackerStatus, BadgeTone> = { active: "info", delayed: "warn", cancelled: "danger", delivered: "success" };

const check = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m20 6-11 11-5-5" />
  </svg>
);
const courierIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="6" cy="17" r="3" />
    <circle cx="18" cy="17" r="3" />
    <path d="M9 17h6l-3-8H8M15 6h3l2.5 8" />
  </svg>
);
const destinationIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" />
  </svg>
);

/**
 * Puts the markers in an HTML layer over the map. The map is a picture to screen readers
 * (role="img"), so buttons drawn inside it could not be reached; over it, each marker is a real button.
 */
function MarkerLayer({ label, children }: { label: string; children: ReactNode }) {
  const anchor = useRef<SVGGElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const plot = anchor.current?.ownerSVGElement?.parentElement;
    if (!plot) return;
    const layer = document.createElement("div");
    layer.className = styles.markerLayer;
    plot.appendChild(layer);
    setHost(layer);
    return () => {
      layer.remove();
      setHost(null);
    };
  }, []);
  // React events still bubble to the map through the portal; the markers keep keys and focus to themselves.
  const stop = (event: { stopPropagation: () => void }) => event.stopPropagation();
  return (
    <g ref={anchor}>
      {host &&
        createPortal(
          <div role="group" aria-label={label} onKeyDown={stop} onFocus={stop} onBlur={stop} onClick={stop} onPointerMove={stop}>
            {children}
          </div>,
          host,
        )}
    </g>
  );
}

/**
 * Acompanhamento de entrega: etapas com a hora de cada uma e a atual marcada, previsão de chegada
 * no idioma da página e, se houver `map`, o entregador e o destino sobre os gráficos geo do Refy.
 * A mudança de etapa ou de estado é anunciada uma vez numa região live educada.
 */
export const DeliveryTracker = forwardRef<HTMLElement, DeliveryTrackerProps>(function DeliveryTracker(
  { stages, current, status = "active", eta, note, map, onMarkerSelect, label: labelProp, locale: localeProp, timeZone, stageTimeFormat, mapHeight = 240, className, ...rest },
  ref,
) {
  const m = useComponentMessages("deliveryTracker", enMessages.deliveryTracker);
  const contextLocale = useLocale();
  const locale = localeProp ?? contextLocale;
  const label = labelProp ?? m.label;

  const hour = useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone });
    return (value: Date) => format.format(value);
  }, [locale, timeZone]);
  const stageTime = useMemo(() => {
    if (!stageTimeFormat) return hour;
    const format = new Intl.DateTimeFormat(locale, { ...stageTimeFormat, timeZone });
    return (value: Date) => format.format(value);
  }, [hour, locale, timeZone, stageTimeFormat]);
  const km = useMemo(() => {
    const format = new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer", maximumFractionDigits: 1 });
    const meters = new Intl.NumberFormat(locale, { style: "unit", unit: "meter", maximumFractionDigits: 0 });
    // Rounded to 100 m first, so 0.97 km reads "1 km" and not "1,000 m".
    return (value: number) => {
      const rounded = Math.max(100, Math.round(value * 10) * 100);
      return rounded < 1000 ? meters.format(rounded) : format.format(value);
    };
  }, [locale]);

  const stageLabel = (stage: DeliveryStage) => stage.label ?? m.stage[stage.id] ?? stage.id;
  const currentIndex = Math.max(0, stages.findIndex((stage) => stage.id === current));
  const currentStage = stages[currentIndex];
  const stateOf = (index: number): StageState =>
    status === "delivered" || index < currentIndex ? "done" : index === currentIndex ? "current" : status === "cancelled" ? "missed" : "upcoming";
  const stateText: Record<StageState, string> = { done: m.done, current: m.current, upcoming: m.upcoming, missed: m.notReached };

  const from = toDate(eta?.from);
  const to = toDate(eta?.to);
  const etaText = from && to ? (status === "delayed" ? m.etaDelayed : m.eta)(hour(from), hour(to)) : undefined;
  const deliveredTime = toDate(currentStage?.time);
  const headline =
    status === "delivered"
      ? deliveredTime ? m.deliveredAt(hour(deliveredTime)) : m.status.delivered
      : status === "cancelled"
        ? m.cancelled
        : etaText ?? (currentStage ? stageLabel(currentStage) : m.status[status]);
  const spoken =
    status === "delivered" || status === "cancelled"
      ? headline
      : [currentStage ? stageLabel(currentStage) : "", etaText ?? ""].filter(Boolean).join(". ");

  // One polite announcement per change of stage or state. Nothing on the first render.
  const [announcement, setAnnouncement] = useState("");
  const key = `${current}|${status}`;
  const lastKey = useRef(key);
  useEffect(() => {
    if (lastKey.current === key) return;
    lastKey.current = key;
    setAnnouncement(spoken);
  }, [key, spoken]);

  // Map: the courier leaves the map once the order is delivered or cancelled.
  const courier = map?.courier && status !== "delivered" && status !== "cancelled" ? map.courier : undefined;
  const courierName = map?.courierLabel ?? m.courier;
  const destinationName = map?.destinationLabel ?? m.destination;
  const distance = map && courier ? km(distanceKm(courier, map.destination)) : undefined;
  const mapText = !map
    ? ""
    : distance
      ? map.destinationLabel ? m.mapText(courierName, distance, map.destinationLabel) : `${m.courierMarker(courierName, distance)}.`
      : m.mapTextNoCourier(destinationName);

  const projection = useMemo(() => geoMercator(), []);
  // The map data: the route as a line, the destination and the courier as points. Each one is a row
  // of the chart's data table, with its distance to the destination in kilometres as the value.
  const features = useMemo(() => {
    if (!map) return null;
    const round = (value: number) => Math.round(value * 10) / 10;
    const route = map.route && map.route.length > 1 ? map.route : undefined;
    const routeKm = route ? route.slice(1).reduce((sum, point, index) => sum + distanceKm(route[index], point), 0) : 0;
    return {
      type: "FeatureCollection" as const,
      features: [
        ...(route ? [{ type: "Feature" as const, id: "route", properties: { name: m.route, value: round(routeKm) }, geometry: { type: "LineString" as const, coordinates: route } }] : []),
        { type: "Feature" as const, id: "destination", properties: { name: destinationName, value: 0 }, geometry: { type: "Point" as const, coordinates: map.destination } },
        ...(courier ? [{ type: "Feature" as const, id: "courier", properties: { name: courierName, value: round(distanceKm(courier, map.destination)) }, geometry: { type: "Point" as const, coordinates: courier } }] : []),
      ],
    };
  }, [map, courier, m.route, destinationName, courierName]);

  const basemap = (data: DeliveryMapData) => {
    const project = (point: DeliveryCoordinate) => projection(point);
    const areas = (data.areas ?? []).map((area, index) => ({ key: index, kind: area.kind ?? "building", d: projectedPath(area.shape, project, true) })).filter((area) => area.d);
    const streets = (data.streets ?? []).map((street, index) => ({ key: index, d: projectedPath(street, project, false) })).filter((street) => street.d);
    if (!areas.length && !streets.length) return null;
    return (
      <g aria-hidden="true" className={styles.basemap}>
        {areas.map((area) => <path key={`a${area.key}`} d={area.d} className={styles.area} data-kind={area.kind} />)}
        {streets.map((street) => <path key={`s${street.key}`} d={street.d} className={styles.street} />)}
      </g>
    );
  };

  const marker = (kind: DeliveryMarker, point: DeliveryCoordinate, width: number, height: number) => {
    const [x, y] = projection(point) ?? [0, 0];
    const name = kind === "courier" ? m.courierMarker(courierName, distance ?? "") : m.destinationMarker(destinationName);
    return (
      <button
        key={kind}
        type="button"
        className={cn(styles.marker, styles[kind])}
        style={{ left: `${(x / width) * 100}%`, top: `${(y / height) * 100}%` }}
        aria-label={name}
        data-marker={kind}
        onClick={() => onMarkerSelect?.(kind)}
      >
        {kind === "courier" ? courierIcon : destinationIcon}
        <span className={styles.caption} aria-hidden="true">{kind === "courier" ? courierName : destinationName}</span>
      </button>
    );
  };

  return (
    <section ref={ref} className={cn(styles.root, className)} aria-label={label} data-status={status} {...rest}>
      <header className={styles.head}>
        <Badge tone={statusTone[status]} dot>{m.status[status]}</Badge>
        <p className={styles.headline}>{headline}</p>
        {note && <p className={styles.note}>{note}</p>}
      </header>
      <p className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true" data-delivery-live="">
        {announcement}
      </p>
      <div className={cn(styles.body, map && styles.withMap)}>
        {map && features && (
          <div className={styles.map}>
            <D3Chart
              type="geo"
              features={features}
              projection={() => projection}
              title={m.map}
              label={`${m.map}. ${mapText}`}
              height={mapHeight}
              margin={{ top: 32, right: 32, bottom: 24, left: 32 }}
              legend={false}
              tooltip={false}
              showTitle={false}
              dataTable="disclosure"
              dataTableLabel={m.routeText}
              locale={locale}
              renderMark={(mark) => {
                // The route is a line, not an area; the points become buttons in the layer above.
                const route =
                  mark.id === "route" && isValidElement<SVGProps<SVGPathElement>>(mark.element)
                    ? cloneElement(mark.element, { fill: "none", className: styles.route })
                    : null;
                // Areas and streets go with the first mark, so they lie under everything else. They are
                // not features of the chart: the chart frames every feature, and the framing stays on
                // the route and the markers.
                const layer = mark.id === features.features[0].id ? basemap(map) : null;
                if (!layer) return route;
                return (
                  <g>
                    {layer}
                    {route}
                  </g>
                );
              }}
              renderOverlay={({ width, height }) => (
                <MarkerLayer label={m.map}>
                  {marker("destination", map.destination, width, height)}
                  {courier && marker("courier", courier, width, height)}
                </MarkerLayer>
              )}
            />
            <p className={styles.mapText}>{mapText}</p>
          </div>
        )}
        <ol className={styles.stages} aria-label={m.stages}>
          {stages.map((stage, index) => {
            const state = stateOf(index);
            const time = toDate(stage.time);
            const dotTone: StatusDotTone = state === "current" ? (status === "cancelled" ? "critical" : status === "delayed" ? "warn" : "info") : "neutral";
            return (
              <li key={stage.id} className={styles.stage} data-state={state} aria-current={index === currentIndex ? "step" : undefined}>
                <span className={styles.dot} aria-hidden="true">
                  {state === "done" ? check : <StatusDot tone={dotTone} />}
                </span>
                <span className={styles.stageText}>
                  <span className={styles.stageLabel}>{stageLabel(stage)}</span>
                  <span className={styles.srOnly}>, {stateText[state]}</span>
                </span>
                {time && (
                  <time className={styles.time} dateTime={time.toISOString()}>
                    {stageTime(time)}
                  </time>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
});
