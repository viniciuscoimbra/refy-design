"use client";
import { forwardRef, useId, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, KeyboardEvent } from "react";
import type { VariantOption, VariantPickerCoreProps, VariantPickerSize, VariantPickerType } from "../../contracts/variant-picker";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import styles from "./VariantPicker.module.css";

export type { VariantOption, VariantPickerSize, VariantPickerType };

/** Props for the VariantPicker component. */
export interface VariantPickerProps extends VariantPickerCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange" | "defaultValue"> {}

/**
 * VariantPicker: cor ou tamanho de um produto, no padrão radiogroup (uma parada de Tab, setas).
 * Opção esgotada fica riscada, focável e lida como "esgotado", sem poder ser escolhida, a não
 * ser com `allowUnavailable` (para "avise-me"). O valor escolhido aparece no título: "Cor: Azul-marinho".
 */
export const VariantPicker = forwardRef<HTMLDivElement, VariantPickerProps>(function VariantPicker(
  { label, options, type = "text", value: valueProp, defaultValue = null, onChange, allowUnavailable = false, disabled = false, size = "md", className, ...rest },
  ref,
) {
  const m = useComponentMessages("variantPicker", enMessages.variantPicker);
  const titleId = useId();
  const [inner, setInner] = useState<string | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const chosen = options.find((option) => option.value === value) ?? null;
  const list = useRef<HTMLDivElement>(null);
  const chosenIndex = chosen ? options.indexOf(chosen) : -1;
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  // A parada de Tab é a opção escolhida; sem escolha, a primeira (mesmo esgotada: ela é focável).
  const tabIndexAt = focusIndex ?? (chosenIndex >= 0 ? chosenIndex : 0);

  const selectable = (option: VariantOption) => !disabled && (!option.unavailable || allowUnavailable);
  const choose = (option: VariantOption) => {
    if (!selectable(option) || option.value === value) return;
    if (valueProp === undefined) setInner(option.value);
    onChange?.(option.value);
  };

  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || !options.length) return;
    const last = options.length - 1;
    const current = tabIndexAt;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next: number;
    if (event.key === "ArrowDown" || event.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = current >= last ? 0 : current + 1;
    else if (event.key === "ArrowUp" || event.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = current <= 0 ? last : current - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    setFocusIndex(next);
    list.current?.querySelectorAll<HTMLButtonElement>("[role='radio']")[next]?.focus();
    // Como num radiogroup: a seta escolhe. A esgotada só recebe o foco.
    choose(options[next]);
  };

  return (
    <div ref={ref} className={cn(styles.root, styles[size], disabled && styles.disabled, className)} {...rest}>
      <div className={styles.title}>
        <span id={titleId} className={styles.label}>{label}</span>
        {chosen && (
          <>
            <span className={styles.colon} aria-hidden="true">:</span>
            <span className={styles.value}>{chosen.label}</span>
          </>
        )}
      </div>
      <div
        ref={list}
        role="radiogroup"
        aria-labelledby={titleId}
        aria-disabled={disabled || undefined}
        className={cn(styles.options, type === "swatch" ? styles.swatches : styles.texts)}
        onKeyDown={keys}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusIndex(null);
        }}
      >
        {options.map((option, index) => {
          const checked = option.value === value;
          const locked = Boolean(option.unavailable) && !allowUnavailable;
          const name = m.option(option.label, Boolean(option.unavailable), option.hint);
          const swatch: CSSProperties | undefined =
            type === "swatch" ? ({ "--variant-swatch": option.color, "--variant-image": option.image ? `url("${option.image}")` : undefined } as CSSProperties) : undefined;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={name === option.label && type === "text" ? undefined : name}
              aria-disabled={locked || undefined}
              disabled={disabled}
              tabIndex={index === tabIndexAt ? 0 : -1}
              title={type === "swatch" ? name : option.hint}
              className={cn(type === "swatch" ? styles.swatch : styles.text, checked && styles.checked, option.unavailable && styles.unavailable)}
              onFocus={() => setFocusIndex(index)}
              onClick={() => choose(option)}
            >
              {type === "swatch" ? <span className={styles.chip} style={swatch} aria-hidden="true" /> : option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
});
