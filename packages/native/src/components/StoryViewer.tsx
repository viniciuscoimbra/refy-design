import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AccessibilityInfo, Image, Modal as RNModal, Pressable, ScrollView, Text, View } from "react-native";
import type { GestureResponderEvent, ViewProps } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";
import type { StoryItem, StoryItemType, StoryRingCoreProps, StoryRingSize, StoryUser, StoryViewerCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, hitSlopFor } from "../primitives";
import { useReducedMotion } from "../hooks";

export type { StoryItem, StoryItemType, StoryRingSize, StoryUser };

/** Segundos de uma foto sem `duration`; o mesmo valor da web. */
export const DEFAULT_STORY_DURATION = 5;
const HOLD_MS = 250;
const SWIPE_CLOSE = 80;
const TICK_MS = 50;

/** Itens que a pessoa ainda não viu; nenhum quando o usuário todo está visto. */
export function unseenCount(user: StoryUser) {
  return user.seen ? 0 : user.items.filter((item) => !item.seen).length;
}

/** "Ver stories de Ana, 3 novos": o mesmo texto da web em português. */
export function storyRingLabel(user: StoryUser) {
  const n = unseenCount(user);
  return n > 0 ? `Ver stories de ${user.name}, ${n} ${n === 1 ? "novo" : "novos"}` : `Ver stories de ${user.name}`;
}

function initialsOf(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

const Glyph = ({ d, color, fill = false }: { d: string; color: string; fill?: boolean }) => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill={fill ? color : "none"} stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <Path d={d} />
  </Svg>
);

export interface StoryRingProps extends StoryRingCoreProps, Omit<ViewProps, "children"> {}

/**
 * Fileira de anéis com rolagem lateral. Cada pessoa é um botão "Ver stories de Ana, 3 novos"; o anel
 * tem o gradiente da marca enquanto há item novo e fica cinza quando tudo foi visto.
 */
