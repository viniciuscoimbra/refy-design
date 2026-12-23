import { useEffect, useRef, useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { MenuEntry, OverflowListCollapse, OverflowListCoreProps, OverflowListItem } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { IconSlot } from "../icon";
import { hitSlopFor } from "../primitives";
import { Menu } from "./Menu";
import { Popover } from "./Popover";

export type { OverflowListCollapse, OverflowListItem };
export interface OverflowListProps extends OverflowListCoreProps, Omit<ViewProps, "children"> {}

/** "mais 3 itens": o mesmo nome do botão "+N" da web em português. */
export function overflowMoreLabel(n: number) {
  return `mais ${n} ${n === 1 ? "item" : "itens"}`;
}

/** Quantos itens ficam na linha no nativo: `maxVisible` (padrão 3), nunca menos que `minVisible`. */
export function nativeVisibleCount(total: number, maxVisible = 3, minVisible = 0) {
  return Math.min(total, Math.max(minVisible, maxVisible));
}

/**
 * Itens numa linha; os que passam de `maxVisible` (padrão 3) vão para um botão "+N" que abre o
 * Menu do refy com os escondidos. No nativo não há medição de largura: quem decide quantos cabem
 * é `maxVisible` (divergência documentada). `collapseFrom="start"` põe o "+N" na frente.
 */
export function OverflowList({ items, collapseFrom = "end", minVisible = 0, maxVisible, renderItem, renderOverflow, onSelect, onOverflowChange, label, readOnly = false, style, ...rest }: OverflowListProps) {
  const t = useRefy();
  const [open, setOpen] = useState(false);
  const count = nativeVisibleCount(items.length, maxVisible, minVisible);
  const visible = collapseFrom === "end" ? items.slice(0, count) : items.slice(items.length - count);
  const hidden = collapseFrom === "end" ? items.slice(count) : items.slice(0, items.length - count);
  const hiddenKey = hidden.map((item) => item.id).join("\u0000");
  const lastKey = useRef<string | null>(null);
  useEffect(() => {
    if (lastKey.current === hiddenKey) return;
    lastKey.current = hiddenKey;
    onOverflowChange?.(hidden);
  }, [hiddenKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const fontSize = t.pick<number>("--text-sm", 13);
  const activate = (item: OverflowListItem) => {
    if (item.disabled) return;
    item.onSelect?.();
    onSelect?.(item.id);
    if (item.href) void Linking.openURL(item.href).catch(() => undefined);
  };

  const defaultItem = (item: OverflowListItem) => readOnly ? (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, height: 36, paddingHorizontal: 12 }}>
      {item.icon && <IconSlot size={16} color={ink1}>{item.icon}</IconSlot>}
      <Text numberOfLines={1} style={{ color: ink1, fontSize, ...t.font("--font-body", "--weight-medium") }}>{item.label}</Text>
    </View>
  ) : (
    <Pressable
      accessibilityRole={item.href ? "link" : "button"}
      accessibilityLabel={item.label}
      accessibilityState={{ disabled: Boolean(item.disabled) }}
      disabled={item.disabled}
      hitSlop={hitSlopFor(36)}
      onPress={() => activate(item)}
      style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 8, height: 36, paddingHorizontal: 12, borderRadius: t.pick<number>("--radius-md", 8), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent", opacity: item.disabled ? 0.5 : 1 })}
    >
      {item.icon && <IconSlot size={16} color={ink1}>{item.icon}</IconSlot>}
      <Text numberOfLines={1} style={{ color: ink1, fontSize, ...t.font("--font-body", "--weight-medium") }}>{item.label}</Text>
    </Pressable>
  );

  const entries: MenuEntry[] = hidden.map((item) => ({ id: item.id, label: item.label, icon: item.icon, disabled: item.disabled, onSelect: () => { item.onSelect?.(); if (item.href) void Linking.openURL(item.href).catch(() => undefined); } }));
  const moreButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={overflowMoreLabel(hidden.length)}
      accessibilityState={{ expanded: open }}
      hitSlop={hitSlopFor(36)}
      onPress={() => setOpen(!open)}
      style={({ pressed }) => ({ height: 36, minWidth: 44, paddingHorizontal: 12, alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--radius-md", 8), borderWidth: 1, borderColor: t.pick<string>("--line"), backgroundColor: pressed || open ? t.pick<string>("--surface-2") : "transparent" })}
    >
      <Text style={{ color: ink2, fontSize, fontVariant: ["tabular-nums"], ...t.font("--font-body", "--weight-medium") }}>{`+${hidden.length}`}</Text>
    </Pressable>
  );
  const more = hidden.length === 0 ? null : renderOverflow ? (
    <View key="__more">{renderOverflow(hidden)}</View>
  ) : readOnly ? (
    <Popover
      key="__more"
      open={open}
      onOpenChange={setOpen}
      align={collapseFrom === "end" ? "end" : "start"}
      label={overflowMoreLabel(hidden.length)}
      content={
        <View accessibilityRole="list" style={{ gap: 4 }}>
          {hidden.map((item) => <Text key={item.id} style={{ color: ink1, fontSize, ...t.font("--font-body", "--weight-regular") }}>{item.label}</Text>)}
        </View>
      }
    >
      {moreButton}
    </Popover>
  ) : (
    <Menu key="__more" open={open} onOpenChange={setOpen} entries={entries} onSelect={onSelect} align={collapseFrom === "end" ? "end" : "start"} ariaLabel={overflowMoreLabel(hidden.length)}>
      {moreButton}
    </Menu>
  );

  return (
    <View {...rest} accessibilityRole="list" accessibilityLabel={label} style={[{ flexDirection: "row", alignItems: "center", gap: 4, flexWrap: "nowrap", overflow: "hidden" }, style]}>
      {collapseFrom === "start" && more}
      {visible.map((item) => (
        <View key={item.id} style={{ flexShrink: 1, minWidth: 0 }}>
          {renderItem ? renderItem(item, items.indexOf(item)) : defaultItem(item)}
        </View>
      ))}
      {collapseFrom === "end" && more}
    </View>
  );
}
