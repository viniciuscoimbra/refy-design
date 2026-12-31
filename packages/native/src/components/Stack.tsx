import { View } from "react-native";
import type { ViewProps, ViewStyle } from "react-native";
import type { StackAlign, StackCoreProps, StackGap, StackJustify } from "@refy-design/web/contracts";
import { useRefy } from "../theme";

export interface StackProps extends StackCoreProps, Omit<ViewProps, "children"> {}

const GAPS: Record<Exclude<StackGap, number>, [string, number] | null> = {
  none: null,
  xs: ["--space-1", 4],
  sm: ["--space-2", 8],
  md: ["--space-4", 16],
  lg: ["--space-6", 24],
  xl: ["--space-8", 32],
};
const ALIGN: Record<StackAlign, ViewStyle["alignItems"]> = { stretch: "stretch", start: "flex-start", center: "center", end: "flex-end", baseline: "baseline" };
const JUSTIFY: Record<StackJustify, ViewStyle["justifyContent"]> = { start: "flex-start", center: "center", end: "flex-end", "space-between": "space-between", between: "space-between" };

/**
 * Põe os filhos numa linha, vertical ou horizontal, com o espaço da escala do tema entre eles.
 * Como todo View, texto solto precisa vir dentro de <Text>. No React Native um filho não encolhe
 * por padrão (flexShrink 0): numa linha horizontal, texto longo pede `flexShrink: 1` no próprio filho.
 */
export function Stack({ direction = "vertical", gap = "md", align = "stretch", justify = "start", wrap = false, style, children, ...rest }: StackProps) {
  const t = useRefy();
  // Número é o passo da escala do tema: gap={4} é --space-4.
  const step = typeof gap === "number" ? (gap > 0 ? ([`--space-${gap}`, gap * 4] as [string, number]) : null) : GAPS[gap] ?? null;
  const space = step ? t.pick<number>(step[0], step[1]) : 0;
  return (
    <View
      {...rest}
      style={[
        {
          flexDirection: direction === "horizontal" ? "row" : "column",
          gap: space,
          alignItems: ALIGN[align],
          justifyContent: JUSTIFY[justify],
          flexWrap: wrap ? "wrap" : "nowrap",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
