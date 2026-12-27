import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, AppState, Easing, PanResponder, Pressable, Text, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { CoverflowCoreProps, CoverflowItem } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { useReducedMotion } from "../hooks";
import { useIconStyle } from "../icon";
import { renderText } from "../primitives";
import { IconButton } from "./IconButton";

export type { CoverflowItem };
export interface CoverflowProps<T extends CoverflowItem = CoverflowItem> extends CoverflowCoreProps<T> {
  style?: StyleProp<ViewStyle>;
}

/** Índice depois de arrastar `dx` pt com cartões de `stride` pt, preso à lista. Mesma conta da web. */
export function coverflowTarget(index: number, dx: number, stride: number, count: number) {
  if (!stride || !count) return index;
  return Math.max(0, Math.min(count - 1, index - Math.round(dx / stride)));
}

function PauseGlyph({ paused }: { paused: boolean }) {
  const { size, color } = useIconStyle();
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}><Path d={paused ? "M8 5.5v13l10.5-6.5z" : "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"} /></Svg>;
}

function Arrow({ left }: { left: boolean }) {
  const { size, color } = useIconStyle();
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}><Path d={left ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} /></Svg>;
}

const AUTOPLAY_INTERVAL = 5000;
const AUTOPLAY_MIN = 2000;
const AUTOPLAY_MAX = 2_147_483_647;

/** Destino do arrasto no loop: até metade do círculo para cada lado, e um passo com dois itens. Volta índice sem dar a volta; quem chama dá. */
export function coverflowLoopTarget(index: number, dx: number, stride: number, count: number) {
  if (!stride || count < 2) return index;
  const half = Math.max(1, Math.floor((count - 1) / 2));
  return index - Math.max(-half, Math.min(half, Math.round(dx / stride)));
}

/**
 * Posição do item em relação ao selecionado, em passos. No loop, a volta do círculo mais perto do
 * centro; no empate (número par de itens) o item fica do lado de onde a navegação veio, como na web.
 */
export function coverflowPosition(index: number, currentIndex: number, count: number, loop: boolean, direction = 0) {
  const linear = index - currentIndex;
  if (!loop || count < 2) return linear;
  const turns = -linear / count;
  const tie = Math.abs(turns - Math.floor(turns) - 0.5) < 1e-9;
  return linear + count * (tie && direction > 0 ? Math.floor(turns) : Math.round(turns)) || 0;
}

type TouchEventLike = { nativeEvent: { identifier?: string | number; changedTouches?: { identifier?: string | number }[] } };
// O React Native entrega um evento por toque que mudou, no alvo desse toque, com `identifier` dele;
// `changedTouches` traz os toques que mudaram no mesmo lote em qualquer lugar da tela, inclusive fora
// do carrossel, e um dedo de fora que entrasse por ali nunca sairia da conta.
// Na entrada conta só o dedo do evento. Na saída sai também todo dedo do lote: os de fora nunca
// entraram na conta, e dois dedos de dentro que saem juntos não podem deixar um preso.
const touchIds = (e: TouchEventLike, each: (id: string) => void) => {
  if (e.nativeEvent.identifier !== undefined) return each(String(e.nativeEvent.identifier));
  e.nativeEvent.changedTouches?.forEach((t) => each(String(t.identifier)));
};
const endedIds = (e: TouchEventLike, each: (id: string) => void) => {
  if (e.nativeEvent.identifier !== undefined) each(String(e.nativeEvent.identifier));
  e.nativeEvent.changedTouches?.forEach((t) => each(String(t.identifier)));
};


/**
 * Navegação por conteúdo visual: toque, arrasto lateral ou setas. Finita por padrão; `loop` dá a
 * volta e `autoplay` avança sozinho, com botão de pausa.
 */
