"use client";
import { forwardRef, useId, useMemo, useState } from "react";
import type { HTMLAttributes } from "react";
import type { InstallmentOption, InstallmentPickerCoreProps, InstallmentPickerVariant } from "../../contracts/installment-picker";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale, LocaleOverride } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Select } from "../Select/Select";
import { computeInstallments } from "./installments";
import styles from "./InstallmentPicker.module.css";

export type { InstallmentOption, InstallmentPickerVariant };

/** Props for the InstallmentPicker component. */
export interface InstallmentPickerProps extends InstallmentPickerCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {}

/** Texts of one option, in the page locale: "12x de R$ 41,58", "sem juros", "Total R$ 499,00". */
function useOptionText(currency: string) {
  const m = useComponentMessages("installmentPicker", enMessages.installmentPicker);
  const locale = useLocale();
  return useMemo(() => {
    const money = new Intl.NumberFormat(locale, { style: "currency", currency });
    const percent = new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (option: InstallmentOption) => {
      const rate = option.rate ?? 0;
      const total = option.total ?? Math.round(option.amount * option.count * 100) / 100;
      const free = !(rate > 0);
      return {
        free,
        installment: m.installment(option.count, money.format(option.amount)),
        badge: free ? m.interestFree : m.withInterest,
        rate: free ? undefined : m.rate(percent.format(rate)),
        total: m.total(money.format(total)),
        first: option.firstAmount != null && option.firstAmount !== option.amount ? m.first(money.format(option.firstAmount)) : undefined,
      };
    };
  }, [m, locale, currency]);
}

/**
 * InstallmentPicker: escolha de parcelamento de um valor. Cada opção mostra "12x de R$ 41,58", se
 * tem juros (com a taxa ao mês) ou é sem juros, e o total; valores pelo Intl no idioma da página.
 * Recebe as opções prontas (`options`) ou calcula pela tabela Price com `computeInstallments`.
 * Grupo de rádios nativos (uma parada de Tab, setas entre as opções); `variant="compact"` vira Select.
 */
export const InstallmentPicker = forwardRef<HTMLDivElement, InstallmentPickerProps>(function InstallmentPicker(props, ref) {
  return (
    <LocaleOverride locale={props.locale}>
      <InstallmentPickerScoped {...props} ref={ref} />
    </LocaleOverride>
  );
});

/** O corpo do InstallmentPicker, já dentro do idioma da prop `locale`. */
const InstallmentPickerScoped = forwardRef<HTMLDivElement, InstallmentPickerProps>(function InstallmentPickerScoped(
  { locale: _locale,
    label,
    options: optionsProp,
    amount,
    monthlyRate = 0,
    maxInstallments = 12,
    interestFreeUpTo = 1,
    minInstallmentAmount = 0,
    currency = "BRL",
    value: valueProp,
    defaultValue = null,
    onChange,
    variant = "list",
    disabled = false,
    className,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("installmentPicker", enMessages.installmentPicker);
  const describe = useOptionText(currency);
  const id = useId();
  const [inner, setInner] = useState<number | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const options = useMemo<InstallmentOption[]>(
    () => optionsProp ?? (amount != null ? computeInstallments({ amount, monthlyRate, maxInstallments, interestFreeUpTo, minInstallmentAmount }) : []),
    [optionsProp, amount, monthlyRate, maxInstallments, interestFreeUpTo, minInstallmentAmount],
  );
  const name = label ?? m.label;
  const choose = (count: number) => {
    if (valueProp === undefined) setInner(count);
    onChange?.(count);
  };

  if (!options.length) {
    return (
      <div ref={ref} className={cn(styles.root, className)} {...rest}>
        <span className={styles.legend}>{name}</span>
        <p className={styles.empty}>{m.empty}</p>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div ref={ref} className={cn(styles.root, className)} {...rest}>
        <Select
          label={name}
          disabled={disabled}
          value={value != null ? String(value) : ""}
          onChange={(event) => event.target.value && choose(Number(event.target.value))}
        >
          {value == null && <option value="" disabled>{name}</option>}
          {options.map((option) => {
            const text = describe(option);
            return (
              <option key={option.count} value={option.count} disabled={option.disabled}>
                {[text.installment, text.rate ? `${text.badge} (${text.rate})` : text.badge, text.total].join(" · ")}
              </option>
            );
          })}
        </Select>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-labelledby={`${id}-label`}
      aria-disabled={disabled || undefined}
      className={cn(styles.root, className)}
      {...rest}
    >
      <span id={`${id}-label`} className={styles.legend}>{name}</span>
      <div className={styles.list}>
        {options.map((option) => {
          const text = describe(option);
          const checked = value === option.count;
          const off = disabled || option.disabled;
          // O nome falado junta tudo o que a opção mostra, com vírgulas: "12x de R$ 41,58, sem juros, Total R$ 499,00".
          const spoken = [text.installment, text.badge, text.rate, text.total, text.first].filter(Boolean).join(", ");
          return (
            <label key={option.count} className={cn(styles.option, checked && styles.checked, text.free && styles.free, off && styles.disabled)}>
              <input
                type="radio"
                className={styles.input}
                name={`${id}-installments`}
                value={option.count}
                checked={checked}
                disabled={off}
                aria-label={spoken}
                onChange={() => choose(option.count)}
              />
              <span className={styles.dot} aria-hidden="true" />
              <span className={styles.body} aria-hidden="true">
                <span className={styles.line}>
                  <span className={styles.installment}>{text.installment}</span>
                  <span className={cn(styles.badge, text.free ? styles.badgeFree : styles.badgeInterest)}>{text.badge}</span>
                </span>
                <span className={styles.meta}>
                  {text.rate && <span>{text.rate}</span>}
                  {text.first && <span>{text.first}</span>}
                </span>
              </span>
              <span className={styles.total} aria-hidden="true">{text.total}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
});
