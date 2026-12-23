import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Linking, Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { SetupChecklistAction, SetupChecklistCoreProps, SetupChecklistItem } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { hitSlopFor, renderText } from "../primitives";
import { Button } from "./Button";
import { ProgressBar } from "./ProgressBar";

export type { SetupChecklistAction, SetupChecklistItem };
export interface SetupChecklistProps extends SetupChecklistCoreProps, Omit<ViewProps, "children"> {}

/** "3 de 5 concluídos": o mesmo texto do cabeçalho da web em português. */
export const setupChecklistProgress = (done: number, total: number) => `${done} de ${total} ${total === 1 ? "concluído" : "concluídos"}`;
export const setupChecklistRemaining = (left: number, total: number) => `${left === 1 ? "Falta" : "Faltam"} ${left} de ${total}`;

const firstPending = (items: SetupChecklistItem[]) => {
  const item = items.find((entry) => !entry.done);
  return item ? [item.id] : [];
};

/**
 * Primeiros passos de uma conta, com "3 de 5 concluídos" e a barra. Cada passo é um botão com
 * `expanded` que abre a descrição e a ação; o concluído mostra o check e é lido como "concluído".
 * Quando um passo vira concluído, `announceForAccessibility` avisa, no lugar da região polida da
 * web. A lista se recolhe (fica o título e o progresso) e, com `onDismiss`, se dispensa.
 */
