"use client";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { InputHTMLAttributes, KeyboardEvent, PointerEvent } from "react";
import type { NumberInputCoreProps, NumberInputSize } from "../../contracts/curated";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import field from "../Input/Field.module.css";
import styles from "./NumberInput.module.css";

export type { NumberInputSize };

/** Props for the NumberInput component. */
export interface NumberInputProps
  extends NumberInputCoreProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "size" | "type" | "readOnly" | "disabled"> {
  /** @deprecated An `<input>` takes no children, and React throws error #137 when it gets some: they are dropped. Use `label`. Removed in 2.0.0. */
  children?: import("react").ReactNode;
  /** Class of the outer wrapper. */
  className?: string;
}

const HOLD_DELAY = 400;
const HOLD_EVERY = 70;

const decimalsOf = (n: number) => {
  const text = String(n);
  if (text.includes("e-")) return Number(text.split("e-")[1]);
  return text.includes(".") ? text.split(".")[1].length : 0;
};

function parse(text: string, locale: string): number | null {
  const decimal = new Intl.NumberFormat(locale).formatToParts(1.1).find((p) => p.type === "decimal")?.value ?? ".";
  const kept = Array.from(text).filter((c) => /[0-9-]/.test(c) || c === decimal || c === "." || c === ",");
  // O separador decimal do locale vale; o outro é agrupamento e sai.
  const group = decimal === "," ? "." : ",";
  const normal = kept.filter((c) => c !== group).join("").replace(decimal, ".");
  if (!/[0-9]/.test(normal)) return null;
  const value = Number(normal);
  return Number.isFinite(value) ? value : null;
}

/**
 * NumberInput: quantidade com − e +. Setas, PageUp/PageDown, Home/End; segurar o botão repete
 * até o limite. O texto segue o locale (1,5 em pt-BR) e o leitor de tela ouve o valor formatado.
 */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { children: _droppedChildren,
    label,
    hideLabel = false,
    value: valueProp,
    defaultValue = null,
    onChange,
    min,
    max,
    step = 1,
    formatOptions,
    hint,
    error,
    disabled = false,
    readOnly = false,
    size = "md",
    className,
    id,
    onFocus,
    onBlur,
    onKeyDown,
    "aria-describedby": describedBy,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("numberInput", enMessages.numberInput);
  const locale = useLocale();
  const generated = useId();
  const inputId = id ?? generated;
  const helpId = error || hint ? `${inputId}-help` : undefined;
  const [inner, setInner] = useState<number | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const [draft, setDraft] = useState<string | null>(null);
  const current = useRef(value);
  current.current = value;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const precision = Math.max(decimalsOf(step), decimalsOf(min ?? 0));
  const display = new Intl.NumberFormat(locale, formatOptions);
  const plain = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: Math.max(precision, formatOptions?.maximumFractionDigits ?? 0, 2) });
  const locked = disabled || readOnly;

  const clamp = (n: number) => {
    let next = Number(n.toFixed(Math.min(precision + 2, 20)));
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);
    return next;
  };
  const commit = (next: number | null) => {
    const clean = next === null ? null : clamp(next);
    if (clean === current.current) return false;
    current.current = clean;
    if (valueProp === undefined) setInner(clean);
    onChange?.(clean);
    return true;
  };
  const stepBy = (count: number) => {
    const base = current.current ?? (count > 0 ? (min ?? 0) - step : (max ?? 0) + step);
    const moved = Number((base + count * step).toFixed(precision));
    return commit(moved);
  };
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  const atMin = value !== null && min !== undefined && value <= min;
  const atMax = value !== null && max !== undefined && value >= max;

  const press = (direction: 1 | -1) => (event: PointerEvent<HTMLButtonElement>) => {
    if (locked || event.button !== 0) return;
    event.preventDefault();
    // O foco fica no campo: o leitor de tela continua lendo o valor e as setas seguem valendo.
    document.getElementById(inputId)?.focus({ preventScroll: true });
    setDraft(null);
    if (!stepBy(direction)) return;
    const repeat = (wait: number) => {
      timer.current = setTimeout(() => {
        if (stepBy(direction)) repeat(HOLD_EVERY);
        else stop();
      }, wait);
    };
    repeat(HOLD_DELAY);
  };

  const keys = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || locked) return;
    const moves: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
    if (event.key in moves) {
      event.preventDefault();
      if (draft !== null) {
        commit(parse(draft, locale));
        setDraft(null);
      }
      stepBy(moves[event.key]);
    } else if (event.key === "Home" && min !== undefined) {
      event.preventDefault();
      setDraft(null);
      commit(min);
    } else if (event.key === "End" && max !== undefined) {
      event.preventDefault();
      setDraft(null);
      commit(max);
    } else if (event.key === "Enter" && draft !== null) {
      commit(parse(draft, locale));
      setDraft(null);
    } else if (event.key === "Escape" && draft !== null) {
      setDraft(null);
    }
  };

  const shown = draft ?? (value === null ? "" : display.format(value));
  const minus = (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
  );
  const plus = (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
  );
  const button = (direction: 1 | -1) => (
    <button
      type="button"
      tabIndex={-1}
      className={styles.step}
      aria-label={direction > 0 ? m.increment(label) : m.decrement(label)}
      aria-controls={inputId}
      disabled={locked || (direction > 0 ? atMax : atMin)}
      onPointerDown={press(direction)}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onClick={(event) => {
        // Teclado ou leitor de tela acionando o botão: um passo, sem repetição.
        if (event.detail === 0) stepBy(direction);
      }}
    >
      {direction > 0 ? plus : minus}
    </button>
  );

  return (
    <div className={cn(styles.root, styles[size], className)}>
      <label htmlFor={inputId} className={cn(field.label, hideLabel && styles.srOnly)}>{label}</label>
      <div data-refy-field="" className={cn(field.surface, styles.shell, error && field.error, disabled && field.disabled)}>
        {!readOnly && button(-1)}
        <input
          ref={ref}
          id={inputId}
          type="text"
          inputMode={precision > 0 || (min !== undefined && min < 0) ? "decimal" : "numeric"}
          autoComplete="off"
          role="spinbutton"
          aria-valuenow={value ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={value === null ? undefined : display.format(value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={[describedBy, helpId].filter(Boolean).join(" ") || undefined}
          disabled={disabled}
          readOnly={readOnly}
          className={styles.input}
          value={shown}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => {
            if (!readOnly && value !== null) setDraft(plain.format(value));
            onFocus?.(event);
          }}
          onBlur={(event) => {
            stop();
            if (draft !== null) commit(parse(draft, locale));
            setDraft(null);
            onBlur?.(event);
          }}
          onKeyDown={keys}
          {...rest}
        />
        {!readOnly && button(1)}
      </div>
      {(error || hint) && <p id={helpId} className={cn(styles.help, error && styles.helpError)}>{error || hint}</p>}
    </div>
  );
});
