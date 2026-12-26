"use client";
import { forwardRef, useId, useMemo } from "react";
import type { HTMLAttributes } from "react";
import type { ReferenceRangeCoreProps, ReferenceRangeStatus } from "../../contracts/reference-range";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Badge, type BadgeTone } from "../Badge/Badge";
import { referenceScale, referenceStatus } from "./referenceLimits";
import styles from "./ReferenceRange.module.css";

export type { ReferenceRangeStatus } from "../../contracts/reference-range";

/** Props for the ReferenceRange component. */
export interface ReferenceRangeProps extends ReferenceRangeCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "role"> {}

const tone: Record<ReferenceRangeStatus, BadgeTone> = {
  criticalLow: "danger",
  low: "warn",
  normal: "success",
  high: "warn",
  criticalHigh: "danger",
};

/**
 * ReferenceRange: resultado de exame com a faixa de referência. A barra marca a faixa normal (e as zonas
 * críticas, quando há), o ponto mostra o valor e o selo diz o status com palavra. Valor além das pontas
 * fica preso na ponta, com uma seta. O leitor de tela ouve um medidor só: nome, valor, unidade, status
 * e faixa, sem repetir o texto visível.
 */
export const ReferenceRange = forwardRef<HTMLDivElement, ReferenceRangeProps>(function ReferenceRange(
  { label, value, unit, low, high, criticalLow, criticalHigh, min, max, status: forced, formatOptions, locale: localeProp, className, ...rest },
  ref,
) {
  const m = useComponentMessages("referenceRange", enMessages.referenceRange);
  const contextLocale = useLocale();
  const locale = localeProp ?? contextLocale;
  const format = useMemo(() => {
    try {
      return new Intl.NumberFormat(locale, formatOptions);
    } catch {
      return new Intl.NumberFormat(undefined, formatOptions);
    }
  }, [locale, formatOptions]);
  const labelId = useId();
  const scale = referenceScale({ value, low, high, criticalLow, criticalHigh, min, max });
  const status = forced ?? referenceStatus(value, { low, high, criticalLow, criticalHigh });
  const valueText = format.format(value);
  const withUnit = unit ? `${valueText} ${unit}` : valueText;
  const rangeText = m.range(format.format(Math.min(low, high)), format.format(Math.max(low, high)), unit);
  const statusText = m.status[status];
  const outsideText = scale.outside === "below" ? m.below : scale.outside === "above" ? m.above : null;
  const summary = m.summary(outsideText ? `${withUnit}, ${outsideText}` : withUnit, statusText, rangeText);
  const now = Math.min(scale.max, Math.max(scale.min, value));

  return (
    <div
      ref={ref}
      role="meter"
      aria-labelledby={labelId}
      aria-valuemin={scale.min}
      aria-valuemax={scale.max}
      aria-valuenow={Number.isFinite(now) ? now : scale.min}
      aria-valuetext={summary}
      data-status={status}
      data-outside={scale.outside ?? undefined}
      className={cn(styles.root, styles[`tone-${status}`], className)}
      {...rest}
    >
      <div className={styles.header}>
        <span id={labelId} className={styles.label}>{label}</span>
        <span className={styles.result} aria-hidden="true">
          <span className={styles.value}>{valueText}</span>
          {unit && <bdi className={styles.unit}>{unit}</bdi>}
          <Badge tone={tone[status]} className={styles.badge}>{statusText}</Badge>
        </span>
      </div>
      <div className={styles.track} aria-hidden="true">
        {scale.criticalLow != null && scale.criticalLow > 0 && (
          <span className={cn(styles.zone, styles.zoneCritical)} style={{ insetInlineStart: 0, inlineSize: `${scale.criticalLow}%` }} />
        )}
        {scale.criticalHigh != null && scale.criticalHigh < 100 && (
          <span className={cn(styles.zone, styles.zoneCritical)} style={{ insetInlineStart: `${scale.criticalHigh}%`, inlineSize: `${100 - scale.criticalHigh}%` }} />
        )}
        <span className={cn(styles.zone, styles.zoneNormal)} style={{ insetInlineStart: `${scale.normal[0]}%`, inlineSize: `${scale.normal[1] - scale.normal[0]}%` }} />
        {scale.outside ? (
          <svg className={styles.arrow} data-side={scale.outside} style={{ insetInlineStart: `${scale.position}%` }} viewBox="0 0 12 12" focusable="false">
            <path d="M2 0 11 6 2 12z" />
          </svg>
        ) : (
          <span className={styles.marker} style={{ insetInlineStart: `${scale.position}%` }} />
        )}
      </div>
      <span className={styles.range} aria-hidden="true">{rangeText}</span>
    </div>
  );
});
