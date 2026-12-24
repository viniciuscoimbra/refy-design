import { useMemo } from "react";
import { Image, Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Polyline } from "react-native-svg";
import type { ModifierGroupCoreProps, ModifierGroupData, ModifierGroupMode, ModifierOption, ModifierValue } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { useControllable } from "../hooks";
import { baseText, hitSlopFor } from "../primitives";
import { groupLimits, groupUnits, modifierMode, optionBounds, setModifier, swaps } from "../pure/modifiers";
import { NumberInput } from "./NumberInput";

export type { ModifierGroupData, ModifierGroupMode, ModifierOption, ModifierValue };
export { modifierMode, modifiersPrice, groupPrice, validateModifiers, requiredFirst, setModifier } from "../pure/modifiers";
export type { ModifierIssue } from "../pure/modifiers";

export interface ModifierGroupProps extends ModifierGroupCoreProps, Omit<ViewProps, "children" | "id"> {
  /** Só no nativo: idioma dos preços (Intl). Os textos são fixos em português, como na web em pt-BR. Padrão "pt-BR". */
  locale?: string;
}

/** "Obrigatório · escolha 1", "Escolha até 2 · 1 grátis": os mesmos textos da web em português. */
export function modifierRule(group: Pick<ModifierGroupData, "min" | "max" | "freeCount">) {
  const { min, max } = groupLimits(group);
  const choose = min > 0 && max === min ? `escolha ${min}` : min > 0 && Number.isFinite(max) ? `escolha de ${min} a ${max}` : min > 0 ? `escolha ao menos ${min}` : `Escolha até ${max}`;
  const parts = [min > 0 ? `Obrigatório · ${choose}` : Number.isFinite(max) ? choose : "Opcional"];
  const free = Math.floor(group.freeCount ?? 0);
  if (free > 0) parts.push(free === 1 ? "1 grátis" : `${free} grátis`);
  return parts.join(" · ");
}

/** "Bacon, + R$ 5,00, esgotado": nome, preço e esgotado, como na web em português. */
export function modifierOptionLabel(option: ModifierOption, price: string) {
  return [option.label, price, option.soldOut ? "esgotado" : ""].filter(Boolean).join(", ");
}

/**
 * Adicionais de um item de cardápio, com as mesmas regras da web (cópia idêntica em `pure/modifiers.ts`):
 * rádio, caixas ou quantidade com o NumberInput do refy, conforme o mínimo, o máximo e o `max` das
 * opções. Esgotada é lida como "esgotado" e não pode ser escolhida; os grupos de uma opção abrem
 * embaixo dela enquanto está escolhida.
 */