export function Coverflow<T extends CoverflowItem>({ items, renderItem, selectedId, defaultSelectedId, onSelectionChange, onActivate, label = "Explorar conteúdos", disabled = false, emptyContent = "Nenhum conteúdo disponível.", itemWidth = 256, loop = false, autoplay = false, style }: CoverflowProps<T>) {
  const t = useRefy();
  const reduced = useReducedMotion(t.pick("--motion-reduced", 0) === 1);
  const [internalId, setInternalId] = useState(defaultSelectedId);
  const [width, setWidth] = useState(0);
  const requested = selectedId ?? internalId;
  const currentIndex = Math.max(0, items.findIndex((item) => item.id === requested));
  const current = items[currentIndex];
  const count = items.length;
  const fingers = useRef(new Set<string>());
  const circular = loop && count > 1;
  const space4 = t.size("--space-4", 16);
  const cardWidth = Math.max(0, Math.min(itemWidth, width - t.size("--space-8", 32) * 2));
  const stride = cardWidth + space4;
  const pad = (width - cardWidth) / 2;
  const shift = useRef(new Animated.Value(0)).current;
  const drag = useRef(new Animated.Value(0)).current;
  const state = useRef({ currentIndex, stride, count, disabled, circular });
  state.current = { currentIndex, stride, count, disabled, circular };
  // Lado de onde a navegação veio: decide o empate do círculo com número par de itens.
  const direction = useRef(0);
  // Lado do arrasto em curso. Com número par de itens, o cartão do meio do círculo pode ficar dos dois
  // lados; durante o arrasto ele fica do lado que o dedo revela, senão com dois itens entrava pelo
  // lado errado.
  const [dragSide, setDragSide] = useState(0);

  const select = (index: number) => {
    if (disabled || !count) return;
    if (index !== currentIndex) direction.current = Math.sign(index - currentIndex);
    const item = items[circular ? ((index % count) + count) % count : Math.max(0, Math.min(count - 1, index))];
    if (item.id !== current?.id) {
      if (selectedId === undefined) setInternalId(item.id);
      onSelectionChange?.(item.id);
    }
  };
  const selectRef = useRef(select);
  selectRef.current = select;

  // No loop a trilha fica parada e cada cartão anda até a sua posição no círculo. Quem troca de
  // lado (mais de um passo) salta sem animação, para não cruzar a fila.
  const duration = reduced ? 0 : t.pick<number>("--motion-context-duration", "--duration-base", 240);
  const places = useRef(new Map<string, { value: Animated.Value; position: number; stride: number }>()).current;
  const placeOf = (item: T, index: number) => {
    const position = coverflowPosition(index, currentIndex, count, circular, dragSide || direction.current);
    let place = places.get(item.id);
    if (!place) {
      place = { value: new Animated.Value((position - index) * stride), position, stride };
      places.set(item.id, place);
    }
    return { place, position };
  };
  useEffect(() => {
    if (!circular) return;
    const runs: Animated.CompositeAnimation[] = [];
    items.forEach((item, index) => {
      const { place, position } = placeOf(item, index);
      const target = (position - index) * stride;
      if (Math.abs(position - place.position) > 1 || place.stride !== stride || !duration) place.value.setValue(target);
      else runs.push(Animated.timing(place.value, { toValue: target, duration, easing: Easing.bezier(...t.easing("--motion-ease-enter")), useNativeDriver: true }));
      place.position = position;
      place.stride = stride;
    });
    const all = Animated.parallel(runs);
    all.start();
    return () => all.stop();
  });

  useEffect(() => {
    const run = Animated.timing(shift, { toValue: circular ? 0 : -currentIndex * stride, duration: reduced ? 0 : t.pick<number>("--motion-context-duration", "--duration-base", 240), easing: Easing.bezier(...t.easing("--motion-ease-enter")), useNativeDriver: true });
    run.start();
    return () => run.stop();
  }, [currentIndex, stride, reduced, shift, t, circular]);

  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => !state.current.disabled && Math.abs(g.dx) >= 8 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderMove: (_, g) => {
      const { currentIndex: i, stride: s, count: n, circular: c } = state.current;
      // No loop o arrasto vai até metade do círculo para cada lado, onde ainda há cartão; com dois
      // itens, um passo para cada lado.
      const half = Math.max(1, Math.floor((n - 1) / 2)) * s;
      drag.setValue(c ? Math.max(-half, Math.min(half, g.dx)) : Math.max(-(n - 1 - i) * s, Math.min(i * s, g.dx)));
      if (c && g.dx) setDragSide(g.dx > 0 ? 1 : -1);
    },
    onPanResponderGrant: () => setPressing(true),
    onPanResponderRelease: (_, g) => {
      const { currentIndex: i, stride: s, count: n, circular: c } = state.current;
      drag.setValue(0);
      // Outro dedo ainda na seta segura a pausa até sair também.
      if (!fingers.current.size) setPressing(false);
      setDragSide(0);
      selectRef.current(c ? coverflowLoopTarget(i, g.dx, s, n) : coverflowTarget(i, g.dx, s, n));
    },
    onPanResponderTerminate: () => {
      drag.setValue(0);
      if (!fingers.current.size) setPressing(false);
      setDragSide(0);
    },
  })).current;

  // Autoplay: o mesmo combinado da web. Pausa com o dedo na tela, com o app em segundo plano, com o
  // leitor de tela ligado (o equivalente do foco dentro) e quando `disabled`; nunca com movimento reduzido.
  const [userPaused, setUserPaused] = useState(false);
  const [pressing, setPressing] = useState(false);
  const [active, setActive] = useState(AppState.currentState !== "background");
  const [screenReader, setScreenReader] = useState(false);
  // Ouvintes ligados sempre: ligar o autoplay depois de voltar ao app começa do estado certo.
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isScreenReaderEnabled().then((on) => alive && setScreenReader(on));
    const reader = AccessibilityInfo.addEventListener("screenReaderChanged", setScreenReader);
    const app = AppState.addEventListener("change", (next) => setActive(next === "active"));
    return () => {
      alive = false;
      reader.remove();
      app.remove();
    };
  }, []);
  const requestedInterval = typeof autoplay === "object" ? autoplay.interval : undefined;
  const interval = Math.min(AUTOPLAY_MAX, Math.max(AUTOPLAY_MIN, typeof requestedInterval === "number" && Number.isFinite(requestedInterval) ? requestedInterval : AUTOPLAY_INTERVAL));
  const autoplayOn = Boolean(autoplay) && !reduced && count > 1;
  const running = autoplayOn && !userPaused && !pressing && active && !screenReader && !disabled && (circular || currentIndex < count - 1);
  const identity = items.map((item) => item.id).join("\u0000");
  // Um timer por item: navegar à mão recomeça a contagem.
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => selectRef.current(state.current.currentIndex + 1), interval);
    return () => clearTimeout(timer);
  }, [running, currentIndex, interval, identity]);

  const ink3 = t.pick<string>("--ink-3");
  const sm = t.pick<number>("--text-sm", 14);
  const radius = t.pick<number>("--radius-default", 6);
  return (
    <View
      accessibilityRole="none"
      accessibilityLabel={label}
      // Qualquer toque no carrossel, inclusive nas setas, segura o autoplay até soltar.
      // Sempre ligado, para desligar o autoplay no meio de um toque não deixar o estado preso. Conta
      // só os dedos que começaram aqui: `touches` inclui os de fora do carrossel e prendia a pausa.
      onTouchStart={(e) => { touchIds(e, (id) => fingers.current.add(id)); setPressing(true); }}
      onTouchEnd={(e) => { endedIds(e, (id) => fingers.current.delete(id)); if (!fingers.current.size) setPressing(false); }}
      onTouchCancel={() => { fingers.current.clear(); setPressing(false); }}
      style={[{ gap: t.size("--space-3", 12) }, style]}
    >
      {current ? (
        <>
          <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ overflow: "hidden", paddingVertical: t.size("--space-5", 20) }} {...pan.panHandlers}>
            <Animated.View style={{ flexDirection: "row", alignItems: "stretch", gap: space4, paddingHorizontal: pad, opacity: width ? 1 : 0, transform: [{ translateX: Animated.add(shift, drag) }] }}>
              {items.map((item, index) => {
                const selected = index === currentIndex;
                const { place, position } = placeOf(item, index);
                const distance = Math.min(2, Math.abs(position));
                const side = Math.sign(position);
                const tilt = reduced ? [] : [{ perspective: 900 }, { rotateY: `${side * -12}deg` }, { scale: 1 - distance * 0.04 }];
                return (
                  <Animated.View key={item.id} style={{ width: cardWidth, transform: circular ? [{ translateX: place.value }, ...tilt] : tilt }}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={item.label}
                      accessibilityState={{ selected, disabled }}
                      disabled={disabled}
                      onPress={() => (selected ? onActivate?.(item) : select(index))}
                      style={({ pressed }) => ({
                        flex: 1,
                        minHeight: 44,
                        alignItems: "center",
                        justifyContent: "center",
                        padding: space4,
                        borderRadius: radius,
                        borderWidth: t.pick<number>("--surface-border-width", 1),
                        borderColor: selected ? t.pick<string>("--primary") : t.pick<string>("--line"),
                        backgroundColor: selected ? t.pick<string>("--primary-soft", "--surface-2") : t.pick<string>("--surface"),
                        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
                      })}
                    >
                      {renderText(renderItem(item, { selected, index }), { textAlign: "center", color: selected ? t.pick<string>("--primary-ink", "--ink-1") : t.pick<string>("--ink-1"), fontSize: sm, ...t.font("--font-body", "--weight-medium") })}
                    </Pressable>
                  </Animated.View>
                );
              })}
            </Animated.View>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: t.size("--space-3", 12) }}>
            <IconButton accessibilityLabel="Conteúdo anterior" icon={<Arrow left />} disabled={disabled || count < 2 || (!circular && currentIndex === 0)} onPress={() => select(currentIndex - 1)} />
            <Text accessibilityLiveRegion="polite" style={{ flexShrink: 1, textAlign: "center", color: ink3, fontSize: sm, ...t.font("--font-body", "--weight-regular") }}>{`${currentIndex + 1} de ${items.length} · ${current.label}`}</Text>
            <IconButton accessibilityLabel="Próximo conteúdo" icon={<Arrow left={false} />} disabled={disabled || count < 2 || (!circular && currentIndex === count - 1)} onPress={() => select(currentIndex + 1)} />
            {autoplayOn && (
              <IconButton
                accessibilityLabel="Pausar avanço automático"
                accessibilityState={{ disabled, checked: userPaused }}
                icon={<PauseGlyph paused={userPaused} />}
                disabled={disabled}
                onPress={() => setUserPaused((paused) => !paused)}
              />
            )}
          </View>
        </>
      ) : (
        <View accessibilityLiveRegion="polite" style={{ padding: t.size("--space-5", 20) }}>{renderText(emptyContent, { color: ink3, fontSize: sm, ...t.font("--font-body", "--weight-regular") })}</View>
      )}
    </View>
  );
}