export function SetupChecklist({
  title, description, items, type = "single", value, defaultValue, onChange, collapsible = true, collapsed: collapsedProp,
  defaultCollapsed = false, onCollapsedChange, onDismiss, countMode = "done", style, ...rest
}: SetupChecklistProps) {
  const t = useRefy();
  const [innerOpen, setInnerOpen] = useState<string[]>(() => defaultValue ?? firstPending(items));
  const open = value ?? innerOpen;
  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed);
  const collapsed = collapsible && (collapsedProp ?? innerCollapsed);
  const total = items.length;
  const done = items.filter((item) => item.done).length;
  const progressText = countMode === "remaining" ? setupChecklistRemaining(total - done, total) : setupChecklistProgress(done, total);

  const previous = useRef<Set<string> | null>(null);
  useEffect(() => {
    const now = new Set(items.filter((item) => item.done).map((item) => item.id));
    const before = previous.current;
    previous.current = now;
    if (!before) return;
    const finished = items.filter((item) => item.done && !before.has(item.id));
    if (!finished.length) return;
    const last = finished[finished.length - 1];
    AccessibilityInfo.announceForAccessibility(
      now.size === total ? `Passo concluído: ${last.title}. Todos os passos concluídos.` : `Passo concluído: ${last.title}. ${setupChecklistProgress(now.size, total)}.`,
    );
  }, [items, total]);

  const toggle = (id: string) => {
    const isOpen = open.includes(id);
    const next = type === "single" ? (isOpen ? [] : [id]) : isOpen ? open.filter((entry) => entry !== id) : [...open, id];
    if (value === undefined) setInnerOpen(next);
    onChange?.(next);
  };
  const fold = () => {
    const next = !collapsed;
    if (collapsedProp === undefined) setInnerCollapsed(next);
    onCollapsedChange?.(next);
  };
  const run = (action: SetupChecklistAction) => {
    action.onSelect?.();
    if (action.href) void Linking.openURL(action.href).catch(() => undefined);
  };

  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const line = t.pick<string>("--line");
  const small = t.pick<number>("--text-sm", 13);
  const body = t.pick<number>("--text-md", 15);
  const tool = (label: string, onPress: () => void, path: string, expanded?: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      hitSlop={hitSlopFor(32, 32)}
      onPress={onPress}
      style={({ pressed }) => ({ width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" })}
    >
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={ink2} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Path d={path} />
      </Svg>
    </Pressable>
  );

  return (
    <View {...rest} style={[{ gap: 12, padding: 16, borderWidth: 1, borderColor: line, borderRadius: t.pick<number>("--radius-lg", 12), backgroundColor: t.pick<string>("--surface") }, style]}>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text accessibilityRole="header" style={{ color: ink1, fontSize: t.pick<number>("--text-h5", 17), ...t.font("--font-heading", "--weight-semi") }}>{title}</Text>
          {description ? renderText(description, { color: ink2, fontSize: small, ...t.font("--font-body", "--weight-regular") }) : null}
        </View>
        <View style={{ flexDirection: "row", gap: 4 }}>
          {collapsible ? tool("Passos", fold, collapsed ? "m6 9 6 6 6-6" : "m6 15 6-6 6 6", !collapsed) : null}
          {onDismiss ? tool("Dispensar guia", onDismiss, "M6.5 6.5l11 11M17.5 6.5l-11 11") : null}
        </View>
      </View>
      <View style={{ gap: 4 }}>
        <Text style={{ color: ink2, fontSize: small, fontVariant: ["tabular-nums"], ...t.font("--font-body", "--weight-regular") }}>{progressText}</Text>
        <ProgressBar value={total ? (done / total) * 100 : 0} size="sm" accessibilityLabel={progressText} />
      </View>
      {collapsed ? null : (
        <View style={{ borderTopWidth: 1, borderTopColor: line }}>
          {items.map((item, index) => {
            const isOpen = open.includes(item.id);
            const hasBody = Boolean(item.description || item.action || item.secondaryAction);
            const label = item.done ? `${item.title}, concluído` : item.title;
            const marker = (
              <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: "center", justifyContent: "center", borderColor: item.done ? t.pick<string>("--primary") : t.pick<string>("--line-strong"), backgroundColor: item.done ? t.pick<string>("--primary") : "transparent" }}>
                {item.done ? (
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={t.pick<string>("--on-primary")} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><Path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
                ) : (
                  <Text style={{ color: ink2, fontSize: t.pick<number>("--text-xs", 11), fontVariant: ["tabular-nums"], ...t.font("--font-body", "--weight-semi") }}>{index + 1}</Text>
                )}
              </View>
            );
            const row = (
              <>
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{marker}</View>
                <Text style={{ flex: 1, color: item.done ? ink2 : ink1, fontSize: body, textDecorationLine: item.done ? "line-through" : "none", ...t.font("--font-body", "--weight-medium") }}>{item.title}</Text>
                {hasBody ? (
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={ink2} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d={isOpen ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} /></Svg>
                ) : null}
              </>
            );
            const rowStyle = { flexDirection: "row" as const, alignItems: "center" as const, gap: 12, minHeight: 44, paddingVertical: 8, paddingHorizontal: 4 };
            return (
              <View key={item.id} style={{ borderBottomWidth: index === items.length - 1 ? 0 : 1, borderBottomColor: line }}>
                {hasBody ? (
                  <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded: isOpen }} onPress={() => toggle(item.id)} style={({ pressed }) => [rowStyle, { backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" }]}>
                    {row}
                  </Pressable>
                ) : (
                  <View accessible accessibilityLabel={label} style={rowStyle}>{row}</View>
                )}
                {hasBody && isOpen ? (
                  <View style={{ gap: 12, paddingLeft: 40, paddingRight: 4, paddingBottom: 16 }}>
                    {item.description ? renderText(item.description, { color: ink2, fontSize: small, ...t.font("--font-body", "--weight-regular") }) : null}
                    {item.action || item.secondaryAction ? (
                      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                        {item.action ? <Button size="sm" variant="primary" accessibilityRole={item.action.href ? "link" : "button"} onPress={() => run(item.action!)}>{item.action.label}</Button> : null}
                        {item.secondaryAction ? <Button size="sm" variant="ghost" accessibilityRole={item.secondaryAction.href ? "link" : "button"} onPress={() => run(item.secondaryAction!)}>{item.secondaryAction.label}</Button> : null}
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}
