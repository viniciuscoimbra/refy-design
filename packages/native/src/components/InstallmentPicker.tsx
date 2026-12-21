import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { InstallmentOption, InstallmentPickerCoreProps, InstallmentPickerVariant } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { useControllable } from "../hooks";
import { baseText, hitSlopFor } from "../primitives";
import { computeInstallments } from "../pure/installments";
import { Select } from "./Select";

export type { InstallmentOption, InstallmentPickerVariant };
export { computeInstallments, quoteInstallment } from "../pure/installments";
export type { InstallmentQuote, InstallmentPlanInput } from "../pure/installments";

export interface InstallmentPickerProps extends InstallmentPickerCoreProps, Omit<ViewProps, "children"> {
  /** Só no nativo: idioma dos valores (Intl.NumberFormat). Os textos são fixos em português. Padrão "pt-BR". */
  locale?: string;
}

/** Textos de uma opção em português: "12x de R$ 41,58", "sem juros", "Total R$ 499,00". O mesmo texto da web em pt-BR. */
export function installmentText(option: InstallmentOption, currency = "BRL", locale = "pt-BR") {
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const percent = new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rate = option.rate ?? 0;
  const free = !(rate > 0);
  const total = option.total ?? Math.round(option.amount * option.count * 100) / 100;
  const parts = {
    free,
    installment: `${option.count}x de ${money.format(option.amount)}`,
    badge: free ? "sem juros" : "com juros",
    rate: free ? undefined : `${percent.format(rate)} ao mês`,
    total: `Total ${money.format(total)}`,
    first: option.firstAmount != null && option.firstAmount !== option.amount ? `1ª parcela ${money.format(option.firstAmount)}` : undefined,
  };
  return { ...parts, spoken: [parts.installment, parts.badge, parts.rate, parts.total, parts.first].filter(Boolean).join(", ") };
}

/**
 * Escolha de parcelamento: cada opção é um rádio com "12x de R$ 41,58", o selo "sem juros" ou a taxa
 * ao mês, e o total. Recebe as opções prontas ou calcula pela tabela Price (cópia idêntica do cálculo
 * da web em `pure/installments.ts`). `variant="compact"` usa o Select do refy (folha modal).
 */
export function InstallmentPicker({
  label = "Parcelamento",
  options: optionsProp,
  amount,
  monthlyRate = 0,
  maxInstallments = 12,
  interestFreeUpTo = 1,
  minInstallmentAmount = 0,
  currency = "BRL",
  value,
  defaultValue = null,
  onChange,
  variant = "list",
  disabled = false,
  locale = "pt-BR",
  style,
  ...rest
}: InstallmentPickerProps) {
  const t = useRefy();
  const [current, setCurrent] = useControllable<number | null>(value, defaultValue, (next) => next != null && onChange?.(next));
  const options = useMemo<InstallmentOption[]>(
    () => optionsProp ?? (amount != null ? computeInstallments({ amount, monthlyRate, maxInstallments, interestFreeUpTo, minInstallmentAmount }) : []),
    [optionsProp, amount, monthlyRate, maxInstallments, interestFreeUpTo, minInstallmentAmount],
  );
  const texts = useMemo(() => options.map((option) => installmentText(option, currency, locale)), [options, currency, locale]);
  const primary = t.pick<string>("--primary");
  const title = baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-1", weight: "--weight-semi" });

  if (!options.length) {
    return (
      <View {...rest} style={[{ gap: 8 }, style]}>
        <Text style={title}>{label}</Text>
        <Text style={baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-3" })}>Nenhuma opção de parcelamento para este valor.</Text>
      </View>
    );
  }

  if (variant === "compact") {
    return (
      <Select
        {...rest}
        style={style}
        label={label}
        disabled={disabled}
        placeholder={label}
        value={current != null ? String(current) : undefined}
        onValueChange={(next) => setCurrent(Number(next))}
        options={options.map((option, i) => ({
          value: String(option.count),
          label: [texts[i].installment, texts[i].rate ? `${texts[i].badge} (${texts[i].rate})` : texts[i].badge, texts[i].total].join(" · "),
          disabled: option.disabled,
        }))}
      />
    );
  }

  return (
    <View {...rest} accessibilityRole="radiogroup" accessibilityLabel={label} style={[{ gap: 8, opacity: disabled ? 0.6 : 1 }, style]}>
      <Text style={title}>{label}</Text>
      {options.map((option, i) => {
        const text = texts[i];
        const checked = current === option.count;
        const off = disabled || Boolean(option.disabled);
        return (
          <Pressable
            key={option.count}
            accessibilityRole="radio"
            accessibilityLabel={text.spoken}
            accessibilityState={{ checked, disabled: off }}
            disabled={off}
            hitSlop={hitSlopFor(48)}
            onPress={() => setCurrent(option.count)}
            style={({ pressed }) => ({
              minHeight: t.pick<number>("--installment-picker-option-height", 48), flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8, paddingHorizontal: 12,
              borderWidth: t.pick<number>("--control-border-width", 1), borderRadius: t.pick<number>("--installment-picker-radius", "--radius-md", 8),
              borderColor: checked ? primary : pressed ? t.pick<string>("--ink-3") : t.pick<string>("--line"),
              backgroundColor: checked ? t.pick<string>("--installment-picker-selected-background", "--primary-soft", "--surface-2") : t.pick<string>("--surface"),
              opacity: option.disabled ? 0.6 : 1,
            })}
          >
            <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: checked ? primary : t.pick<string>("--ink-3"), alignItems: "center", justifyContent: "center", backgroundColor: t.pick<string>("--surface") }}>
              {checked && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: primary }} />}
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                <Text style={{ ...title, fontVariant: ["tabular-nums"] }}>{text.installment}</Text>
                <Text
                  style={{
                    ...baseText(t, { size: t.pick<number>("--text-2xs", 11), weight: "--weight-semi", color: text.free ? "--good-ink" : "--ink-2" }),
                    ...(text.free ? { color: t.pick<string>("--installment-picker-free-ink", "--good-ink") } : null),
                    paddingHorizontal: 8, borderRadius: 999, overflow: "hidden",
                    backgroundColor: text.free ? t.pick<string>("--installment-picker-free-background", "--good-soft") : t.pick<string>("--surface-2"),
                  }}
                >
                  {text.badge}
                </Text>
              </View>
              {(text.rate || text.first) && (
                <Text style={{ ...baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" }), fontVariant: ["tabular-nums"] }}>{[text.rate, text.first].filter(Boolean).join(" · ")}</Text>
              )}
            </View>
            <Text style={{ ...baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-2" }), fontVariant: ["tabular-nums"] }}>{text.total}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
