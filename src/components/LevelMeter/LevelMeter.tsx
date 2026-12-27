import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import type { LevelMeterCoreProps } from "../../contracts/level-meter";
import styles from "./LevelMeter.module.css";

/** Props of the stepped level meter. */
export interface LevelMeterProps extends LevelMeterCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "role" | "children"> {}

/**
 * LevelMeter: régua em faixas discretas e rotuladas, com as faixas até o nível atual acesas. Para
 * escala curta e ordenada (Baixa, Média, Alta); consumo contra limite é UsageMeter e nota de 0 a
 * 100 é ScoreGauge. Semântica de `meter`: `aria-valuenow` é o índice e `aria-valuetext`, o rótulo.
 */
export function LevelMeter({ levels, value, label, showLabels = true, className, ...rest }: LevelMeterProps) {
  const max = Math.max(0, levels.length - 1);
  const current = Math.max(0, Math.min(max, Math.round(value)));
  return (
    <div
      {...rest}
      className={cn(styles.meter, className)}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={current}
      aria-valuetext={levels[current]}
    >
      {levels.map((level, index) => (
        <span key={`${index}-${level}`} className={styles.step} data-on={index <= current ? "" : undefined}>
          {showLabels && <small className={styles.label}>{level}</small>}
        </span>
      ))}
    </div>
  );
}