export function StoryRing({ users, onSelect, size = "md", label = "Stories", style, ...rest }: StoryRingProps) {
  const t = useRefy();
  const box = size === "sm" ? 56 : size === "lg" ? 84 : 68;
  const start = t.pick<string>("--brand-primary-container", "--primary");
  const end = t.pick<string>("--brand-inverse-primary", "--primary");
  const seenColor = t.pick<string>("--line-strong", "--line");
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="list"
      accessibilityLabel={label}
      {...rest}
      style={[{ flexGrow: 0 }, style]}
      contentContainerStyle={{ gap: 12, paddingHorizontal: 4, paddingVertical: 4 }}
    >
      {users.map((user) => {
        const fresh = unseenCount(user) > 0;
        const inner = box - 12;
        return (
          <Pressable
            key={user.id}
            accessibilityRole="button"
            accessibilityLabel={storyRingLabel(user)}
            onPress={() => onSelect?.(user.id)}
            style={({ pressed }) => ({ width: box + 8, minHeight: box, alignItems: "center", gap: 4, opacity: pressed ? 0.8 : 1 })}
          >
            <View style={{ width: box, height: box, alignItems: "center", justifyContent: "center" }}>
              <Svg width={box} height={box} style={{ position: "absolute", top: 0, left: 0 }}>
                <Defs>
                  <LinearGradient id={`refy-story-${user.id}`} x1="0" y1="0" x2="1" y2="1">
                    <Stop offset="0" stopColor={start} />
                    <Stop offset="1" stopColor={end} />
                  </LinearGradient>
                </Defs>
                <Circle cx={box / 2} cy={box / 2} r={box / 2 - 1.5} stroke={fresh ? `url(#refy-story-${user.id})` : seenColor} strokeWidth={3} fill="none" />
              </Svg>
              <View style={{ width: inner, height: inner, borderRadius: inner / 2, overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: t.pick<string>("--surface-2", "--surface") }}>
                {user.avatar ? (
                  <Image source={{ uri: user.avatar }} accessibilityIgnoresInvertColors style={{ width: inner, height: inner }} resizeMode="cover" />
                ) : (
                  <Text style={baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-2", weight: "--weight-semi" })}>{initialsOf(user.name)}</Text>
                )}
              </View>
            </View>
            <Text numberOfLines={1} style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-1" })}>{user.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export interface StoryViewerProps extends StoryViewerCoreProps, Omit<ViewProps, "children"> {
  /**
   * Só no nativo: desenha o vídeo de um item (expo-video, react-native-video). Chame `onDuration` com os
   * segundos quando souber e `onEnd` no fim; respeite `paused`. Sem ela, o item de vídeo mostra o `alt`
   * sobre fundo escuro e dura `duration` (padrão 5 s): o refy não traz player nativo.
   */
  renderVideo?: (item: StoryItem, state: { paused: boolean; onEnd: () => void; onDuration: (seconds: number) => void }) => ReactNode;
}

/**
 * Stories em tela cheia (Modal do RN). Barras por item, avanço automático, toque na metade esquerda
 * volta e na direita avança, segurar pausa, deslizar para baixo fecha; botões de pausar, anterior,
 * próximo e fechar para quem não usa gesto. Com movimento reduzido abre pausado e sem fade.
 */
export function StoryViewer({ users, open, startUserId, onOpenChange, onSeen, renderVideo, style, ...rest }: StoryViewerProps) {
  const t = useRefy();
  const reduced = useReducedMotion(t.pick("--motion-reduced", 0) === 1);
  const [userIndex, setUserIndex] = useState(0);
  const [itemIndex, setItemIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [ready, setReady] = useState(false);
  const [videoLength, setVideoLength] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const press = useRef<{ x: number; y: number; held: boolean; timer: ReturnType<typeof setTimeout> } | null>(null);

  const close = useCallback(() => onOpenChange?.(false), [onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const start = Math.max(0, users.findIndex((u) => u.id === startUserId));
    const firstNew = users[start]?.seen ? -1 : (users[start]?.items.findIndex((item) => !item.seen) ?? -1);
    setUserIndex(start);
    setItemIndex(Math.max(0, firstNew));
    setElapsed(0);
    setReady(false);
    setVideoLength(null);
    setPaused(reduced);
    setHolding(false);
    // Abrir depende só de `open`; marcar como visto (novo `users`) não reinicia.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const user = users[userIndex];
  const item = user?.items[itemIndex];
  const custom = item?.type === "video" && renderVideo;
  const duration = custom && videoLength ? videoLength : (item?.duration ?? DEFAULT_STORY_DURATION) * 1000;
  const stopped = paused || holding;

  const go = useCallback((u: number, i: number) => {
    setUserIndex(u);
    setItemIndex(i);
    setElapsed(0);
    setReady(false);
    setVideoLength(null);
  }, []);
  const next = useCallback(() => {
    if (!user) return;
    if (itemIndex < user.items.length - 1) go(userIndex, itemIndex + 1);
    else if (userIndex < users.length - 1) go(userIndex + 1, 0);
    else close();
  }, [user, itemIndex, userIndex, users.length, go, close]);
  const previous = useCallback(() => {
    if (itemIndex > 0) go(userIndex, itemIndex - 1);
    else if (userIndex > 0) go(userIndex - 1, 0);
    else setElapsed(0);
  }, [itemIndex, userIndex, go]);

  useEffect(() => {
    if (!open || !user || !item) return;
    onSeen?.(user.id, item.id);
    AccessibilityInfo.announceForAccessibility?.(`${user.name}, story ${itemIndex + 1} de ${user.items.length}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user?.id, item?.id]);

  // Foto (e vídeo sem player): o relógio conta com a mídia pronta e sem pausa. Vídeo com player conta pelo onEnd.
  const counts = open && item && !stopped && (item.type === "image" ? ready : !custom);
  useEffect(() => {
    if (!counts) return;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      // O delta sai antes do updater: em lote, todos os updaters leriam o último `last`.
      const delta = now - last;
      last = now;
      setElapsed((value) => value + delta);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [counts, item]);
  useEffect(() => {
    if (open && item && !custom && elapsed >= duration) next();
  }, [open, item, custom, elapsed, duration, next]);

  if (!open || !user || !item) return null;

  const white = t.pick<string>("--legacy-white", "#ffffff");
  const black = t.pick<string>("--story-viewer-background", "--legacy-black", "#000000");
  const veil = t.mix(black, 35, "transparent");
  const control = (labelText: string, d: string, onPress: () => void, extra: object = {}, fillIcon = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={labelText}
      onPress={onPress}
      hitSlop={hitSlopFor(40, 40)}
      {...extra}
      style={({ pressed }) => ({ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: pressed ? t.mix(black, 60, "transparent") : veil })}
    >
      <Glyph d={d} color={white} fill={fillIcon} />
    </Pressable>
  );

  const endPress = () => {
    if (press.current) clearTimeout(press.current.timer);
    press.current = null;
    setHolding(false);
  };
  const onGrant = (event: GestureResponderEvent) => {
    const current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY, held: false, timer: setTimeout(() => { current.held = true; setHolding(true); }, HOLD_MS) };
    press.current = current;
  };
  const onRelease = (event: GestureResponderEvent) => {
    const current = press.current;
    if (!current) return;
    const dx = event.nativeEvent.pageX - current.x;
    const dy = event.nativeEvent.pageY - current.y;
    const held = current.held;
    endPress();
    if (dy > SWIPE_CLOSE && dy > Math.abs(dx)) return close();
    if (held) return;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : previous();
    if (event.nativeEvent.locationX < width / 2) previous();
    else next();
  };

  const progress = Math.min(1, duration > 0 ? elapsed / duration : 0);
  const media =
    item.type === "image" ? (
      <Image
        key={`${user.id}/${item.id}`}
        source={{ uri: item.src }}
        accessibilityLabel={item.alt}
        accessibilityIgnoresInvertColors
        onLoad={() => setReady(true)}
        onError={() => setReady(true)}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
      />
    ) : custom ? (
      renderVideo(item, { paused: stopped, onEnd: next, onDuration: (seconds) => setVideoLength(seconds * 1000) })
    ) : (
      <View accessible accessibilityLabel={item.alt} style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <Text style={{ ...baseText(t, { size: t.pick<number>("--text-base", 14), weight: "--weight-medium" }), color: white, textAlign: "center" }}>{item.alt}</Text>
      </View>
    );

  return (
    <RNModal visible animationType={reduced ? "none" : "fade"} onRequestClose={close} statusBarTranslucent supportedOrientations={["portrait", "landscape"]}>
      <View accessibilityViewIsModal accessibilityLabel={`Stories de ${user.name}`} {...rest} style={[{ flex: 1, backgroundColor: black }, style]}>
        <View
          testID="story-stage"
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onResponderGrant={onGrant}
          onResponderRelease={onRelease}
          onResponderTerminate={endPress}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        >
          {media}
        </View>
        <View pointerEvents="box-none" style={{ paddingTop: 48, paddingHorizontal: 8, gap: 8, experimental_backgroundImage: `linear-gradient(to bottom, ${t.mix(black, 55, "transparent")}, transparent)` }}>
          <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ flexDirection: "row", gap: 4 }}>
            {user.items.map((entry, index) => (
              <View key={entry.id} style={{ flex: 1, height: 3, borderRadius: 2, overflow: "hidden", backgroundColor: t.mix(white, 40, "transparent") }}>
                <View style={{ height: 3, width: `${(index < itemIndex ? 1 : index > itemIndex ? 0 : progress) * 100}%`, backgroundColor: white }} />
              </View>
            ))}
          </View>
          <View pointerEvents="box-none" style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingBottom: 24 }}>
            <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: t.mix(white, 20, "transparent") }}>
                {user.avatar ? <Image source={{ uri: user.avatar }} style={{ width: 32, height: 32 }} /> : <Text style={{ color: white, fontSize: 12 }}>{initialsOf(user.name)}</Text>}
              </View>
              <Text numberOfLines={1} style={{ ...baseText(t, { size: t.pick<number>("--text-sm", 13), weight: "--weight-semi" }), color: white, flexShrink: 1 }}>{user.name}</Text>
            </View>
            {control("Pausar", paused ? "M7 4.5v15l12-7.5z" : "M8 5v14M16 5v14", () => setPaused((v) => !v), { accessibilityRole: "togglebutton", accessibilityState: { checked: paused } }, paused)}
            {control("Fechar stories", "M18 6 6 18M6 6l12 12", close)}
          </View>
        </View>
        <View pointerEvents="box-none" style={{ position: "absolute", top: "50%", left: 8, right: 8, marginTop: -20, flexDirection: "row", justifyContent: "space-between" }}>
          {control("Story anterior", "m15 18-6-6 6-6", previous)}
          {control("Próximo story", "m9 18 6-6-6-6", next)}
        </View>
      </View>
    </RNModal>
  );
}
