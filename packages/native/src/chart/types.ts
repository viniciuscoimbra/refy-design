// Subconjunto nativo de src/components/Charts/d3/types.ts: só as famílias line e area.
// test/chart-types.ts prova que cada chave daqui tem o mesmo tipo na web.
import type { ReactNode } from "react";
import type { ScaleContinuousNumeric } from "d3-scale";
import type { CurveFactory } from "d3-shape";
import type { ChartBrushSelection, ChartMark, ChartScene, ChartStreamOptions } from "./d3/types";

export type { ChartStreamOptions, ChartStreamBatch, ChartBrushSelection, ChartMark, ChartScene, ChartOptions } from "./d3/types";

export type ChartX = number | string | Date;
export interface ChartPoint {
  x: ChartX;
  y: number;
  size?: number;
  low?: number;
  high?: number;
  open?: number;
  close?: number;
}
export interface ChartSeries {
  id: string;
  label: string;
  data: ChartPoint[];
  color?: string;
}
export interface ChartAxis {
  visible?: boolean;
  line?: boolean;
  ticks?: boolean;
  tickCount?: number;
  tickValues?: ChartX[];
  domain?: [number | Date, number | Date];
  scale?: "linear" | "log" | "symlog" | "sqrt" | "time";
  nice?: boolean;
  createScale?: () => ScaleContinuousNumeric<number, number>;
  title?: string;
  format?: (value: ChartX) => string;
}
export interface ChartDatum {
  id: string;
  label: string;
  values: Record<string, string | number>;
  seriesId?: string;
}
export interface ChartLegendItem {
  id: string;
  label: string;
  color: string;
}
export interface ChartLayout {
  width: number;
  height: number;
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export interface ChartViewport {
  k: number;
  x: number;
  y: number;
}
export type ChartCurve = "linear" | "natural" | "monotone" | "step" | "step-before" | "step-after" | "basis" | "cardinal" | "catmull-rom" | "bump" | CurveFactory;

/** Props do gráfico nativo de line e area, com os mesmos tipos da web. */
export interface D3ChartProps {
  type: "line" | "area";
  title: string;
  label: string;
  /** BCP 47 tag for axis dates and numbers, as on the web. Default: "en". */
  locale?: string;
  showTitle?: boolean;
  series: ChartSeries[];
  curve?: ChartCurve;
  stacked?: boolean | "percent";
  dots?: boolean;
  strokeWidth?: number;
  fillOpacity?: number;
  height?: number;
  margin?: Partial<Pick<ChartLayout, "top" | "right" | "bottom" | "left">>;
  colors?: string[];
  xAxis?: ChartAxis;
  yAxis?: ChartAxis;
  grid?: boolean | "x" | "y" | "both";
  legend?: boolean | { position?: "top" | "bottom" | "right"; interactive?: boolean; marker?: "square" | "circle" | "line"; render?: (item: ChartLegendItem) => ReactNode };
  tooltip?: boolean | { render?: (datum: ChartDatum) => ReactNode };
  onSelect?: (datum: ChartDatum) => void;
  onHover?: (datum: ChartDatum | null) => void;
  /** Pontos novos chegando por assinatura (WebSocket, SSE, timer), com o mesmo contrato da web. */
  stream?: ChartStreamOptions;
  /** "solid" (padrão) ou "gradient", que esmaece a cor da série até transparente. Só em area. */
  areaFill?: "solid" | "gradient";
  /** "disclosure" (padrão) mostra "Ver dados de…" abaixo do gráfico; "screen-reader" deixa os dados só no rótulo acessível. */
  dataTable?: "disclosure" | "screen-reader";
  /** Texto do botão de "disclosure". Padrão: "Ver dados de {title}". */
  dataTableLabel?: string;
  /** Como na web, só a barra usa; em line e area não muda nada. */
  orientation?: "vertical" | "horizontal";
  /** Como na web, só barra e heatmap usam; em line e area não muda nada. */
  colorScale?: (value: number) => string;
  /** Desenho próprio de cada ponto. O SVG da web (`<circle>`, `<path>`) serve: é traduzido para o react-native-svg. */
  renderMark?: (mark: ChartMark, context: ChartLayout) => ReactNode;
  /** Camada por cima do gráfico, com a área e as marcas; o mesmo SVG da web serve. */
  renderOverlay?: (context: ChartLayout & { scene: ChartScene }) => ReactNode;
  /** Botões de aproximar e afastar, e pinça com dois dedos. `maxScale` padrão 16; `wheel` não tem efeito no toque. */
  zoom?: boolean | { maxScale?: number; wheel?: boolean; onChange?: (viewport: ChartViewport) => void };
  /** Faixa do eixo X escolhida num intervalo de dois controles abaixo do gráfico. */
  brush?: boolean | { onChange?: (selection: ChartBrushSelection | null) => void };
}
