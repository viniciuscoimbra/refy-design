import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, findNodeHandle, Linking, Pressable, ScrollView, Text, View } from "react-native";
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ViewProps } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import type { LessonPathCoreProps, LessonStep, LessonStepKind, LessonStepStatus, LessonUnit } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { MIN_TOUCH } from "../primitives";

export type { LessonStep, LessonStepKind, LessonStepStatus, LessonUnit };
export interface LessonPathProps extends LessonPathCoreProps, Omit<ViewProps, "children"> {}

/** Deslocamento de cada passo na trilha em zigue-zague (igual à web). */
const ZIGZAG = [0, 1, 2, 1, 0, -1, -2, -1];
const KINDS: Record<LessonStepKind, string> = { lesson: "Lição", practice: "Prática", story: "História", test: "Teste" };
const STATUSES: Record<LessonStepStatus, string> = { done: "concluída", current: "atual", available: "disponível", locked: "bloqueada" };
const ICON: Record<LessonStepKind | "done" | "locked", string> = {
  lesson: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5",
  practice: "M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4",
  story: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
  test: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4",
  done: "M5 12.5l4.5 4.5L19 7.5",
  locked: "M8 11V8a4 4 0 0 1 8 0v3",
};

/**
 * Trilha de curso em unidades e passos, com a API da web. No celular o componente é a própria área
 * de rolagem: o botão "voltar para onde parei" aparece quando o passo atual sai da tela e rola até ele.
 */
