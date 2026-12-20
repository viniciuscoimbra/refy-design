import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import type { AccessibilityActionEvent, ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { SortableItem, SortableListCoreProps, SortableListOrientation, SortableMove } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, renderText } from "../primitives";

export type { SortableItem, SortableListOrientation, SortableMove };
export interface SortableListProps extends SortableListCoreProps, Omit<ViewProps, "children"> {}

const signature = (items: SortableItem[]) => items.map((item) => `${item.id}\u0000${item.label}\u0000${item.disabled ? 1 : 0}`).join("\u0001");
/** "Pauta movido para a posição 3 de 8": o mesmo anúncio da web em português. */
export const sortableMovedLabel = (item: string, position: number, total: number) => `${item} movido para a posição ${position} de ${total}.`;
const UP = "M12 19V5M5.5 11.5 12 5l6.5 6.5";
const DOWN = "M12 5v14M5.5 12.5 12 19l6.5-6.5";

/**
 * Lista reordenável. No celular, cada item tem botões "mover para cima" e "mover para baixo" (ou
 * para a esquerda e a direita na horizontal) com 44 pt, e o leitor de tela ganha as ações de mover
 * no próprio item, deslizando para cima ou para baixo. Cada passo é anunciado. Sem arraste (DIVERGENCIAS).
 */
export function SortableList({ label, items, onReorder, renderItem, orientation = "vertical", disabled = false, style, ...rest }: SortableListProps) {
  const t = useRefy();
  const horizontal = orientation === "horizontal";
  const [order, setOrder] = useState(items);
  const seen = useRef(signature(items));
  useEffect(() => {
    const next = signature(items);
    if (next === seen.current) return;
    seen.current = next;
    setOrder(items);
  }, [items]);

  const move = (from: number, to: number) => {
    const item = order[from];
    if (disabled || !item || item.disabled || to < 0 || to >= order.length || to === from) return;
    const next = order.slice();
    next.splice(from, 1);
    next.splice(to, 0, item);
    seen.current = signature(next);
    setOrder(next);
    AccessibilityInfo.announceForAccessibility?.(sortableMovedLabel(item.label, to + 1, next.length));
    onReorder?.(next, { from, to });
  };

  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const back = horizontal ? "para a esquerda" : "para cima";
  const forward = horizontal ? "para a direita" : "para baixo";
  const arrow = (d: string, color: string) => (
    <Svg width={18} height={18} viewBox="0 0 24 24" style={horizontal ? { transform: [{ rotate: "-90deg" }] } : undefined}>
      <Path d={d} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
  const control = (text: string, d: string, enabled: boolean, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
      onPress={onPress}
      style={({ pressed }) => ({ width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--radius-sm", 4), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent", opacity: enabled ? 1 : t.pick<number>("--control-disabled-opacity", 0.5) })}
    >
      {arrow(d, enabled ? ink1 : ink2)}
    </Pressable>
  );

  return (
    <View {...rest} accessibilityRole="list" accessibilityLabel={label} style={[{ flexDirection: horizontal ? "row" : "column", gap: 8 }, style]}>
      {order.map((item, index) => {
        const locked = disabled || Boolean(item.disabled);
        const canBack = !locked && index > 0;
        const canForward = !locked && index < order.length - 1;
        const actions = [
          ...(canBack ? [{ name: "moveUp", label: `Mover ${back}` }] : []),
          ...(canForward ? [{ name: "moveDown", label: `Mover ${forward}` }] : []),
        ];
        return (
          <View
            key={item.id}
            accessible
            accessibilityLabel={`${item.label}, posição ${index + 1} de ${order.length}${item.description ? `, ${item.description}` : ""}`}
            accessibilityState={{ disabled: locked }}
            accessibilityActions={actions}
            onAccessibilityAction={(event: AccessibilityActionEvent) => {
              if (event.nativeEvent.actionName === "moveUp") move(index, index - 1);
              else if (event.nativeEvent.actionName === "moveDown") move(index, index + 1);
            }}
            style={{ flexDirection: "row", alignItems: "center", gap: 4, minHeight: 52, paddingLeft: 12, paddingRight: 4, borderWidth: 1, borderColor: t.pick<string>("--line"), borderRadius: t.pick<number>("--radius-md", 8), backgroundColor: t.pick<string>("--surface") }}
          >
            <View style={{ flex: horizontal ? undefined : 1, minWidth: 0, gap: 2, paddingVertical: 8 }}>
              {renderItem ? renderText(renderItem(item, index), { ...baseText(t), color: ink1 }) : (
                <>
                  <Text style={{ color: ink1, fontSize: t.pick<number>("--text-sm", 13), ...t.font("--font-body", "--weight-medium") }}>{item.label}</Text>
                  {item.description ? <Text style={{ color: ink2, fontSize: t.pick<number>("--text-xs", 12), ...t.font("--font-body", "--weight-regular") }}>{item.description}</Text> : null}
                </>
              )}
            </View>
            {control(`Mover ${item.label} ${back}`, UP, canBack, () => move(index, index - 1))}
            {control(`Mover ${item.label} ${forward}`, DOWN, canForward, () => move(index, index + 1))}
          </View>
        );
      })}
    </View>
  );
}