export function ModifierGroup({
  id = "modifiers",
  label,
  description,
  min,
  max,
  freeCount,
  options,
  value,
  defaultValue,
  onChange,
  formatOptions,
  error,
  groupErrors,
  disabled = false,
  locale = "pt-BR",
  style,
  ...rest
}: ModifierGroupProps) {
  const t = useRefy();
  const [current, setCurrent] = useControllable<ModifierValue>(value, defaultValue ?? {}, onChange);
  const group: ModifierGroupData = { id, label, description, min, max, freeCount, options };
  const mode = modifierMode(group);
  const limits = groupLimits(group);
  const full = !swaps(group) && groupUnits(group, current) >= limits.max;
  const format = useMemo(() => new Intl.NumberFormat(locale, formatOptions ?? { style: "currency", currency: "BRL" }), [locale, formatOptions]);
  const price = (option: ModifierOption) => (option.price ? `+ ${format.format(option.price)}` : "");
  const change = (option: ModifierOption, amount: number) => {
    const next = setModifier(group, option.id, amount, current);
    if (JSON.stringify(next) !== JSON.stringify(current)) setCurrent(next);
  };

  const ink3 = t.pick<string>("--ink-3");
  const line = t.pick<string>("--line");
  const primary = t.pick<string>("--primary");
  const surface = t.pick<string>("--surface");
  const rowHeight = t.pick<number>("--modifier-group-row-height", 56);
  const imageSize = t.pick<number>("--modifier-group-image-size", 40);

  return (
    <View {...rest} style={[{ gap: 8, opacity: disabled ? 0.6 : 1 }, style]}>
      <View accessible accessibilityRole="header" accessibilityLabel={`${label}. ${description ?? modifierRule(group)}`}>
        <Text style={baseText(t, { size: t.pick<number>("--text-md", 15), color: "--ink-1", weight: "--weight-semi" })}>{label}</Text>
        <Text style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: limits.min > 0 ? "--ink-2" : "--ink-3" })}>{description ?? modifierRule(group)}</Text>
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--critical-ink", weight: "--weight-semi" })}>
          {error}
        </Text>
      ) : null}
      <View accessibilityRole={mode === "radio" ? "radiogroup" : undefined} accessibilityLabel={label} style={{ borderTopWidth: 1, borderTopColor: line }}>
        {options.map((option) => {
          const chosen = Math.max(0, Math.floor(current[option.id] ?? 0));
          const bounds = optionBounds(group, option, current);
          const blocked = Boolean(option.soldOut || option.disabled) || (mode === "checkbox" && !chosen && full);
          const status = option.soldOut ? "Esgotado" : mode === "checkbox" && blocked && !option.disabled ? "Limite atingido" : "";
          const nested = chosen > 0 && option.groups?.length ? option.groups : null;
          const name = modifierOptionLabel(option, price(option));
          const body = (
            <>
              {option.image ? <Image source={{ uri: option.image }} style={{ width: imageSize, height: imageSize, borderRadius: t.pick<number>("--radius-sm", 4), opacity: blocked ? 0.55 : 1 }} /> : null}
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text style={{ ...baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-1" }), opacity: blocked ? 0.55 : 1 }}>{option.label}</Text>
                {option.description ? <Text style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" })}>{option.description}</Text> : null}
                {status ? <Text style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-2", weight: "--weight-semi" })}>{status}</Text> : null}
              </View>
              <Text style={{ ...baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-2" }), fontVariant: ["tabular-nums"], opacity: blocked ? 0.55 : 1 }}>
                {price(option) || (option.price === 0 ? "incluso" : "")}
              </Text>
            </>
          );
          const row = { flexDirection: "row" as const, alignItems: "center" as const, gap: 12, minHeight: rowHeight, paddingVertical: 8 };
          return (
            <View key={option.id} style={{ borderBottomWidth: 1, borderBottomColor: line }}>
              {mode === "quantity" ? (
                <View style={row}>
                  {body}
                  <NumberInput
                    label={name}
                    hideLabel
                    size="sm"
                    value={chosen}
                    min={0}
                    max={bounds.max}
                    disabled={disabled || option.disabled}
                    readOnly={option.soldOut}
                    onChange={(next) => change(option, next ?? 0)}
                  />
                </View>
              ) : (
                <Pressable
                  accessibilityRole={mode}
                  accessibilityLabel={name}
                  accessibilityState={{ checked: chosen > 0, disabled: disabled || blocked }}
                  // Esgotada continua na leitura (lida como "esgotado", esmaecida), só não responde ao toque.
                  disabled={disabled || blocked}
                  hitSlop={hitSlopFor(rowHeight)}
                  onPress={() => {
                    if (blocked) return;
                    change(option, mode === "radio" ? 1 : chosen > 0 ? 0 : 1);
                  }}
                  style={row}
                >
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      alignItems: "center",
                      justifyContent: "center",
                      borderWidth: chosen > 0 && mode === "radio" ? 6 : 1.5,
                      borderColor: chosen > 0 ? primary : ink3,
                      borderRadius: mode === "radio" ? 10 : t.pick<number>("--checkbox-radius", "--radius-sm", 4),
                      backgroundColor: chosen > 0 && mode === "checkbox" ? primary : surface,
                    }}
                  >
                    {chosen > 0 && mode === "checkbox" ? (
                      <Svg width={12} height={12} viewBox="0 0 24 24">
                        <Polyline points="20 6 9 17 4 12" fill="none" stroke={t.pick<string>("--selection-on-primary", "--on-primary")} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                      </Svg>
                    ) : null}
                  </View>
                  {body}
                </Pressable>
              )}
              {nested ? (
                <View style={{ gap: 16, marginBottom: 12, paddingLeft: 16, borderLeftWidth: 2, borderLeftColor: line }}>
                  {nested.map((g) => (
                    <ModifierGroup
                      key={g.id}
                      id={g.id}
                      label={g.label}
                      description={g.description}
                      min={g.min}
                      max={g.max}
                      freeCount={g.freeCount}
                      options={g.options}
                      value={current}
                      onChange={setCurrent}
                      formatOptions={formatOptions}
                      error={groupErrors?.[g.id]}
                      groupErrors={groupErrors}
                      disabled={disabled}
                      locale={locale}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}
