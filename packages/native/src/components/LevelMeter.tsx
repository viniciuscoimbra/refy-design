import { Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { LevelMeterCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";

export interface LevelMeterProps extends LevelMeterCoreProps, Omit<ViewProps, "children"> {}

/** Régua em faixas discretas e rotuladas, com as faixas até o nível atual acesas. Lida como uma barra de progresso com o rótulo do nível. */
export function LevelMeter({ levels, value, label, showLabels = true, style, ...rest }: LevelMeterProps) {
  const t = useRefy();
  const max = Math.max(0, levels.length - 1);
  const current = Math.max(0, Math.min(max, Math.round(value)));
  const gap = t.pick<number>("--level-meter-gap", "--space-1", 4);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max, now: current, text: levels[current] }}
      {...rest}
      style={[{ flexDirection: "row", gap }, style]}
    >
      {levels.map((level, index) => {
        const on = index <= current;
        return (
          <View key={`${index}-${level}`} style={{ flex: 1, gap: t.pick<number>("--level-meter-label-gap", "--space-1", 4) }}>
            <View
              style={{
                height: t.pick<number>("--level-meter-height", 6),
                borderRadius: t.pick<number>("--level-meter-radius", "--radius-pill", 999),
                backgroundColor: on ? t.pick<string>("--level-meter-fill", "--primary") : t.pick<string>("--level-meter-track", "--surface-2"),
              }}
            />
            {showLabels && (
              <Text
                importantForAccessibility="no"
                style={{
                  fontSize: t.pick<number>("--level-meter-label-size", "--text-xs", 12),
                  color: on ? t.pick<string>("--level-meter-label-active-color", "--ink-2") : t.pick<string>("--level-meter-label-color", "--ink-3"),
                  ...t.font("--font-body", "--weight-regular"),
                }}
              >
                {level}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}
