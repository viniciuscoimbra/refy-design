// @refy-design/mobile/motion: as mesmas molas do Material 3 do @refy-design/web/motion, para o
// Animated do React Native. Sem dependência nova; tudo para com movimento reduzido.
import { Children, createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Pressable, Text, type PressableProps, type StyleProp, type TextProps, type ViewStyle } from "react-native";
import { motionSprings, type MotionKind, type MotionScheme, type MotionSpeed } from "@refy/motion-tokens";
import { useReducedMotion } from "../hooks";

export { motionSprings };
export type { MotionKind, MotionScheme, MotionSpeed };

export interface SpringConfig {
  stiffness: number;
  /** Coeficiente de amortecimento do Animated (não a razão do Compose): 2 × razão × √rigidez. */
  damping: number;
  mass: number;
}

/**
 * Mola do Compose em unidades do Animated.spring. O Compose dá a razão de amortecimento (0.9, 0.6);
 * o Animated quer o coeficiente, então damping = 2 × razão × √(rigidez × massa), com massa 1.
 */
export function springConfig(kind: MotionKind = "spatial", speed: MotionSpeed = "default", scheme: MotionScheme = "standard"): SpringConfig {
  const spring = motionSprings[scheme][kind][speed];
  return { stiffness: spring.stiffness, damping: 2 * spring.damping * Math.sqrt(spring.stiffness), mass: 1 };
}

interface MotionContext {
  scheme: MotionScheme;
  reduced: boolean;
}

const AreaContext = createContext<MotionContext>({ scheme: "standard", reduced: false });

export interface MotionAreaProps {
  /** standard (padrão) ou expressive, que passa do destino e volta. */
  scheme?: MotionScheme;
  /** Desliga o movimento aqui dentro mesmo sem a opção do sistema (ex.: tema com `--motion-reduced: 1`). */
  reduced?: boolean;
  children: ReactNode;
}

/** Escolhe o esquema para tudo o que está dentro. Este caminho é separado do pacote principal e não lê o tema. */
export function MotionArea({ scheme = "standard", reduced = false, children }: MotionAreaProps) {
  return <AreaContext.Provider value={{ scheme, reduced }}>{children}</AreaContext.Provider>;
}

export function useMotionScheme(): MotionScheme {
  return useContext(AreaContext).scheme;
}

/** Movimento reduzido pelo sistema (AccessibilityInfo) ou pela MotionArea. */
function useReduced(): boolean {
  return useReducedMotion(useContext(AreaContext).reduced);
}

export type RevealPreset = "fade" | "rise" | "fall" | "scale" | "slide-left";

export interface RevealProps {
  children: ReactNode;
  preset?: RevealPreset;
  /** Espera antes de começar, em ms. */
  delay?: number;
  /** Intervalo entre um filho e o próximo, em ms. Padrão 60. */
  stagger?: number;
  speed?: MotionSpeed;
  style?: StyleProp<ViewStyle>;
  /** Estilo de cada filho embrulhado. */
  itemStyle?: StyleProp<ViewStyle>;
}

const presetFrom: Record<RevealPreset, { translateX?: number; translateY?: number; scale?: number }> = {
  fade: {},
  rise: { translateY: 24 },
  fall: { translateY: -24 },
  scale: { scale: 0.92 },
  "slide-left": { translateX: 32 },
};

/** Entrada de cada filho em sequência: opacidade com a mola de efeito, posição com a espacial. */
export function Reveal({ children, preset = "rise", delay = 0, stagger = 60, speed = "default", style, itemStyle }: RevealProps) {
  const reduced = useReduced();
  const scheme = useMotionScheme();
  const items = Children.toArray(children);
  const progress = useRef(items.map(() => new Animated.Value(reduced ? 1 : 0))).current;
  while (progress.length < items.length) progress.push(new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) {
      progress.forEach((value) => value.setValue(1));
      return;
    }
    const runs = progress.map((value, index) =>
      Animated.sequence([
        Animated.delay(delay + index * stagger),
        Animated.spring(value, { toValue: 1, ...springConfig("spatial", speed, scheme), useNativeDriver: true }),
      ]),
    );
    const all = Animated.parallel(runs);
    all.start();
    return () => all.stop();
  }, [reduced, delay, stagger, speed, scheme, progress]);
  const from = presetFrom[preset];
  return (
    <Animated.View style={style}>
      {items.map((child, index) => {
        const value = progress[index];
        const transform = [
          ...(from.translateX ? [{ translateX: value.interpolate({ inputRange: [0, 1], outputRange: [from.translateX, 0] }) }] : []),
          ...(from.translateY ? [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [from.translateY, 0] }) }] : []),
          ...(from.scale ? [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [from.scale, 1] }) }] : []),
        ];
        const opacity = value.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1], extrapolate: "clamp" });
        return (
          <Animated.View key={index} style={[itemStyle, { opacity, transform }]}>
            {child}
          </Animated.View>
        );
      })}
    </Animated.View>
  );
}

export interface CounterProps extends Omit<TextProps, "children"> {
  value: number;
  from?: number;
  format?: Intl.NumberFormat;
}

/** Número que conta até `value` com a mola de efeito lenta. Leitor de tela ouve só o valor final. */
export function Counter({ value, from = 0, format, ...rest }: CounterProps) {
  const reduced = useReduced();
  const formatter = format ?? new Intl.NumberFormat();
  const [shown, setShown] = useState(reduced ? value : from);
  useEffect(() => {
    if (reduced) {
      setShown(value);
      return;
    }
    const counter = new Animated.Value(from);
    const id = counter.addListener(({ value: current }) => setShown(Math.round(current)));
    const run = Animated.spring(counter, { toValue: value, ...springConfig("effects", "slow"), useNativeDriver: false });
    run.start(() => setShown(value));
    return () => {
      run.stop();
      counter.removeListener(id);
    };
  }, [reduced, value, from]);
  return (
    <Text accessibilityLabel={formatter.format(value)} {...rest}>
      {formatter.format(shown)}
    </Text>
  );
}

export interface PressScaleProps extends PressableProps {
  /** Escala no toque. Padrão 0.96. */
  scale?: number;
  style?: StyleProp<ViewStyle>;
}

/** Afunda um pouco no toque e volta com a mola espacial rápida (passa do ponto no esquema expressive). */
export function PressScale({ scale = 0.96, style, children, onPressIn, onPressOut, ...rest }: PressScaleProps) {
  const reduced = useReduced();
  const scheme = useMotionScheme();
  const value = useRef(new Animated.Value(1)).current;
  const to = (target: number) => {
    if (reduced) return;
    Animated.spring(value, { toValue: target, ...springConfig("spatial", "fast", scheme), useNativeDriver: true }).start();
  };
  return (
    <Pressable
      {...rest}
      onPressIn={(event) => {
        to(scale);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        to(1);
        onPressOut?.(event);
      }}
    >
      {(state) => <Animated.View style={[style, { transform: [{ scale: value }] }]}>{typeof children === "function" ? children(state) : children}</Animated.View>}
    </Pressable>
  );
}
