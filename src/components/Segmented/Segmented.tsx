"use client";
import type { SegmentedCoreProps } from "../../contracts/segmented";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Tooltip } from "../Tooltip";
import styles from "./Segmented.module.css";
import { GlassLens, useGlassHost } from "../../material/Glass";
import { useMaterial } from "../../lib/themeScope";
import { inlineKey } from "../../lib/direction";

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

/** Props for the single-select segmented control. */
export interface SegmentedProps extends SegmentedCoreProps {
  options: SegmentedOption[];
  /** Selected value (controlled). */
  value?: string;
  /** Initial selection (uncontrolled). Default: first option. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Accessible group label. */
  label?: string;
  disabled?: boolean;
  sliding?: boolean;
  /** Icons only; text labels become accessible names and tooltips. */
  iconOnly?: boolean;
  className?: string;
}

/**
 * Segmented — seleção única em pílula (switch de visões).
 *
 * Trilho com fundo rebaixado; o segmento ativo ganha superfície elevada.
 * Semântica de `radiogroup`: ←/→ movem a seleção, cada segmento é um
 * `role="radio"`. Controlado (`value`/`onChange`) ou não-controlado.
 *
 *   <Segmented options={[{ value: "lista", label: "Lista" }, { value: "kanban", label: "Kanban" }]} />
 */
export function Segmented({
  options,
  value,
  defaultValue,
  onChange,
  label,
  disabled,
  className,
  sliding = false,
  iconOnly = false,
  block = false,
}: SegmentedProps) {
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value);
  const current = value !== undefined ? value : internal;

  const rootRef = useRef<HTMLDivElement>(null);
  // No material vidro a seleção viaja como lente, e o indicador deslizante dá lugar a ela.
  const glass = useMaterial() === "glass";
  const glassHost = useGlassHost();
  const [indicator, setIndicator] = useState({ x: 0, width: 0 });
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!sliding || !root) return;
    const measure = () => {
      const active = root.querySelector<HTMLElement>('[aria-checked="true"]');
      if (active)
        setIndicator((previous) => {
          const next = {
            x:
              active.getBoundingClientRect().left -
              root.getBoundingClientRect().left -
              root.clientLeft +
              root.scrollLeft,
            width: active.offsetWidth,
          };
          return previous.x === next.x && previous.width === next.width
            ? previous
            : next;
        });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    root
      .querySelectorAll("button")
      .forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [sliding, current, options]);

  // Quando o grupo rola de lado (tela estreita, zoom alto), o foco sozinho não
  // basta: a troca de opção muda a largura dos botões depois (o tema da home
  // troca a fonte), e a opção focada sai da vista com o anel. Reposiciona
  // sempre que a seleção ou a largura mudam, só com o foco dentro do grupo.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const reveal = () => {
      if (root.scrollWidth <= root.clientWidth) return;
      if (!root.contains(document.activeElement)) return;
      const active = root.querySelector<HTMLElement>('[aria-checked="true"]');
      if (!active) return;
      const left = active.offsetLeft - root.clientLeft;
      const right = left + active.offsetWidth;
      if (left < root.scrollLeft) root.scrollLeft = left;
      else if (right > root.scrollLeft + root.clientWidth)
        root.scrollLeft = right - root.clientWidth;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(root);
    root.querySelectorAll("button").forEach((b) => observer.observe(b));
    return () => observer.disconnect();
  }, [current, options]);

  function select(next: string) {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const key = inlineKey(e);
    if (key !== "ArrowLeft" && key !== "ArrowRight") return;
    e.preventDefault();
    const enabled = options.filter((o) => !o.disabled);
    const at = enabled.findIndex((o) => o.value === current);
    const next =
      enabled[
        (at + (key === "ArrowRight" ? 1 : enabled.length - 1)) %
          enabled.length
      ];
    if (next) {
      select(next.value);
      const button = e.currentTarget.querySelector<HTMLElement>(
        `[data-value="${next.value}"]`,
      );
      button?.focus();
    }
  }

  return (
    <div
      ref={rootRef}
      {...glassHost}
      role="radiogroup"
      aria-label={label}
      className={cn(
        styles.segmented,
        sliding && styles.sliding,
        disabled && styles.disabled,
        iconOnly && styles.iconOnly,
        block && styles.block,
        className,
      )}
      onKeyDown={onKeyDown}
    >
      {glass && <GlassLens value={current ?? null} disabled={disabled} />}
      {sliding && !glass && (
        <span
          className={styles.indicator}
          style={{
            width: indicator.width,
            transform: `translateX(${indicator.x}px)`,
          }}
          aria-hidden="true"
        />
      )}
      {options.map((option) => {
        const isActive = option.value === current;
        const compact =
          iconOnly && Boolean(option.icon) && typeof option.label === "string";
        const button = (
          <button
            key={option.value}
            type="button"
            role="radio"
            data-value={option.value}
            data-icon-only={compact || undefined}
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            disabled={disabled || option.disabled}
            className={cn(styles.segment, isActive && styles.active)}
            onClick={() => select(option.value)}
          >
            {glass && isActive && <span aria-hidden="true" data-glass-highlight="" className={styles.glassHighlight} />}
            {option.icon && <span className={styles.icon}>{option.icon}</span>}
            {compact ? (
              <span className={styles.srOnly}>{option.label}</span>
            ) : glass ? (
              <span className={styles.glassLabel}>{option.label}</span>
            ) : (
              option.label
            )}
          </button>
        );
        return compact ? (
          <Tooltip
            key={option.value}
            label={
              typeof option.label === "string" ? option.label : option.value
            }
            portalled
          >
            {button}
          </Tooltip>
        ) : (
          button
        );
      })}
    </div>
  );
}
