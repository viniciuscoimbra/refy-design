import type { StatCoreProps, StatGroupCoreProps } from "../../contracts/stat";
import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import styles from "./Stat.module.css";

import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export type StatSize = "sm" | "md" | "lg";
export type StatTrend = "up" | "down";
export type StatDeltaSentiment = "positive" | "negative" | "neutral";

/** Delta/variação exibida ao lado do valor. */
export interface StatDelta {
  /** Texto do delta. Ex.: "+12%" ou "-3 pts". */
  value: ReactNode;
  /** Direção da seta. */
  trend: StatTrend;
  /**
   * Cor semântica. Padrão derivado da direção: up → positive, down → negative.
   * Use "neutral" (ou inverta) quando subir NÃO é bom (ex.: custo).
   */
  sentiment?: StatDeltaSentiment;
}

/** Props for the Stat component. */
export interface StatProps extends HTMLAttributes<HTMLDivElement>, StatCoreProps {
  /** Mono uppercase label above the number. E.g. "Rate limit". */
  label: ReactNode;
  /** Main value (large tabular number). E.g. "3,700" or "60 req/min". */
  value: ReactNode;
  /** Smaller suffix next to the value. E.g. "credits", "/ 2,500". */
  unit?: ReactNode;
  /** Secondary line under the value. E.g. "per API key, 429 when exceeded". */
  description?: ReactNode;
  /** Change with up/down arrow and semantic color. */
  delta?: StatDelta;
  /** Mini chart slot (e.g. `<Sparkline />` from Charts) under the content. */
  chart?: ReactNode;
  /** Value scale (default: "md"). */
  size?: StatSize;
}

/** Props for the StatGroup grid wrapper. */
export interface StatGroupProps extends HTMLAttributes<HTMLDivElement>, StatGroupCoreProps {
  children: ReactNode;
}

const trendPath: Record<StatTrend, string> = {
  up: "M7 17 17 7M8 7h9v9",
  down: "M7 7l10 10M17 8v9H8",
};

/**
 * Indicador numérico: label mono uppercase + valor grande tabular + delta e
 * descrição opcionais. Funciona em superfície clara e invertida (as cores vêm
 * dos tokens do tema do ancestral — em painel escuro, use `data-theme="dark"`).
 */
export const Stat = forwardRef<HTMLDivElement, StatProps>(function Stat(
  { label, value, unit, description, delta, chart, size = "md", className, ...rest },
  ref
) {
  const m = useComponentMessages("stat", enMessages.stat);
  const sentiment = delta?.sentiment ?? (delta?.trend === "up" ? "positive" : "negative");
  return (
    <div ref={ref} className={cn(styles.stat, styles[size], className)} {...rest}>
      <span className={styles.label}>{label}</span>
      <span className={styles.valueRow}>
        <span className={styles.value}>
          {value}
          {unit != null && <span className={styles.unit}>{unit}</span>}
        </span>
        {delta && (
          <span className={cn(styles.delta, styles[`delta-${sentiment}`])}>
            <svg
              className={styles.deltaIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={trendPath[delta.trend]} />
            </svg>
            {delta.value}
            <span className={styles.srOnly}>
              {delta.trend === "up" ? m.up : m.down}
            </span>
          </span>
        )}
      </span>
      {description != null && <span className={styles.description}>{description}</span>}
      {chart != null && <span className={styles.chart}>{chart}</span>}
    </div>
  );
});

/**
 * Grid responsivo de `Stat` (tiles de limites da API, hero de uso,
 * resumo do plano). Colunas automáticas com mínimo confortável de leitura.
 */
export const StatGroup = forwardRef<HTMLDivElement, StatGroupProps>(function StatGroup(
  { children, className, minTileWidth, style, ...rest },
  ref
) {
  const tile = minTileWidth != null ? ({ "--stat-tile-min": `${minTileWidth}px` } as CSSProperties) : undefined;
  return (
    <div ref={ref} className={cn(styles.group, className)} style={tile ? { ...tile, ...style } : style} {...rest}>
      {children}
    </div>
  );
});