export function LessonPath({ units, current, onStepSelect, layout = "path", label = "Trilha do curso", resumeLabel = "Voltar para onde parei", style, ...rest }: LessonPathProps) {
  const t = useRefy();
  const scroll = useRef<ScrollView>(null);
  // A posição de um passo no conteúdo é a da unidade, mais a da lista dentro dela, mais a do passo na
  // lista: o RN mede cada um em relação ao pai. Tudo fica em refs, guardado por id, e o estado só muda
  // quando o botão de voltar aparece, some ou troca de direção, não a cada evento de rolagem.
  const unitY = useRef<Record<string, number>>({});
  const listY = useRef<Record<string, number>>({});
  const stepY = useRef<Record<string, { unit: string; y: number }>>({});
  const viewport = useRef({ y: 0, h: 0 });
  const currentNode = useRef<View>(null);
  const focusOnArrive = useRef(false);
  const [away, setAway] = useState<"above" | "below" | null>(null);
  // O atual só vale para um passo que existe e não está bloqueado (igual à web).
  const allSteps = units.flatMap((unit) => unit.steps);
  const wanted = current ?? allSteps.find((step) => step.status === "current")?.id;
  const currentId = allSteps.some((step) => step.id === wanted && step.status !== "locked") ? wanted : undefined;
  const currentY = () => {
    const step = currentId ? stepY.current[currentId] : undefined;
    return step ? (unitY.current[step.unit] ?? 0) + (listY.current[step.unit] ?? 0) + step.y : null;
  };

  const primary = t.pick<string>("--primary");
  const primarySoft = t.pick<string>("--primary-soft");
  const primaryInk = t.pick<string>("--primary-ink", "--primary");
  const onPrimary = t.pick<string>("--on-primary");
  const surface = t.pick<string>("--surface");
  const surface2 = t.pick<string>("--surface-2");
  const lineStrong = t.pick<string>("--line-strong", "--line");
  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const node = t.pick<number>("--lesson-path-node-size", layout === "list" ? 44 : 64);
  const zig = t.pick<number>("--lesson-path-zigzag", 44);
  const sm = t.size("--text-sm", 14);
  const xs = t.size("--text-xs", 12);

  const update = useCallback(() => {
    const y = currentY();
    const { y: top, h } = viewport.current;
    const next = y == null || h === 0 ? null : y + node < top ? "above" : y > top + h ? "below" : null;
    setAway((prev) => (prev === next ? prev : next));
    // Ao chegar pelo botão de voltar, o foco do leitor de tela vai para o passo atual.
    if (next === null && focusOnArrive.current) {
      focusOnArrive.current = false;
      const handle = currentNode.current ? findNodeHandle(currentNode.current) : null;
      if (handle) AccessibilityInfo.setAccessibilityFocus(handle);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, node]);
  useEffect(update, [update, units]);

  const resume = () => {
    const y = currentY();
    if (y == null) return;
    focusOnArrive.current = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) =>
      scroll.current?.scrollTo({ y: Math.max(0, y - viewport.current.h / 2 + node / 2), animated: !reduce }),
    );
  };

  return (
    <View {...rest} style={[{ flex: 1 }, style]}>
      <ScrollView
        ref={scroll}
        accessibilityLabel={label}
        scrollEventThrottle={32}
        onLayout={(e: LayoutChangeEvent) => { viewport.current.h = e.nativeEvent.layout.height; update(); }}
        onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => { viewport.current.y = e.nativeEvent.contentOffset.y; update(); }}
        contentContainerStyle={{ gap: t.pick<number>("--lesson-path-unit-gap", "--space-8", 32), paddingBottom: MIN_TOUCH + 32 }}
      >
        {units.map((unit) => {
          return (
            <View key={unit.id} onLayout={(e) => { unitY.current[unit.id] = e.nativeEvent.layout.y; update(); }} style={{ gap: t.pick<number>("--space-5", 20) }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: t.pick<number>("--radius-md", 10), backgroundColor: primary }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text accessibilityRole="header" style={{ color: onPrimary, fontSize: t.size("--text-md", 16), ...t.font("--font-body", "--weight-semibold") }}>{unit.title}</Text>
                  {unit.description ? <Text style={{ color: onPrimary, fontSize: sm }}>{unit.description}</Text> : null}
                </View>
                {unit.action ? (
                  <Pressable
                    accessibilityRole={unit.action.href ? "link" : "button"}
                    onPress={unit.action.onPress ?? (unit.action.href ? () => void Linking.openURL(unit.action!.href!) : undefined)}
                    style={{ minHeight: MIN_TOUCH, paddingHorizontal: 12, justifyContent: "center", borderWidth: 1, borderColor: onPrimary, borderRadius: 999 }}
                  >
                    <Text style={{ color: onPrimary, fontSize: sm, ...t.font("--font-body", "--weight-semibold") }}>{unit.action.label}</Text>
                  </Pressable>
                ) : null}
              </View>
              <View accessibilityRole="list" onLayout={(e) => { listY.current[unit.id] = e.nativeEvent.layout.y; update(); }} style={{ gap: 16 }}>
                {unit.steps.map((step, index) => {
                  const isCurrent = step.id === currentId;
                  // Bloqueado vale mais que o atual: passo bloqueado não abre, mesmo se `current` apontar para ele.
                  const locked = step.status === "locked";
                  const status: LessonStepStatus = locked ? "locked" : isCurrent ? "current" : step.status === "current" ? "available" : step.status;
                  const colors =
                    status === "done" ? { bg: primary, border: primary, fg: onPrimary }
                    : status === "current" ? { bg: primarySoft, border: primary, fg: primaryInk }
                    : locked ? { bg: surface2, border: lineStrong, fg: ink2 }
                    : { bg: surface, border: lineStrong, fg: ink1 };
                  const icon = status === "done" ? "done" : locked ? "locked" : step.kind;
                  const name = `${KINDS[step.kind]} ${index + 1} de ${unit.steps.length}, ${STATUSES[status]}: ${step.label}${step.level ? `, ${step.level}` : ""}`;
                  const list = layout === "list";
                  return (
                    <View
                      key={step.id}
                      onLayout={(e) => { stepY.current[step.id] = { unit: unit.id, y: e.nativeEvent.layout.y }; if (isCurrent) update(); }}
                      style={list
                        ? { flexDirection: "row", alignItems: "center", gap: 12 }
                        : { alignItems: "center", gap: 4, transform: [{ translateX: ZIGZAG[index % ZIGZAG.length] * zig }] }}
                    >
                      <Pressable
                        ref={isCurrent ? currentNode : undefined}
                        accessibilityRole="button"
                        accessibilityLabel={name}
                        accessibilityState={{ disabled: locked, selected: isCurrent && !locked }}
                        disabled={locked}
                        onPress={() => onStepSelect?.(step, unit)}
                        style={{
                          width: node, height: node, borderRadius: node / 2, alignItems: "center", justifyContent: "center",
                          borderWidth: 2, borderStyle: locked ? "dashed" : "solid", borderColor: colors.border, backgroundColor: colors.bg,
                          ...(isCurrent ? { shadowColor: primarySoft, shadowOpacity: 1, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } } : null),
                        }}
                      >
                        <Svg width={node * 0.45} height={node * 0.45} viewBox="0 0 24 24" fill="none" stroke={colors.fg} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                          {icon === "locked" ? <Rect x={5} y={11} width={14} height={10} rx={2} /> : null}
                          <Path d={ICON[icon]} />
                        </Svg>
                      </Pressable>
                      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ alignItems: list ? "flex-start" : "center", maxWidth: list ? undefined : 120 }}>
                        <Text style={{ color: ink1, fontSize: sm, textAlign: list ? "left" : "center", ...t.font("--font-body", "--weight-medium") }}>{step.label}</Text>
                        {list ? <Text style={{ color: ink2, fontSize: xs }}>{STATUSES[status]}{step.level ? ` · ${step.level}` : ""}</Text> : null}
                        {!list && isCurrent ? <Text style={{ color: primaryInk, fontSize: xs, ...t.font("--font-body", "--weight-semibold") }}>Continuar</Text> : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
      {away ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={resumeLabel}
          onPress={resume}
          // Redondo e no canto inicial, como na web: no meio da trilha cobria o nome dos passos.
          style={{ position: "absolute", bottom: 16, start: 16, width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 999, backgroundColor: primary }}
        >
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={onPrimary} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <Path d={away === "above" ? "M12 19V5M6 11l6-6 6 6" : "M12 5v14M6 13l6 6 6-6"} />
          </Svg>
        </Pressable>
      ) : null}
    </View>
  );
}
