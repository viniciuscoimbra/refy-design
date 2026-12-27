import { forwardRef, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ActivityIndicator, Animated, Easing, Pressable, Text } from "react-native";
import type { PressableProps, StyleProp, TextStyle, View as ViewType } from "react-native";
import type { ButtonCoreProps, ButtonProgressEffect, ButtonSize, ButtonStatus, ButtonVariant } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import type { RefyContext } from "../theme";
import { useReducedMotion } from "../hooks";
import { fill, hitSlopFor } from "../primitives";
import { GlassFill, useMaterial } from "../material";
import { IconSlot } from "../icon";

export type { ButtonProgressEffect, ButtonSize, ButtonStatus, ButtonVariant };
export interface ButtonProps extends ButtonCoreProps, Omit<PressableProps, "children" | "style"> {
  children?: ReactNode;
  style?: PressableProps["style"];
  /** Só no nativo: estilo do rótulo, para composições como o botão do Google. */
  labelStyle?: StyleProp<TextStyle>;
}

type State = "rest" | "pressed";
// Cadeias de Button.module.css. No toque não há hover: "pressed" soma :hover e :active,
// que é o que o desktop mostra durante o clique.
function colors(t: RefyContext, variant: ButtonVariant, state: State, field = false) {
  const base = variantColors(t, variant, state);
  if (!field) return base;
  // .btn.field (Button.module.css): no repouso vence a variante, menos o link, que vem depois no CSS
  // com o mesmo peso. No aperto, borda e texto do hover do campo vencem tudo; o fundo fica o da
  // variante (o campo não define fundo no hover).
  const p = (...c: (string | number)[]) => t.pick<string>(...c);
  if (state === "pressed") return { bg: base.bg, fg: p("--ink-2"), border: p("--button-field-border-hover", "--line-strong", "--line") };
  if (variant === "link") return base;
  return { bg: p("--button-field-background", "--surface-2"), fg: p("--button-field-foreground", "--ink-3"), border: p("--button-field-border", "--line") };
}

function variantColors(t: RefyContext, variant: ButtonVariant, state: State) {
  const p = (...c: (string | number)[]) => t.pick<string>(...c);
  const pressed = state === "pressed";
  switch (variant) {
    case "primary":
      return {
        bg: pressed ? p("--button-primary-background-active", "--primary-container") : p("--button-primary-background", "--primary"),
        fg: pressed ? p("--button-primary-foreground-active", "--on-primary-container") : p("--button-primary-foreground", "--on-primary"),
        border: p("--button-primary-border", "transparent"),
      };
    case "secondary":
      return {
        bg: pressed ? p("--button-secondary-background-active", t.mix(p("--ink-1"), 8, p("--surface"))) : p("--button-secondary-background", "--surface"),
        fg: p("--button-secondary-foreground", "--ink-1"),
        border: pressed ? p("--button-secondary-border-hover", "--legacy-line-strong") : p("--button-secondary-border", "--legacy-line"),
      };
    case "ghost":
      return {
        bg: pressed ? p("--button-ghost-background-active", t.mix(p("--ink-1"), 10, "transparent")) : p("--button-ghost-background", "transparent"),
        fg: pressed ? p("--button-ghost-foreground-hover", "--ink-1") : p("--button-ghost-foreground", "--ink-2"),
        border: "transparent",
      };
    case "link":
      return {
        bg: "transparent",
        fg: pressed ? p("--button-link-foreground-active", "--ink-1") : p("--button-link-foreground", "--primary-ink"),
        border: "transparent",
      };
    case "danger":
      return {
        bg: pressed ? p("--button-danger-background-active", t.mix(p("--critical"), 16, p("--surface"))) : p("--button-danger-background", "--surface"),
        fg: p("--button-danger-foreground", "--critical"),
        border: pressed ? p("--button-danger-border-hover", "--legacy-danger-line-hover") : p("--button-danger-border", "--legacy-danger-line"),
      };
  }
}

