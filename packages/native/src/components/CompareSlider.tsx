import { useMemo, useRef, useState } from "react";
import { PanResponder, StyleSheet, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { CompareSliderCoreProps, CompareSliderOrientation } from "@refy-design/web/contracts";
import { useRefy } from "../theme";

export type { CompareSliderOrientation };
export interface CompareSliderProps extends CompareSliderCoreProps, Omit<ViewProps, "children"> {}

const HANDLE = 44;
const STEP = 5;
const clamp = (n: number) => Math.min(100, Math.max(0, n));

/** Posição (0–100) de um ponto a `offset` do início de um quadro com `length` de tamanho. */
export function positionAt(offset: number, length: number) {
  return length > 0 ? Math.round(clamp((offset / length) * 100) * 10) / 10 : 50;
}

/** "Antes 60%, Depois 40%": o mesmo texto da web, com os rótulos do componente. */
export function compareValueText(before: string, position: number, after: string) {
  const shown = Math.round(clamp(position));
  return `${before} ${shown}%, ${after} ${100 - shown}%`;
}

/**
 * Antes e depois sobrepostos. O RN não tem `clip-path`: a camada "depois" fica numa caixa com
 * `overflow: hidden` que começa na divisória, e o conteúdo dentro dela mantém a largura do quadro.
 * Tocar move a divisória até o ponto; arrastar a acompanha. No leitor de tela é um ajustável.
 */
export function CompareSlider({ before, after, position: positionProp, defaultPosition = 50, onPositionChange, orientation = "horizontal", beforeLabel = "Antes", afterLabel = "Depois", showLabels = true, aspectRatio, label = "Antes e depois", style, ...rest }: CompareSliderProps) {
  const t = useRefy();
  const [inner, setInner] = useState(() => clamp(defaultPosition));
  const [box, setBox] = useState({ width: 0, height: 0 });
  const position = clamp(positionProp ?? inner);
  const vertical = orientation === "vertical";
  const live = useRef({ position, box, vertical, controlled: positionProp !== undefined, onPositionChange });
  live.current = { position, box, vertical, controlled: positionProp !== undefined, onPositionChange };

  const commit = (next: number) => {
    const value = Math.round(clamp(next) * 10) / 10;
    if (value === live.current.position) return;
    live.current.position = value;
    if (!live.current.controlled) setInner(value);
    live.current.onPositionChange?.(value);
  };
  const commitRef = useRef(commit);
  commitRef.current = commit;

  const responder = useMemo(() => {
    const start = { x: 0, y: 0 };
    let dragging = false;
    const at = (x: number, y: number) => {
      const { box: b, vertical: v } = live.current;
      return v ? positionAt(y, b.height) : positionAt(x, b.width);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      // Até o arraste começar no eixo da divisória, a rolagem da tela pode assumir o gesto.
      onPanResponderTerminationRequest: () => !dragging,
      onPanResponderGrant: (e) => { dragging = false; start.x = e.nativeEvent.locationX; start.y = e.nativeEvent.locationY; },
      onPanResponderMove: (_, g) => {
        const along = live.current.vertical ? g.dy : g.dx;
        const across = live.current.vertical ? g.dx : g.dy;
        if (!dragging && Math.abs(along) > 4 && Math.abs(along) > Math.abs(across)) dragging = true;
        if (dragging) commitRef.current(at(start.x + g.dx, start.y + g.dy));
      },
      onPanResponderRelease: (_, g) => {
        if (!dragging && Math.abs(g.dx) < 6 && Math.abs(g.dy) < 6) commitRef.current(at(start.x, start.y));
        dragging = false;
      },
      onPanResponderTerminate: () => { dragging = false; },
    });
  }, []);

  const cut = (position / 100) * (vertical ? box.height : box.width);
  const white = t.pick<string>("--legacy-white", "#ffffff");
  const black = t.pick<string>("--legacy-black", "#000000");
  const tag = (text: string, place: object, hidden: boolean) => (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[{ position: "absolute", paddingVertical: 4, paddingHorizontal: 8, borderRadius: t.pick<number>("--radius-pill", 999), backgroundColor: t.mix(black, 72, "transparent"), opacity: hidden ? 0 : 1 }, place]}>
      <Text style={{ color: white, fontSize: t.pick<number>("--text-xs", 12), ...t.font("--font-body", "--weight-semi") }}>{text}</Text>
    </View>
  );

  return (
    <View
      {...rest}
      onLayout={(e) => { setBox({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height }); rest.onLayout?.(e); }}
      style={[{ overflow: "hidden", borderRadius: t.pick<number>("--radius-md", 8), backgroundColor: t.pick<string>("--surface-2") }, aspectRatio ? { aspectRatio } : null, style]}
    >
      <View style={aspectRatio ? StyleSheet.absoluteFill : undefined}>{before}</View>
      <View pointerEvents="none" style={{ position: "absolute", overflow: "hidden", top: vertical ? cut : 0, left: vertical ? 0 : cut, right: 0, bottom: 0 }}>
        <View style={{ position: "absolute", width: box.width, height: box.height, top: vertical ? -cut : 0, left: vertical ? 0 : -cut }}>{after}</View>
      </View>
      {showLabels && tag(beforeLabel, { top: 12, left: 12 }, position < 12)}
      {showLabels && tag(afterLabel, vertical ? { bottom: 12, left: 12 } : { top: 12, right: 12 }, position > 88)}
      <View pointerEvents="none" style={[{ position: "absolute", backgroundColor: white }, vertical ? { left: 0, right: 0, top: cut - 1, height: 2 } : { top: 0, bottom: 0, left: cut - 1, width: 2 }]} />
      <View style={StyleSheet.absoluteFill} {...responder.panHandlers} />
      <View
        accessible
        pointerEvents="none"
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(position), text: compareValueText(beforeLabel, position, afterLabel) }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => commit(Math.round(position) + (event.nativeEvent.actionName === "increment" ? STEP : -STEP))}
        style={{
          position: "absolute", width: HANDLE, height: HANDLE, borderRadius: HANDLE / 2, alignItems: "center", justifyContent: "center", backgroundColor: white,
          left: vertical ? box.width / 2 - HANDLE / 2 : cut - HANDLE / 2, top: vertical ? cut - HANDLE / 2 : box.height / 2 - HANDLE / 2,
          shadowColor: black, shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3,
        }}
      >
        <Svg width={20} height={20} viewBox="0 0 24 24" style={vertical ? { transform: [{ rotate: "90deg" }] } : undefined}>
          <Path d="M9 6l-6 6 6 6M15 6l6 6-6 6" stroke={black} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      </View>
    </View>
  );
}
