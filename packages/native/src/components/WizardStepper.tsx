import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { WizardStep, WizardStepperCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { MIN_TOUCH } from "../primitives";

export type { WizardStep };
export interface WizardStepperProps extends WizardStepperCoreProps, Omit<ViewProps, "children"> {}

/** Largura de que cada etapa precisa para mostrar o nome em até duas linhas; abaixo dela, `auto` fica compacto (igual à web). */
const STEP_MIN_WIDTH = 96;

type StepState = "complete" | "current" | "future";

/**
 * Progresso navegável de wizard com uma única marca de progresso por layout:
 * etapas ligadas por segmentos quando cabem; "Etapa 4 de 7", nome, barra
 * segmentada, próxima etapa e lista de todas quando não cabem.
 */
export function WizardStepper({ steps, current, label = "Progresso", variant = "auto", allowFutureNavigation = false, onStepChange, onBack, backLabel = "Voltar à etapa anterior", style, onLayout, ...rest }: WizardStepperProps) {
  const t = useRefy();
  const [width, setWidth] = useState(0);
  const [listOpen, setListOpen] = useState(false);
  const total = steps.length;
  const currentIndex = Math.max(0, steps.findIndex((step) => step.id === current));
  const currentStep = steps[currentIndex];
  const nextStep = steps[currentIndex + 1];
  const wide = variant === "horizontal" || (variant === "auto" && width >= total * STEP_MIN_WIDTH);
  const narrowLabels = variant === "horizontal" && width > 0 && width < total * STEP_MIN_WIDTH;

  const primary = t.pick<string>("--primary");
  const line = t.pick<string>("--line");
  const lineStrong = t.pick<string>("--line-strong", "--line");
  const surface = t.pick<string>("--surface");
  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const ink3 = t.pick<string>("--ink-3");
  const xs = t.size("--text-xs", 12);
  const sm = t.size("--text-sm", 13);
  const mono = t.font(["--interface-detail-font", "--font-mono"], "--weight-semibold");

  const stateOf = (index: number): StepState => (index < currentIndex ? "complete" : index === currentIndex ? "current" : "future");
  const canOpen = (step: WizardStep, index: number) => !step.disabled && (allowFutureNavigation || index <= currentIndex);
  const statusText = (state: StepState, step: WizardStep) =>
    step.disabled && state === "future" ? "indisponível" : state === "complete" ? "concluída" : state === "current" ? "etapa atual" : "não iniciada";

  const marker = (state: StepState, step: WizardStep, index: number) => {
    const box = state === "current"
      ? { borderColor: primary, backgroundColor: primary }
      : state === "complete"
        ? { borderColor: primary, backgroundColor: t.pick<string>("--primary-soft", "--surface") }
        : { borderColor: lineStrong, backgroundColor: surface, borderStyle: step.disabled ? ("dashed" as const) : ("solid" as const) };
    const color = state === "current" ? t.pick<string>("--on-primary") : state === "complete" ? t.pick<string>("--primary-ink", "--primary") : step.disabled ? ink3 : ink2;
    return (
      <View style={[{ width: 28, height: 28, borderWidth: 2, borderRadius: 14, alignItems: "center", justifyContent: "center" }, box]}>
        {state === "complete"
          ? <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><Path d="m20 6-11 11-5-5" /></Svg>
          : <Text style={{ color, fontSize: xs, fontVariant: ["tabular-nums"], ...mono }}>{index + 1}</Text>}
      </View>
    );
  };

  const labelColor = (state: StepState, step: WizardStep) => (step.disabled && state === "future" ? ink3 : state === "future" ? ink2 : ink1);

  const back = onBack ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={backLabel}
      accessibilityState={{ disabled: currentIndex === 0 }}
      disabled={currentIndex === 0}
      onPress={onBack}
      hitSlop={8}
      style={({ pressed }) => ({ width: t.size("--icon-button-sm", 28), height: t.size("--icon-button-sm", 28), alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--control-radius", "--radius-sm", 6), opacity: currentIndex === 0 ? 0.45 : 1, backgroundColor: pressed ? t.mix(ink1, 9, "transparent") : "transparent" })}
    >
      <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={ink1} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><Path d="m15 18-6-6 6-6" /></Svg>
    </Pressable>
  ) : null;

  return (
    <View
      accessibilityLabel={label}
      onLayout={(e) => { setWidth(e.nativeEvent.layout.width); onLayout?.(e); }}
      {...rest}
      style={[{ width: "100%", gap: t.size("--space-3", 12) }, style]}
    >
      {wide ? (
        <>
          {(back || label !== "Progresso") && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: t.size("--space-2", 8) }}>
              {back}
              <Text style={{ color: ink2, fontSize: sm, ...t.font("--font-body", "--weight-medium") }}>{label}</Text>
            </View>
          )}
          <View style={{ flexDirection: "row" }}>
            {steps.map((step, index) => {
              const state = stateOf(index);
              const open = canOpen(step, index);
              const showLabel = !narrowLabels || state === "current";
              return (
                <Pressable
                  key={step.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${step.label}, ${statusText(state, step)}`}
                  accessibilityState={{ disabled: !open, selected: state === "current" }}
                  disabled={!open}
                  onPress={() => onStepChange?.(step.id)}
                  style={{ flex: 1, minWidth: 0, minHeight: MIN_TOUCH, alignItems: "center", gap: t.size("--space-2", 8), paddingHorizontal: t.size("--space-1", 4) }}
                >
                  {index > 0 && (
                    <View pointerEvents="none" style={{ position: "absolute", top: 13, left: "-50%", right: "50%", marginLeft: 18, marginRight: 18, height: 2, borderRadius: 1, backgroundColor: index - 1 < currentIndex ? primary : line }} />
                  )}
                  {marker(state, step, index)}
                  {showLabel && (
                    <Text numberOfLines={narrowLabels ? 1 : 2} style={{ textAlign: "center", color: labelColor(state, step), fontSize: xs, lineHeight: Math.round(xs * 1.3), ...t.font("--font-body", state === "current" ? "--weight-semibold" : "--weight-medium") }}>{step.label}</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        </>
      ) : (
        <>
          <View style={{ flexDirection: "row", alignItems: "center", gap: t.size("--space-2", 8) }}>
            {back}
            <View style={{ gap: 2, flexShrink: 1, minWidth: 0 }} accessible accessibilityLabel={`${label}: etapa ${Math.min(currentIndex + 1, total)} de ${total}, ${currentStep?.label ?? "Etapa"}`}>
              <Text style={{ color: ink2, fontSize: xs, fontVariant: ["tabular-nums"], ...t.font("--font-body", "--weight-medium") }}>Etapa {Math.min(currentIndex + 1, total)} de {total}</Text>
              <Text style={{ color: ink1, fontSize: t.size("--text-md", 15), ...t.font("--font-body", "--weight-semibold") }}>{currentStep?.label ?? "Etapa"}</Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {steps.map((step, index) => {
              const state = stateOf(index);
              return <View key={step.id} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: state === "complete" ? primary : state === "current" ? t.mix(primary, 45, line) : line }} />;
            })}
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: t.size("--space-3", 12) }}>
            <Text style={{ flexShrink: 1, color: ink2, fontSize: xs }}>{nextStep ? `Próxima: ${nextStep.label}` : "Última etapa"}</Text>
            {total > 1 && (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: listOpen }}
                onPress={() => setListOpen((open) => !open)}
                hitSlop={10}
                style={{ minHeight: 24, justifyContent: "center" }}
              >
                <Text style={{ color: t.pick<string>("--primary-ink", "--primary"), fontSize: xs, ...t.font("--font-body", "--weight-medium") }}>{listOpen ? "Fechar etapas" : "Todas as etapas"}</Text>
              </Pressable>
            )}
          </View>
          {listOpen && (
            <View style={{ gap: 2, padding: t.size("--space-2", 8), borderWidth: 1, borderColor: line, borderRadius: t.pick<number>("--radius-md", 8), backgroundColor: surface }}>
              {steps.map((step, index) => {
                const state = stateOf(index);
                const open = canOpen(step, index);
                return (
                  <Pressable
                    key={step.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${step.label}, ${statusText(state, step)}`}
                    accessibilityState={{ disabled: !open, selected: state === "current" }}
                    disabled={!open}
                    onPress={() => { setListOpen(false); onStepChange?.(step.id); }}
                    style={{ flexDirection: "row", alignItems: "center", gap: t.size("--space-3", 12), minHeight: MIN_TOUCH, paddingHorizontal: t.size("--space-2", 8), borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: state === "current" ? t.pick<string>("--surface-2", "--primary-soft") : "transparent" }}
                  >
                    {marker(state, step, index)}
                    <Text style={{ flexShrink: 1, color: labelColor(state, step), fontSize: sm, ...t.font("--font-body", state === "current" ? "--weight-semibold" : "--weight-medium") }}>{step.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </>
      )}
    </View>
  );
}
