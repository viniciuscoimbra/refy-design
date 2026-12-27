import { Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { BottomNavAction, BottomNavCoreProps, BottomNavItem, BottomNavPosition } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { useControllable } from "../hooks";
import { IconSlot } from "../icon";

export type { BottomNavAction, BottomNavItem, BottomNavPosition };
export interface BottomNavProps extends BottomNavCoreProps, Omit<ViewProps, "children"> {
  /** Só no nativo: espaço da área segura embaixo (barra de gestos). O Refy não depende de safe-area-context: o app passa o número. */
  bottomInset?: number;
}

/** "Mensagens, 3 novidades": rótulo e aviso, o mesmo texto da web em português. */
export function bottomNavItemLabel(item: BottomNavItem) {
  if (item.badgeLabel && item.badge) return `${item.label}, ${item.badgeLabel}`;
  if (item.badge === true) return `${item.label}, novidade`;
  if (typeof item.badge === "number" && item.badge > 0) return `${item.label}, ${item.badge} ${item.badge === 1 ? "novidade" : "novidades"}`;
  return item.label;
}

/**
 * Abas no rodapé do celular para a navegação principal (3 a 5 destinos). Cada destino é uma aba
 * com ícone e rótulo sempre visíveis; o atual fica selecionado e com a pílula atrás do ícone.
 * No nativo não há link: todo destino chama `onSelect`. A área segura vem de `bottomInset`.
 */
export function BottomNav({ items, value, defaultValue, onSelect, action, label = "Principal", max = 99, position = "sticky", bottomInset = 0, style, ...rest }: BottomNavProps) {
  const t = useRefy();
  const [current, setCurrent] = useControllable<string | undefined>(value, defaultValue, (next) => next !== undefined && onSelect?.(next));
  const surface = t.pick<string>("--bottom-nav-background", "--surface");
  const line = t.pick<string>("--bottom-nav-border", "--line");
  const inactive = t.pick<string>("--bottom-nav-item-color", "--ink-2");
  const active = t.pick<string>("--bottom-nav-item-active-color", "--primary-ink", "--primary");
  const indicator = t.pick<string>("--bottom-nav-indicator", "--primary-container");
  // O ícone ativo fica sobre o indicador: usa a cor do texto sobre ele, não --primary-ink (1,25:1 no refy claro).
  const indicatorInk = t.pick<string>("--bottom-nav-indicator-ink", "--on-primary-container");
  const badgeColor = t.pick<string>("--bottom-nav-badge", "--critical");
  const badgeInk = t.pick<string>("--bottom-nav-badge-ink", "--on-critical");
  const labelSize = t.pick<number>("--bottom-nav-label-size", "--text-2xs", 11);
  const iconSize = t.pick<number>("--bottom-nav-icon-size", 24);
  const height = t.pick<number>("--bottom-nav-height", 64);

  const cell = (item: BottomNavItem) => {
    const selected = item.id === current;
    const color = item.disabled ? t.pick<string>("--ink-3") : selected ? active : inactive;
    const count = typeof item.badge === "number" ? item.badge : 0;
    const dot = item.badge === true;
    return (
      <Pressable
        key={item.id}
        accessibilityRole="tab"
        accessibilityLabel={bottomNavItemLabel(item)}
        accessibilityState={{ selected, disabled: Boolean(item.disabled) }}
        disabled={item.disabled}
        onPress={() => setCurrent(item.id)}
        style={({ pressed }) => ({ flex: 1, minHeight: 48, minWidth: 44, alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 4, opacity: item.disabled ? 0.6 : pressed ? 0.7 : 1 })}
      >
        <View style={{ width: iconSize + 20, height: iconSize + 8, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundColor: selected ? indicator : "transparent" }}>
          <IconSlot size={iconSize} color={selected && !item.disabled ? indicatorInk : color}>{item.icon}</IconSlot>
          {(dot || count > 0) && (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{ position: "absolute", top: dot ? 4 : 0, left: (iconSize + 20) / 2 + 8, minWidth: dot ? 8 : 20, height: dot ? 8 : 20, paddingHorizontal: dot ? 0 : 4, borderRadius: 999, backgroundColor: badgeColor, borderWidth: 2, borderColor: surface, alignItems: "center", justifyContent: "center" }}
            >
              {!dot && <Text style={{ color: badgeInk, fontSize: 10, fontVariant: ["tabular-nums"], ...t.font("--font-body", "--weight-semi") }}>{count > max ? `${max}+` : String(count)}</Text>}
            </View>
          )}
        </View>
        <Text numberOfLines={1} style={{ color, fontSize: labelSize, ...t.font("--font-body", selected ? "--weight-semi" : "--weight-medium") }}>{item.label}</Text>
      </Pressable>
    );
  };

  const middle = Math.ceil(items.length / 2);
  const center = action && <CenterAction key="__action" action={action} />;

  return (
    <View
      {...rest}
      accessibilityRole="tabbar"
      accessibilityLabel={label}
      style={[
        { flexDirection: "row", alignItems: "stretch", minHeight: height + bottomInset, paddingBottom: bottomInset, paddingHorizontal: 4, backgroundColor: surface, borderTopWidth: 1, borderTopColor: line },
        position === "static" ? null : { position: "absolute", left: 0, right: 0, bottom: 0 },
        style,
      ]}
    >
      {action ? [...items.slice(0, middle).map(cell), center, ...items.slice(middle).map(cell)] : items.map(cell)}
    </View>
  );
}

function CenterAction({ action }: { action: BottomNavAction }) {
  const t = useRefy();
  const size = t.pick<number>("--bottom-nav-action-size", 56);
  const ink = t.pick<string>("--on-primary");
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action.label}
        onPress={action.onSelect}
        style={({ pressed }) => ({
          width: size, height: size, marginTop: -20, borderRadius: size / 2, alignItems: "center", justifyContent: "center",
          backgroundColor: t.pick<string>("--primary"), borderWidth: 4, borderColor: t.pick<string>("--bottom-nav-background", "--surface"),
          transform: [{ scale: pressed ? 0.96 : 1 }],
        })}
      >
        <IconSlot size={24} color={ink}>{action.icon}</IconSlot>
      </Pressable>
    </View>
  );
}
