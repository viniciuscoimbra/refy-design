import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { BulkAction, BulkActionBarCoreProps, BulkActionBarPlacement } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, hitSlopFor } from "../primitives";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { Menu } from "./Menu";

export type { BulkAction, BulkActionBarPlacement };
export interface BulkActionBarProps extends BulkActionBarCoreProps, Omit<ViewProps, "children"> {}

const selected = (n: number) => `${n} ${n === 1 ? "selecionado" : "selecionados"}`;

/** Barra de ações em massa: aparece com itens marcados, anuncia a contagem e limpa a seleção. */
export function BulkActionBar({ count, total, actions, onAction, onClear, onSelectAll, maxVisible = 3, placement = "inline", label = "Ações em massa", style, ...rest }: BulkActionBarProps) {
  const t = useRefy();
  const [menu, setMenu] = useState(false);
  if (count <= 0) return null;
  const visible = actions.slice(0, maxVisible);
  const overflow = actions.slice(maxVisible);
  const floating = placement === "floating";
  const ink = t.pick<string>("--ink-2");
  return (
    <View
      accessibilityRole="toolbar"
      accessibilityLabel={label}
      {...rest}
      style={[
        { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, paddingVertical: 8, paddingLeft: 16, paddingRight: 8, borderWidth: 1, borderRadius: t.pick<number>("--radius-default"), borderColor: floating ? t.pick<string>("--line") : t.pick<string>("--primary"), backgroundColor: floating ? t.pick<string>("--surface") : t.pick<string>("--primary-soft") },
        floating && { position: "absolute", left: 16, right: 16, bottom: 16, boxShadow: t.pick<string>("--shadow-2", "none") === "none" ? undefined : t.pick<string>("--shadow-2") },
        style,
      ]}
    >
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: 12, flexShrink: 1 }}>
        <Text accessibilityLiveRegion="polite" style={baseText(t, { size: t.pick<number>("--text-sm"), color: "--ink-1", weight: "--weight-semi" })}>{selected(count)}</Text>
        {onSelectAll && total != null && count < total && (
          <Pressable accessibilityRole="button" onPress={onSelectAll} hitSlop={hitSlopFor(24)} style={{ minHeight: 24, justifyContent: "center" }}>
            <Text style={{ ...baseText(t, { size: t.pick<number>("--text-sm"), color: "--primary-ink", weight: "--weight-medium" }), textDecorationLine: "underline" }}>Selecionar todos os {total}</Text>
          </Pressable>
        )}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        {visible.map((action) => (
          <Button key={action.id} size="sm" variant={action.tone === "danger" ? "danger" : "secondary"} leadingIcon={action.icon} disabled={action.disabled} onPress={() => onAction(action.id)}>
            {action.label}
          </Button>
        ))}
        {overflow.length > 0 && (
          <Menu open={menu} onOpenChange={setMenu} align="end" side={floating ? "top" : "bottom"} ariaLabel="Mais ações" onSelect={onAction} entries={overflow.map((a) => ({ id: a.id, label: a.label, icon: a.icon, tone: a.tone === "danger" ? "danger" : undefined, disabled: a.disabled }))}>
            <IconButton accessibilityLabel="Mais ações" variant="outline" size="sm" onPress={() => setMenu(true)} icon={<Svg width={14} height={14} viewBox="0 0 24 24"><Circle cx={5} cy={12} r={1.8} fill={ink} /><Circle cx={12} cy={12} r={1.8} fill={ink} /><Circle cx={19} cy={12} r={1.8} fill={ink} /></Svg>} />
          </Menu>
        )}
        <IconButton accessibilityLabel="Limpar seleção" size="sm" onPress={onClear} icon={<Svg width={14} height={14} viewBox="0 0 24 24"><Path d="M6 6l12 12M18 6L6 18" stroke={ink} strokeWidth={2} strokeLinecap="round" /></Svg>} />
      </View>
    </View>
  );
}
