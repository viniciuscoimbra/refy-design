import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { useRefy } from "../theme";
import { Button } from "../components/Button";
import { Range } from "../components/Range";
import type { ChartLayout, ChartOptions, ChartViewport, ChartX } from "./d3/types";
import { formatX } from "./d3/shared";

// Textos em português, como o resto do gráfico nativo ("Ver dados de…").
const m = {
  zoomIn: "Aproximar",
  zoomOut: "Afastar",
  previous: "Anterior",
  next: "Próxima",
  resetView: "Voltar ao todo",
  visibleRange: "Faixa visível",
  clearRange: "Limpar faixa",
  navigate: (title: string) => `Navegar em ${title}`,
  rangeOf: (title: string) => `Faixa de ${title}`,
};

export const identity: ChartViewport = { k: 1, x: 0, y: 0 };

/**
 * Ponto dentro da faixa em pixels. A faixa vem de porcentagem inteira do Range e passa por
 * divisão, então o ponto que está na borda pode cair um resíduo de ponto flutuante para fora.
 */
export const inRange = (x: number | undefined, from: number, to: number) => x !== undefined && Number.isFinite(x) && x >= from - 1e-6 && x <= to + 1e-6;

/**
 * Identidade da marca que sobrevive ao stream: o id da cena usa a posição na série, e a janela que
 * anda troca a posição de cada ponto. Com stream e eixo contínuo, a série mais o X original (pela
 * inversa da escala) não muda; sem stream, ou em eixo de categorias, vale o id da cena.
 */
export const markKey = (mark: { id: string; x?: number; datum: { seriesId?: string } }, streaming: boolean, xInvert?: (pixel: number) => ChartX) => {
  if (!streaming || !mark.datum.seriesId || !xInvert || mark.x === undefined || !Number.isFinite(mark.x)) return mark.id;
  const value = Number(xInvert(mark.x));
  return Number.isFinite(value) ? `${mark.datum.seriesId}\u0000${value.toPrecision(12)}` : mark.id;
};

/**
 * Zoom e janela do eixo X com a mesma conta do useChartNavigation da web (d3-zoom), sem DOM:
 * escala entre 1 e maxScale, e a área do gráfico nunca sai da janela visível.
 */
export function constrainViewport(v: ChartViewport, layout: ChartLayout, kind: "x" | "spatial", extent: number): ChartViewport {
  const { left: l, right: r, top: t, bottom: b, width: w, height: h } = layout;
  const k = Math.max(1, Math.min(extent, v.k));
  const x = Math.min(l - k * l, Math.max(w - r - k * (w - r), v.x));
  const y = kind === "x" ? 0 : Math.min(t - k * t, Math.max(h - b - k * (h - b), v.y));
  return { k, x: x || 0, y: y || 0 };
}

/** Fração visível do eixo X, de 0 a 1, como na web. */
export function visibleRange(v: ChartViewport, layout: ChartLayout): [number, number] {
  const W = layout.width - layout.left - layout.right;
  return [Math.max(0, ((layout.left - v.x) / v.k - layout.left) / W), Math.min(1, ((layout.width - layout.right - v.x) / v.k - layout.left) / W)];
}

/** Viewport que mostra a fração [início, fim] do eixo X. */
export function windowViewport(range: [number, number], layout: ChartLayout, extent: number): ChartViewport {
  const W = layout.width - layout.left - layout.right;
  const start = Math.max(0, Math.min(1, range[0])),
    end = Math.max(start + 1 / extent, Math.min(1, range[1]));
  const k = Math.min(extent, 1 / (end - start));
  const safeStart = Math.min(start, 1 - 1 / k);
  return { k, x: layout.left - k * (layout.left + safeStart * W), y: 0 };
}