function Progress({ effect, color, reduced }: { effect: ButtonProgressEffect; color: string; reduced: boolean }) {
  const progress = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) return progress.setValue(1);
    const run = Animated.timing(progress, { toValue: 1, duration: 3500, easing: Easing.linear, useNativeDriver: true });
    run.start();
    return () => run.stop();
  }, [progress, reduced]);
  const vertical = effect === "fill-vertical";
  const fill = effect === "fill-horizontal" || vertical;
  // transformOrigin no RN 0.73+; espelha transform-origin left/bottom do CSS.
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        { position: "absolute", left: 0, right: 0, backgroundColor: color },
        fill ? { top: 0, bottom: 0, opacity: 0.22 } : { top: 0, height: 3 },
        { transformOrigin: vertical ? "bottom" : "left", transform: [vertical ? { scaleY: progress } : { scaleX: progress }] },
      ]}
    />
  );
}

/** Botão base do Refy. Mesmo contrato do web; `onPress` no lugar de `onClick`. */
export const Button = forwardRef<ViewType, ButtonProps>(function Button(
  { variant = "secondary", appearance = "default", interactionState, size = "md", leadingIcon, trailingIcon, loading = false, status = "idle", progressEffect = "spinner", loadingLabel, block = false, disabled, children, style, labelStyle, accessibilityLabel, ...rest },
  ref,
) {
  const t = useRefy();
  const reduced = useReducedMotion(t.pick("--motion-reduced", 0) === 1);
  const current: ButtonStatus = loading ? "loading" : status;
  const isLoading = current === "loading";
  const feedback = current === "success" || current === "error";
  const height = size === "md" ? t.pick<number>("--button-height-md", 34) : t.pick<number>("--button-height-sm", 28);
  const paddingHorizontal = size === "md" ? t.pick<number>("--button-padding-md", 14) : t.pick<number>("--button-padding-sm", 10);
  const fontSize = size === "md" ? t.pick<number>("--control-font-size", "--text-sm") : t.pick<number>("--control-font-size-sm", "--text-xs");
  const effect: ButtonProgressEffect = ["spinner", "fill-horizontal", "fill-vertical"].includes(progressEffect) ? progressEffect : "top-line";
  const inactive = Boolean(disabled) || isLoading;
  const label = isLoading ? (loadingLabel ?? children) : children;
  // Vidro (web: Button.tsx): todos menos o ghost; primário e perigo tingem com a própria cor.
  const field = appearance === "field";
  const glass = useMaterial() === "glass" && variant !== "ghost" && variant !== "link" && !field;
  const radius = t.pick<number>("--button-radius", "--radius-default");
  // Onde o dedo pousou: a luz e o clarão do vidro nascem ali (LIGHT e GLOW do motor da web).
  const [touch, setTouch] = useState<{ x: number; y: number } | null>(null);
  // Na web o anfitrião inteiro (vidro e conteúdo) incha até 8% com a mola do aperto (omega 16,
  // zeta 0,6), no máximo 6 px por lado. Aqui o vidro incha no shader e o conteúdo acompanha com a
  // mesma mola.
  const swell = useRef(new Animated.Value(1)).current;
  const width = useRef(0);
  const swellTo = (on: boolean) => {
    if (!glass || reduced) return;
    const most = Math.min(1.08, 1 + 12 / Math.max(width.current, 1));
    Animated.spring(swell, { toValue: on ? most : 1, stiffness: 256, damping: 19.2, mass: 1, useNativeDriver: true }).start();
  };
  useEffect(() => {
    if (interactionState === "pressed") swell.setValue(glass && !reduced ? Math.min(1.08, 1 + 12 / Math.max(width.current, 1)) : 1);
  }, [interactionState, glass, reduced, swell]);
  const onPressIn: PressableProps["onPressIn"] = (e) => {
    if (glass) setTouch({ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY });
    swellTo(true);
    rest.onPressIn?.(e);
  };
  const onPressOut: PressableProps["onPressOut"] = (e) => {
    swellTo(false);
    rest.onPressOut?.(e);
  };
  const onLayout: PressableProps["onLayout"] = (e) => {
    width.current = e.nativeEvent.layout.width;
    rest.onLayout?.(e);
  };
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (typeof label === "string" ? label : undefined)}
      accessibilityState={{ disabled: inactive, busy: isLoading }}
      disabled={inactive}
      hitSlop={hitSlopFor(height)}
      {...rest}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onLayout={onLayout}
      style={(state) => {
        const pressed = !inactive && (state.pressed || interactionState === "pressed");
        const c = colors(t, variant, pressed ? "pressed" : "rest", field);
        const fb = current === "success" ? { bg: t.pick<string>("--good"), fg: t.pick<string>("--on-good") } : current === "error" ? { bg: t.pick<string>("--critical"), fg: t.pick<string>("--on-critical") } : null;
        const shadow = variant === "ghost" || variant === "link" ? undefined : t.pick<string>(...(variant === "primary" ? ["--button-primary-shadow", "--legacy-button-shadow"] : ["--control-shadow"]), "none");
        return [
          {
            ...(variant === "link" ? { height: undefined, minHeight: 0, paddingHorizontal: 0 } : { height, paddingHorizontal }), borderRadius: radius, borderWidth: glass ? 0 : t.pick<number>("--button-border-width", 1),
            borderColor: c.border, ...(glass && !fb ? {} : fill(fb?.bg ?? c.bg)), overflow: glass ? ("visible" as const) : ("hidden" as const),
            flexDirection: "row" as const, alignItems: "center" as const, justifyContent: field ? ("flex-start" as const) : ("center" as const), gap: t.pick<number>("--space-2"),
            alignSelf: block ? ("stretch" as const) : ("flex-start" as const),
            opacity: disabled ? t.pick<number>("--control-disabled-opacity", 0.55) : 1,
            boxShadow: !glass && shadow && shadow !== "none" ? shadow : undefined,
            // O vidro incha no toque com a mola dele (GlassFill); o sólido encolhe.
            transform: pressed && !reduced && !glass ? [{ scale: t.pick<number>("--motion-pressed-scale", 0.97) }] : undefined,
          },
          typeof style === "function" ? style(state) : style,
        ];
      }}
    >
      {(state) => {
        const pressed = !inactive && (state.pressed || interactionState === "pressed");
        const c = colors(t, variant, pressed ? "pressed" : "rest", field);
        const fg = current === "success" ? t.pick<string>("--on-good") : current === "error" ? t.pick<string>("--on-critical") : c.fg;
        const text = { color: fg, fontSize, ...t.font("--font-body", field ? t.pick<number>("--button-field-weight", "--weight-regular") : t.pick<number>("--control-font-weight", "--weight-semi")) };
        // Mesmo tamanho que o CSS da web impõe ao svg do ícone; a cor acompanha o rótulo.
        const iconSize = t.pick<number>("--control-icon-size-sm", 14);
        const content = (
          <>
            {isLoading && effect === "spinner" && <ActivityIndicator size="small" color={fg} style={{ transform: [{ scale: 0.7 }], opacity: 0.85 }} />}
            {!isLoading && !feedback && leadingIcon ? <IconSlot size={iconSize} color={fg}>{leadingIcon}</IconSlot> : null}
            {feedback && <Text accessibilityElementsHidden importantForAccessibility="no" style={{ color: fg, fontSize: 16, lineHeight: 16 }}>{current === "success" ? "✓" : "×"}</Text>}
            {label != null && label !== false && (typeof label === "string" || typeof label === "number" ? <Text numberOfLines={1} style={[text, labelStyle]}>{label}</Text> : label)}
            {!isLoading && !feedback && trailingIcon ? <IconSlot size={iconSize} color={fg}>{trailingIcon}</IconSlot> : null}
          </>
        );
        return (
          <>
            {glass && !feedback && <GlassFill kind="control" radius={radius} pressed={pressed} touch={touch} tint={variant === "primary" || variant === "danger" ? colors(t, variant, "rest").bg : undefined} />}
            {isLoading && effect !== "spinner" && <Progress effect={effect} color={fg} reduced={reduced} />}
            {glass ? <Animated.View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: t.pick<number>("--space-2"), transform: [{ scale: swell }] }}>{content}</Animated.View> : content}
          </>
        );
      }}
    </Pressable>
  );
});
