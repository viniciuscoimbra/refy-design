import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { MaskedValueCoreProps, MaskedValueGroupCoreProps, MaskedValueSize } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { hitSlopFor } from "../primitives";
import { formatMaskedValue } from "./maskedFormat";

export type { MaskedValueSize };
export { formatMaskedValue };

export interface MaskedValueProps extends MaskedValueCoreProps, Omit<ViewProps, "children"> {
  /** Só no nativo: idioma da formatação (Intl.NumberFormat). Os textos são fixos em português. Padrão "pt-BR". */
  locale?: string;
}
export interface MaskedValueGroupProps extends MaskedValueGroupCoreProps, Omit<ViewProps, "children"> {}

/** Estado de um MaskedValueGroup, para desenhar o próprio controle com `useMaskedValueGroup`. */
export interface MaskedValueGroupState {
  visible: boolean;
  setVisible: (visible: boolean) => void;
}

const GroupContext = createContext<MaskedValueGroupState | null>(null);

/** Estado do MaskedValueGroup mais próximo, ou `null` fora de um grupo. */
export function useMaskedValueGroup() {
  return useContext(GroupContext);
}

/** "Mostrar saldo": o mesmo nome fixo do botão de olho da web em português. */
export const maskedValueToggleLabel = (label: string) => `Mostrar ${label}`;

function EyeButton({ label, visible, onToggle, size }: { label: string; visible: boolean; onToggle: () => void; size: MaskedValueSize }) {
  const t = useRefy();
  const box = size === "lg" ? 36 : 28;
  const icon = size === "lg" ? 22 : 18;
  const ink = t.pick<string>(visible ? "--ink-1" : "--ink-2");
  return (
    <Pressable
      accessibilityRole="togglebutton"
      accessibilityLabel={maskedValueToggleLabel(label)}
      accessibilityState={{ checked: visible }}
      hitSlop={hitSlopFor(box, box)}
      onPress={onToggle}
      style={({ pressed }) => ({ width: box, height: box, alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" })}
    >
      <Svg width={icon} height={icon} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
        <Circle cx={12} cy={12} r={3} />
        {visible ? null : <Path d="M4 4l16 16" />}
      </Svg>
    </Pressable>
  );
}

/** Botão de copiar: o app copia em `onCopy` (React Native não traz área de transferência). */
function CopyButton({ label, size, onCopy }: { label: string; size: MaskedValueSize; onCopy: () => void }) {
  const t = useRefy();
  const [done, setDone] = useState(false);
  const box = size === "lg" ? 36 : 28;
  const icon = size === "lg" ? 22 : 18;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={done ? "Copiado" : `Copiar ${label}`}
      hitSlop={hitSlopFor(box, box)}
      onPress={() => { onCopy(); setDone(true); setTimeout(() => setDone(false), 2000); }}
      style={({ pressed }) => ({ width: box, height: box, alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" })}
    >
      <Svg width={icon} height={icon} viewBox="0 0 24 24" fill="none" stroke={t.pick<string>("--ink-2")} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        {done ? <Path d="m5 12 5 5L20 7" /> : <><Rect x={9} y={9} width={11} height={11} rx={2} /><Path d="M5 15V5a2 2 0 0 1 2-2h8" /></>}
      </Svg>
    </Pressable>
  );
}

/**
 * Valor sensível com botão de olho. Oculto, mostra a máscara ("R$ ••••") e o leitor de tela ouve
 * "Valor oculto"; o valor não é desenhado. O olho é `togglebutton` com `checked` e nome fixo
 * ("Mostrar saldo"). A largura não pula: duas sombras invisíveis (algarismos zerados e a máscara)
 * reservam a largura do maior estado, em dígitos tabulares.
 */
export function MaskedValue({
  value, currency, formatOptions, label, visible: visibleProp, defaultVisible = false, onVisibleChange, mask, toggle, size = "md", copyable = false, onCopy,
  locale = "pt-BR", style, ...rest
}: MaskedValueProps) {
  const t = useRefy();
  const group = useContext(GroupContext);
  const [inner, setInner] = useState(defaultVisible);
  const visible = group ? group.visible : visibleProp ?? inner;
  const showToggle = toggle ?? !group;
  const formatted = useMemo(() => formatMaskedValue(value, locale, currency, formatOptions, mask), [value, locale, currency, formatOptions, mask]);
  const flip = () => {
    const next = !visible;
    if (group) group.setVisible(next);
    else if (visibleProp === undefined) setInner(next);
    onVisibleChange?.(next);
  };
  const fontSize = size === "lg" ? t.pick<number>("--text-h3", 28) : size === "sm" ? t.pick<number>("--text-sm", 13) : t.pick<number>("--text-md", 15);
  const weight = size === "lg" ? "--weight-semi" : size === "sm" ? "--weight-regular" : "--weight-medium";
  const text = { fontSize, fontVariant: ["tabular-nums" as const], ...t.font("--font-body", weight) };
  const ghost = { ...text, height: 0, opacity: 0 };
  return (
    <View {...rest} style={[{ flexDirection: "row", alignItems: "center", gap: 4 }, style]}>
      <View accessible accessibilityLabel={visible ? formatted.text : "Valor oculto"}>
        {visible ? (
          <Text numberOfLines={1} style={{ ...text, color: t.pick<string>("--ink-1") }}>{formatted.text}</Text>
        ) : (
          <Text numberOfLines={1} style={{ ...text, letterSpacing: fontSize * 0.04, color: t.pick<string>("--ink-2") }}>{formatted.mask}</Text>
        )}
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
          <Text numberOfLines={1} style={ghost}>{formatted.ghost}</Text>
          <Text numberOfLines={1} style={{ ...ghost, letterSpacing: fontSize * 0.04 }}>{formatted.mask}</Text>
        </View>
      </View>
      {showToggle ? <EyeButton label={label} visible={visible} onToggle={flip} size={size} /> : null}
      {copyable && onCopy ? <CopyButton label={label} size={size} onCopy={() => onCopy(formatted.text)} /> : null}
    </View>
  );
}

/**
 * Um botão de olho que oculta e mostra todos os MaskedValue de dentro de uma vez. Cada valor do
 * grupo segue o grupo e não tem botão próprio.
 */
export function MaskedValueGroup({ label, visible: visibleProp, defaultVisible = false, onVisibleChange, togglePlacement = "start", children, style, ...rest }: MaskedValueGroupProps) {
  const [inner, setInner] = useState(defaultVisible);
  const visible = visibleProp ?? inner;
  const setVisible = useCallback((next: boolean) => {
    if (visibleProp === undefined) setInner(next);
    onVisibleChange?.(next);
  }, [visibleProp, onVisibleChange]);
  const state = useMemo(() => ({ visible, setVisible }), [visible, setVisible]);
  const button = <EyeButton label={label} visible={visible} onToggle={() => setVisible(!visible)} size="md" />;
  return (
    <GroupContext.Provider value={state}>
      <View {...rest} style={[{ gap: 8, alignItems: "flex-start" }, style]}>
        {togglePlacement === "start" ? button : null}
        {children}
        {togglePlacement === "end" ? button : null}
      </View>
    </GroupContext.Provider>
  );
}