export function useNativeNavigation(layout: ChartLayout, kind: "x" | "spatial" | false, options: Pick<ChartOptions, "zoom" | "brush">, onRange: (range: [number, number] | null) => void) {
  const [viewport, setViewport] = useState(identity);
  const current = useRef(viewport);
  current.current = viewport;
  const callbacks = useRef({ options, onRange });
  callbacks.current = { options, onRange };
  const max = typeof options.zoom === "object" ? (options.zoom.maxScale ?? 16) : 16;
  const extent = Math.max(1, Math.min(100, Number.isFinite(max) ? max : 16));
  const enabled = Boolean(layout.width && kind && (options.zoom || (kind === "x" && options.brush)));
  const pinch = useRef<{ distance: number; x: number; y: number; from: ChartViewport } | null>(null);
  const publish = (v: ChartViewport) => {
    if (!kind) return;
    const next = constrainViewport(v, layout, kind, extent);
    const was = current.current;
    if (next.k === was.k && next.x === was.x && next.y === was.y) return;
    current.current = next;
    setViewport(next);
    const setting = callbacks.current.options.zoom;
    if (typeof setting === "object") setting.onChange?.(next);
    if (kind === "x") callbacks.current.onRange(next.k === 1 ? null : visibleRange(next, layout));
  };
  // Como na web, a mudança de tamanho ou de margem guarda a fração visível do eixo X, e um maxScale
  // menor traz o zoom para dentro do novo limite.
  const previous = useRef(layout);
  useEffect(() => {
    const old = previous.current;
    previous.current = layout;
    if (!enabled) {
      current.current = identity;
      setViewport(identity);
      return;
    }
    if (current.current.k === 1) return;
    const moved = old.width !== layout.width || old.left !== layout.left || old.right !== layout.right || old.top !== layout.top || old.bottom !== layout.bottom || old.height !== layout.height;
    if (kind === "x" && old.width && moved) publish(windowViewport(visibleRange(current.current, old), layout, extent));
    else publish(current.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, kind, layout.width, layout.height, layout.left, layout.right, layout.top, layout.bottom, extent]);
  const center = () => ({ x: (layout.left + layout.width - layout.right) / 2, y: (layout.top + layout.height - layout.bottom) / 2 });
  const scaleAround = (from: ChartViewport, k: number, px: number, py: number, to = { x: px, y: py }): ChartViewport => ({ k, x: to.x - ((px - from.x) / from.k) * k, y: to.y - ((py - from.y) / from.k) * k });
  const v = enabled ? viewport : identity;
  return {
    viewport: v,
    range: kind === "x" ? visibleRange(v, layout) : ([0, 1] as [number, number]),
    enabled,
    kind,
    limit: extent,
    reset: () => publish(identity),
    setWindow: (range: [number, number]) => publish(windowViewport(range, layout, extent)),
    zoomBy: (factor: number) => {
      const c = center();
      const from = current.current;
      publish(scaleAround(from, Math.max(1, Math.min(extent, from.k * factor)), c.x, c.y));
    },
    panBy: (fraction: number) => publish({ ...current.current, x: current.current.x - fraction * (layout.width - layout.left - layout.right) }),
    /** Dois dedos: o ponto entre eles fica sob os dedos enquanto a escala segue a distância. */
    pinchMove: (touches: { locationX: number; locationY: number }[]) => {
      if (!options.zoom || touches.length < 2) return false;
      const [a, b] = touches;
      const distance = Math.hypot(a.locationX - b.locationX, a.locationY - b.locationY);
      const x = (a.locationX + b.locationX) / 2,
        y = (a.locationY + b.locationY) / 2;
      if (!pinch.current) pinch.current = { distance: distance || 1, x, y, from: current.current };
      const start = pinch.current;
      publish(scaleAround(start.from, Math.max(1, Math.min(extent, (start.from.k * distance) / start.distance)), start.x, start.y, { x, y }));
      return true;
    },
    pinchEnd: () => { pinch.current = null; },
  };
}

type Navigation = ReturnType<typeof useNativeNavigation>;

/** Os mesmos controles da web: aproximar, afastar, andar a janela e voltar ao todo. */
export function ChartNavigationBar({ navigation, title }: { navigation: Navigation; title: string }) {
  const t = useRefy();
  return (
    <View accessibilityRole="toolbar" accessibilityLabel={m.navigate(title)} style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: t.size("--space-2", 8) }}>
      <Button variant="secondary" size="sm" accessibilityLabel={m.zoomIn} disabled={navigation.viewport.k >= navigation.limit} onPress={() => navigation.zoomBy(1.5)}>{m.zoomIn}</Button>
      <Button variant="secondary" size="sm" accessibilityLabel={m.zoomOut} disabled={navigation.viewport.k <= 1} onPress={() => navigation.zoomBy(1 / 1.5)}>{m.zoomOut}</Button>
      {navigation.kind === "x" && (
        <>
          <Button variant="ghost" size="sm" disabled={navigation.viewport.k <= 1} onPress={() => navigation.panBy(-0.2)}>{m.previous}</Button>
          <Button variant="ghost" size="sm" disabled={navigation.viewport.k <= 1} onPress={() => navigation.panBy(0.2)}>{m.next}</Button>
        </>
      )}
      <Button variant="ghost" size="sm" onPress={navigation.reset}>{m.resetView}</Button>
      <Text style={{ color: t.pick<string>("--ink-3"), fontSize: t.size("--text-sm", 13), fontVariant: ["tabular-nums"] }}>{`${navigation.viewport.k.toFixed(1)}×`}</Text>
    </View>
  );
}

/** Seleção da faixa do eixo X: no celular, o intervalo de dois controles que a web também mostra abaixo do gráfico. */
export function ChartBrush({ navigation, title, layout, xInvert }: { navigation: Navigation; title: string; layout: ChartLayout; xInvert: (pixel: number) => ChartX }) {
  const t = useRefy();
  const W = layout.width - layout.left - layout.right;
  return (
    <View accessibilityLabel={m.rangeOf(title)} style={{ gap: t.size("--space-2", 8) }}>
      <Range label={m.visibleRange} min={0} max={100} step={1} value={[navigation.range[0] * 100, navigation.range[1] * 100]} formatValue={(v) => String(formatX(xInvert(layout.left + (v / 100) * W)))} onChange={([a, b]) => navigation.setWindow([a / 100, b / 100])} />
      <View style={{ flexDirection: "row" }}>
        <Button variant="ghost" size="sm" onPress={navigation.reset}>{m.clearRange}</Button>
      </View>
    </View>
  );
}
