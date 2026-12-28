import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, BackHandler, Easing, Modal as RNModal, PanResponder, Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import type { LayoutChangeEvent, StyleProp, ViewStyle } from "react-native";
import Svg, { Line } from "react-native-svg";
import type { DrawerCoreProps, DrawerDetent, DrawerSide } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { useReducedMotion } from "../hooks";
import { useIconStyle } from "../icon";
import { renderText } from "../primitives";
import { IconButton } from "./IconButton";
import { ofScreen } from "../fraction";

export type { DrawerDetent, DrawerSide };

// Os mesmos textos da web em português (src/lib/messages/pt.ts, drawer).
const HEIGHT_NAME = { peek: "pequena", medium: "média", large: "grande" } as const;
const FRACTION = { medium: 0.5, large: 0.92 } as const;
function detentPx(detent: DrawerDetent, peek: number, screen: number) {
  if (detent === "peek") return peek;
  return ofScreen(typeof detent === "number" ? detent : FRACTION[detent as "medium" | "large"], screen);
}
export interface DrawerProps extends DrawerCoreProps {
  /** Largura do painel lateral em pt. Padrão `--drawer-width` (320), até 90% da tela. */
  width?: number;
  /**
   * Só no nativo: margens seguras do aparelho (entalhe, barra de gestos), vindas de
   * react-native-safe-area-context no app. O pacote não traz essa dependência.
   */
  insets?: { top?: number; bottom?: number; left?: number; right?: number };
  style?: StyleProp<ViewStyle>;
}

function Close() {
  const { size, color } = useIconStyle();
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round"><Line x1={6} y1={6} x2={18} y2={18} /><Line x1={18} y1={6} x2={6} y2={18} /></Svg>;
}

/**
 * Painel que desliza da lateral, de baixo ou ocupa a tela. Fecha no ✕, no toque no fundo, no
 * voltar do Android e, no painel de baixo, ao arrastar o topo para baixo. Com `detents`, o painel de
 * baixo para em alturas e a alça troca de altura. Com `modal={false}` ele fica na árvore do app, fora
 * de um Modal do React Native, e a tela de trás continua recebendo toques.
 */
