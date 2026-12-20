import { Image, Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { VariantOption, VariantPickerCoreProps, VariantPickerSize, VariantPickerType } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { useControllable } from "../hooks";
import { hitSlopFor } from "../primitives";

export type { VariantOption, VariantPickerSize, VariantPickerType };
export interface VariantPickerProps extends VariantPickerCoreProps, Omit<ViewProps, "children"> {}

/** "Azul-marinho, esgotado, Só 2 no estoque": nome, esgotado e dica, como na web em português. */
export function variantOptionLabel(option: VariantOption) {
  return [option.label, option.unavailable ? "esgotado" : "", option.hint ?? ""].filter(Boolean).join(", ");
}

/**
 * Cor ou tamanho de um produto. Cada opção é um rádio; a esgotada fica riscada, é lida como
 * "esgotado" e não pode ser escolhida, a não ser com `allowUnavailable`. O título mostra a escolha.
 */
export function VariantPicker({ label, options, type = "text", value, defaultValue = null, onChange, allowUnavailable = false, disabled = false, size = "md", style, ...rest }: VariantPickerProps) {
  const t = useRefy();
  const [current, setCurrent] = useControllable<string | null>(value, defaultValue, (next) => next !== null && onChange?.(next));
  const chosen = options.find((option) => option.value === current) ?? null;
  const dot = size === "sm" ? 28 : 36;
  const boxHeight = size === "sm" ? 32 : 40;
  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const surface = t.pick<string>("--surface");
  const strong = t.pick<string>("--line-strong", "--legacy-line-strong");
  const fontSize = size === "sm" ? t.pick<number>("--text-xs", 12) : t.pick<number>("--text-sm", 13);

  return (
    <View {...rest} style={[{ gap: 8 }, style]}>
      <Text style={{ fontSize: t.pick<number>("--text-sm", 13), color: ink1, ...t.font("--font-body", "--weight-semi") }}>
        {label}
        {chosen && <Text style={{ color: ink2, ...t.font("--font-body", "--weight-regular") }}>{`: ${chosen.label}`}</Text>}
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {options.map((option) => {
          const checked = option.value === current;
          const locked = disabled || (Boolean(option.unavailable) && !allowUnavailable);
          const outer = type === "swatch" ? dot + 8 : boxHeight;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={variantOptionLabel(option)}
              accessibilityState={{ checked, disabled: locked }}
              disabled={locked}
              hitSlop={hitSlopFor(outer, type === "swatch" ? outer : undefined)}
              onPress={() => { if (!checked) setCurrent(option.value); }}
              style={({ pressed }) =>
                type === "swatch"
                  ? { width: outer, height: outer, borderRadius: outer / 2, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: checked ? ink1 : pressed ? strong : "transparent", backgroundColor: surface, opacity: disabled ? 0.55 : 1 }
                  : {
                      minWidth: boxHeight + 8, height: boxHeight, paddingHorizontal: size === "sm" ? 8 : 12, alignItems: "center", justifyContent: "center",
                      borderRadius: t.pick<number>("--radius-sm", 4), borderWidth: checked ? 2 : 1, borderStyle: option.unavailable ? "dashed" : "solid",
                      borderColor: checked ? ink1 : pressed ? ink2 : strong,
                      backgroundColor: option.unavailable ? t.pick<string>("--surface-2") : surface, opacity: disabled ? 0.55 : 1,
                    }
              }
            >
              {type === "swatch" ? (
                <View style={{ width: dot, height: dot, borderRadius: dot / 2, overflow: "hidden", borderWidth: 1, borderColor: strong, backgroundColor: option.color ?? t.pick<string>("--surface-2"), alignItems: "center", justifyContent: "center" }}>
                  {option.image && <Image source={{ uri: option.image }} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />}
                  {option.unavailable && (
                    <View style={{ position: "absolute", width: dot * 1.5, height: 5, backgroundColor: ink2, borderColor: surface, borderTopWidth: 1.5, borderBottomWidth: 1.5, transform: [{ rotate: "-45deg" }] }} />
                  )}
                </View>
              ) : (
                <Text style={{ fontSize, color: option.unavailable ? ink2 : ink1, textDecorationLine: option.unavailable ? "line-through" : "none", fontVariant: ["tabular-nums"], ...t.font("--font-body", checked ? "--weight-semi" : "--weight-medium") }}>
                  {option.label}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