export function Drawer({ open, modal = true, onOpenChange, side = "right", title, footer, width, children, hideClose, detents, detent, onDetentChange, peekHeight = 120, dismissible = true, insets = {}, style }: DrawerProps) {
  const t = useRefy();
  const reduced = useReducedMotion(t.pick("--motion-reduced", 0) === 1);
  const screen = useWindowDimensions();
  const [present, setPresent] = useState(open);
  const progress = useRef(new Animated.Value(open ? 1 : 0)).current;
  const drag = useRef(new Animated.Value(0)).current;
  const close = () => onOpenChange(false);
  const stops = side === "bottom" && detents?.length ? detents : undefined;
  const [ownDetent, setOwnDetent] = useState<DrawerDetent | undefined>(undefined);
  const current = stops ? (detent !== undefined && stops.includes(detent) ? detent : ownDetent !== undefined && stops.includes(ownDetent) ? ownDetent : stops[0]) : undefined;
  // Alça, título e rodapé medidos: a altura "peek" nunca esconde o rodapé, como na web.
  const [parts, setParts] = useState<{ handle: number; head: number; foot: number }>({ handle: 0, head: 0, foot: 0 });
  const measure = (key: "handle" | "head" | "foot") => (event: LayoutChangeEvent) => {
    const value = Math.ceil(event.nativeEvent.layout.height);
    setParts((old) => (old[key] === value ? old : { ...old, [key]: value }));
  };
  const bodyPadding = t.pick<number>("--drawer-body-padding", "--space-4", 16) * 2;
  const peek = Math.max(peekHeight, stops ? parts.handle + parts.head + parts.foot + bodyPadding + 1 : 0);
  const targetHeight = current !== undefined ? detentPx(current, peek, screen.height) : 0;
  // A altura anima com o driver de JS (o nativo não anima height); o deslize de entrada continua no nativo.
  const height = useRef(new Animated.Value(targetHeight)).current;
  const heightNow = useRef(targetHeight);
  useEffect(() => {
    if (current === undefined) return;
    heightNow.current = targetHeight;
    if (reduced) height.setValue(targetHeight);
    else Animated.timing(height, { toValue: targetHeight, duration: t.pick<number>("--motion-orientation-duration", 240), easing: Easing.bezier(...t.easing("--motion-ease-enter")), useNativeDriver: false }).start();
  }, [current, targetHeight, reduced, height, t]);
  const choose = (next: DrawerDetent) => {
    if (detent === undefined) setOwnDetent(next);
    if (next !== current) onDetentChange?.(next);
  };
  const sheet = useRef({ stops, current, choose, dismissible, peek, screen: screen.height });
  sheet.current = { stops, current, choose, dismissible, peek, screen: screen.height };
  const sorted = stops ? [...stops].sort((a, b) => detentPx(a, peek, screen.height) - detentPx(b, peek, screen.height)) : [];
  const atMax = current !== undefined && current === sorted[sorted.length - 1];
  const name = (d: DrawerDetent) => (typeof d === "number" ? `${Math.round(d * 100)}% da tela` : HEIGHT_NAME[d as "peek" | "medium" | "large"]);
  const cycle = () => { if (stops && current !== undefined) choose(stops[(stops.indexOf(current) + 1) % stops.length]); };
  useEffect(() => {
    if (modal || !open) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => { onOpenChangeRef.current(false); return true; });
    return () => sub.remove();
  }, [modal, open]);

  useEffect(() => {
    if (open) { setPresent(true); drag.setValue(0); }
    const run = Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: reduced ? 0 : t.pick<number>(open ? "--motion-orientation-duration" : "--motion-orientation-exit-duration", open ? 240 : 160),
      easing: Easing.bezier(...t.easing(open ? "--motion-ease-enter" : "--motion-ease-exit")),
      useNativeDriver: true,
    });
    run.start(({ finished }) => { if (finished && !open) setPresent(false); });
    return () => run.stop();
  }, [open, reduced, progress, drag, t]);
  useEffect(() => { if (open && typeof title === "string") AccessibilityInfo.announceForAccessibility(title); }, [open, title]);

  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => (sheet.current.stops ? Math.abs(g.dy) > 6 : g.dy > 6) && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (_, g) => {
      const { stops: list, peek, screen: h } = sheet.current;
      if (!list) { drag.setValue(Math.max(0, g.dy)); return; }
      const max = Math.max(...list.map((d) => detentPx(d, peek, h)));
      height.setValue(Math.min(Math.max(heightNow.current - g.dy, 0), max));
    },
    onPanResponderRelease: (_, g) => {
      const { stops: list, peek, screen: h, dismissible: canClose, choose: pick, current: now } = sheet.current;
      if (!list) {
        if (g.dy > 80 || g.vy > 0.8) onOpenChangeRef.current(false);
        else Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start();
        return;
      }
      // Arremesso rápido projeta a altura uns 200 ms à frente, como na web.
      const projected = heightNow.current - g.dy - (Math.abs(g.vy) > 0.5 ? g.vy * 200 : 0);
      const ordered = [...list].sort((a, b) => detentPx(a, peek, h) - detentPx(b, peek, h));
      if (canClose && projected < detentPx(ordered[0], peek, h) * 0.5) { onOpenChangeRef.current(false); return; }
      const next = ordered.reduce((a, b) => (Math.abs(detentPx(b, peek, h) - projected) < Math.abs(detentPx(a, peek, h) - projected) ? b : a));
      if (next === now) Animated.timing(height, { toValue: heightNow.current, duration: 160, useNativeDriver: false }).start();
      else pick(next);
    },
  })).current;
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  if (!present) return null;
  const line = t.pick<string>("--line", "--surface-container-high");
  const lineSoft = t.pick<string>("--line-soft", "--surface-container-high");
  const radius = t.pick<number>("--drawer-radius", side === "bottom" ? 20 : 0);
  const panelW = Math.min(width ?? t.pick<number>("--drawer-width", 320), ofScreen(0.9, screen.width));
  const h5 = t.size("--text-h5", 18);
  const bottom = side === "bottom";
  const lateral = side === "left" || side === "right";

  const placement: ViewStyle = lateral
    ? { position: "absolute", top: 0, bottom: 0, [side]: 0, width: panelW, paddingTop: insets.top ?? 0, paddingBottom: insets.bottom ?? 0, ...(side === "left" ? { borderRightWidth: 1, borderRightColor: line, borderTopRightRadius: radius, borderBottomRightRadius: radius } : { borderLeftWidth: 1, borderLeftColor: line, borderTopLeftRadius: radius, borderBottomLeftRadius: radius }) }
    : bottom
      ? { position: "absolute", left: 0, right: 0, bottom: 0, ...(stops ? {} : { maxHeight: screen.height * 0.85 }), paddingBottom: insets.bottom ?? 0, borderTopWidth: 1, borderTopColor: line, borderTopLeftRadius: radius, borderTopRightRadius: radius, boxShadow: t.pick<string>("--elev-5", "") || undefined }
      : { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, paddingTop: insets.top ?? 0, paddingBottom: insets.bottom ?? 0 };
  const travel = lateral ? (side === "left" ? -panelW : panelW) : bottom ? screen.height : t.size("--space-3", 12);
  const transform = lateral
    ? [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [travel, 0] }) }]
    : [{ translateY: Animated.add(progress.interpolate({ inputRange: [0, 1], outputRange: [travel, 0] }), drag) }];

  const grabBar = <View style={{ width: 36, height: 4, borderRadius: t.pick<number>("--radius-sm", 4), backgroundColor: line }} />;
  const content = (
    <>
      {bottom && (stops && stops.length > 1 ? (
        <Pressable {...pan.panHandlers} onLayout={measure("handle")} accessibilityRole="button" accessibilityLabel={`Altura do painel: ${name(current!)}`} onPress={cycle} hitSlop={8} style={{ paddingTop: 12, paddingBottom: 8, alignItems: "center", minHeight: 24 }}>{grabBar}</Pressable>
      ) : <View {...pan.panHandlers} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ paddingTop: 12, paddingBottom: 4, alignItems: "center" }}>{grabBar}</View>)}
      {(title != null || !hideClose) && (
        <View {...(bottom ? pan.panHandlers : {})} onLayout={measure("head")} style={{ flexDirection: "row", alignItems: "center", gap: t.size("--space-3", 12), paddingTop: bottom ? 12 : 20, paddingBottom: bottom ? t.size("--space-2", 8) : 20, paddingHorizontal: t.size("--space-4", 16), borderBottomWidth: bottom ? 0 : 1, borderBottomColor: lineSoft }}>
          <View accessibilityRole="header" style={{ flex: 1, minWidth: 0 }}>
            {title != null ? renderText(title, { color: t.pick<string>("--ink-1", "--on-surface"), fontSize: h5, letterSpacing: -0.01 * h5, ...t.font("--font-headline", "--weight-bold") }) : null}
          </View>
          {!hideClose && <IconButton size="sm" accessibilityLabel="Fechar" icon={<Close />} onPress={close} />}
        </View>
      )}
      {/* Abaixo da altura máxima o gesto no corpo aumenta a folha; na máxima a lista rola. */}
      <View {...(stops && !atMax ? pan.panHandlers : {})} style={{ flexShrink: 1, flexGrow: stops ? 1 : bottom ? 0 : 1 }}>
        <ScrollView scrollEnabled={!stops || atMax} style={{ flexShrink: 1, flexGrow: bottom && !stops ? 0 : 1 }} contentContainerStyle={{ padding: t.pick<number>("--drawer-body-padding", "--space-4", 16) }} keyboardShouldPersistTaps="handled">
          {renderText(children, { color: t.pick<string>("--ink-2", "--on-surface-variant"), fontSize: t.size("--text-sm", 13), lineHeight: Math.round(t.size("--text-sm", 13) * 1.55), ...t.font("--font-body", "--weight-regular") })}
        </ScrollView>
      </View>
      {footer != null && <View onLayout={measure("foot")} style={{ paddingVertical: t.size("--space-4", 16), paddingHorizontal: t.size("--space-4", 16), borderTopWidth: 1, borderTopColor: lineSoft }}>{footer}</View>}
    </>
  );
  const panel = (
    <Animated.View
      accessibilityViewIsModal={modal}
      accessibilityLabel={typeof title === "string" ? title : title ? undefined : "Painel"}
      onAccessibilityEscape={close}
      pointerEvents={open ? "auto" : "none"}
      style={[placement, { flexDirection: "column", backgroundColor: t.pick<string>("--drawer-surface", "--surface", "--surface-container"), opacity: side === "full" ? progress : 1, transform }, style]}
    >
      {/* Com alturas, a altura fica numa View de dentro: o deslize usa o driver nativo, e ele não anima height. */}
      {stops ? <Animated.View style={{ height, flexDirection: "column" }}>{content}</Animated.View> : content}
    </Animated.View>
  );

  // Sem modal, o painel fica na árvore do app (o Modal do React Native seguraria os toques da tela de trás).
  if (!modal) return <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}>{panel}</View>;
  return (
    <RNModal transparent visible animationType="none" statusBarTranslucent onRequestClose={close}>
      <Animated.View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, opacity: progress }}>
        <Pressable accessible={false} importantForAccessibility="no" onPress={open ? close : undefined} style={{ flex: 1, backgroundColor: t.pick<string>("--legacy-modal-scrim") }} />
      </Animated.View>
      {panel}
    </RNModal>
  );
}
