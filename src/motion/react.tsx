"use client";
// Camada React do movimento expressivo. Cada componente é um invólucro fino sobre o núcleo (core.ts):
// o HTML do servidor já sai no estado final, e a animação só começa no navegador, quando a peça entra
// na tela. Sem JavaScript, o conteúdo aparece parado e legível.
import {
  createElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  countTo,
  inView,
  magnetic,
  measureFlip,
  playFlip,
  prefersReducedMotion,
  reveal,
  splitText,
  tilt,
  type InViewOptions,
  type MagneticOptions,
  type MotionTiming,
  type RevealOptions,
  type SplitBy,
  type TiltOptions,
} from "./core";
import type { MotionScheme } from "./tokens";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type PolymorphicProps = HTMLAttributes<HTMLElement> & { as?: ElementType; children?: ReactNode };

export interface MotionAreaProps extends PolymorphicProps {
  /** standard: preciso, sem passar do destino. expressive: molas com passagem, para marca e momentos de destaque. */
  scheme: MotionScheme;
}

/** Define o esquema de movimento para tudo que está dentro (atributo data-motion-scheme). */
export function MotionArea({ scheme, as = "div", children, ...rest }: MotionAreaProps) {
  return createElement(as, { ...rest, "data-motion-scheme": scheme }, children);
}

export interface RevealProps extends PolymorphicProps, Omit<RevealOptions, "reverse">, InViewOptions {
  /** Anima os filhos diretos em sequência (padrão) ou o próprio bloco. */
  target?: "children" | "self";
}

/** Revela o bloco, ou os filhos em sequência, quando entra na tela. */
export function Reveal({ as = "div", target = "children", preset, stagger, from, kind, speed, scheme, duration, easing, delay, threshold, rootMargin, once, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion(node)) return;
    const pieces = target === "self" ? [node] : Array.from(node.children);
    // Esconde antes da primeira pintura para não piscar o estado final.
    pieces.forEach((piece) => ((piece as HTMLElement).style.opacity = "0"));
    return inView(
      node,
      () => {
        pieces.forEach((piece) => ((piece as HTMLElement).style.opacity = ""));
        void reveal(pieces, { preset, stagger, from, kind, speed, scheme, duration, easing, delay });
      },
      { threshold, rootMargin, once },
    );
  }, [target, preset, stagger, from, kind, speed, scheme, duration, easing, delay, threshold, rootMargin, once]);
  return createElement(as, { ...rest, ref }, children);
}

export interface SplitTextProps extends Omit<PolymorphicProps, "children">, Omit<RevealOptions, "reverse">, InViewOptions {
  /** Texto puro: as peças são recriadas quando ele muda. */
  children: string;
  by?: SplitBy;
}

/** Título que entra por letra, palavra ou linha. O leitor de tela lê a frase inteira. */
export function SplitText({ as = "span", by = "words", preset = by === "lines" ? "clip-up" : "rise", stagger = by === "chars" ? 18 : 50, from, kind, speed, scheme, duration, easing, delay, threshold, rootMargin, once, children, style, ...rest }: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion(node)) return;
    const split = splitText(node, by);
    split.pieces.forEach((piece) => (piece.style.opacity = "0"));
    const stop = inView(
      node,
      () => {
        split.pieces.forEach((piece) => (piece.style.opacity = ""));
        void reveal(split.pieces, { preset, stagger, from, kind, speed, scheme, duration, easing, delay });
      },
      { threshold, rootMargin, once },
    );
    return () => {
      stop();
      split.revert();
    };
  }, [children, by, preset, stagger, from, kind, speed, scheme, duration, easing, delay, threshold, rootMargin, once]);
  const blockStyle: CSSProperties | undefined = by === "lines" ? { display: "block", ...style } : style;
  return createElement(as, { ...rest, style: blockStyle, ref }, children);
}

export interface MagneticProps extends PolymorphicProps, MagneticOptions {}

/** O conteúdo segue o ponteiro de leve (botão principal, ícone social). Só com mouse. */
export function Magnetic({ as = "span", strength, radius, children, style, ...rest }: MagneticProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? magnetic(ref.current, { strength, radius }) : undefined), [strength, radius]);
  return createElement(as, { ...rest, ref, style: { display: "inline-block", ...style } }, children);
}

export interface TiltProps extends PolymorphicProps, TiltOptions {}

/** Inclina o cartão em 3D na direção do ponteiro; expõe --motion-tilt-x/y para um brilho no CSS. */
export function Tilt({ as = "div", max, children, ...rest }: TiltProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? tilt(ref.current, { max }) : undefined), [max]);
  return createElement(as, { ...rest, ref, "data-motion-tilt": "" }, children);
}

export interface CounterProps extends Omit<HTMLAttributes<HTMLElement>, "children">, InViewOptions {
  value: number;
  from?: number;
  /** Duração em ms. Padrão 900. */
  duration?: number;
  format?: Intl.NumberFormat;
  as?: ElementType;
}

/** Número que conta até o valor quando entra na tela. O HTML do servidor já traz o valor final. */
export function Counter({ value, from = 0, duration, format, as = "span", threshold, rootMargin, once, ...rest }: CounterProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let stop = () => {};
    const unobserve = inView(node, () => void (stop = countTo(node, value, { from, duration, format })), { threshold, rootMargin, once });
    return () => {
      unobserve();
      stop();
    };
  }, [value, from, duration, format, threshold, rootMargin, once]);
  const text = (format ?? new Intl.NumberFormat()).format(value);
  return createElement(as, { ...rest, ref, "aria-live": "off", style: { fontVariantNumeric: "tabular-nums", ...rest.style } }, text);
}

export interface MarqueeProps extends PolymorphicProps {
  /** Segundos por volta. Padrão 30. */
  duration?: number;
  direction?: "left" | "right";
  pauseOnHover?: boolean;
  /** Espaço entre itens (qualquer valor CSS). Padrão var(--space-8, 32px). */
  gap?: string;
  /** Texto do botão que para a faixa. Padrão "Pause". */
  pauseLabel?: string;
  /** Texto do mesmo botão com a faixa parada. Padrão "Play". */
  playLabel?: string;
}

/**
 * Faixa que corre em loop (logos, depoimentos). A cópia que fecha o loop é aria-hidden e inerte; com
 * movimento reduzido a faixa para e vira rolagem horizontal. Um botão Pausar aparece no foco do teclado
 * (uma faixa só de logos não tinha onde focar), e um toque na faixa, fora de link ou botão, para e
 * solta, para quem usa o celular sem leitor de tela.
 */
export function Marquee({ as = "div", duration = 30, direction = "left", pauseOnHover = true, gap, pauseLabel = "Pause", playLabel = "Play", children, style, onPointerUp, ...rest }: MarqueeProps) {
  const [paused, setPaused] = useState(false);
  const vars = { "--motion-marquee-duration": `${duration}s`, ...(gap ? { "--motion-marquee-gap": gap } : {}), ...style } as CSSProperties;
  return createElement(
    as,
    {
      ...rest,
      style: vars,
      "data-motion-marquee": direction,
      "data-pause": pauseOnHover ? "" : undefined,
      "data-paused": paused ? "" : undefined,
      onPointerUp: (event: PointerEvent<HTMLElement>) => {
        onPointerUp?.(event);
        if (event.pointerType === "touch" && !(event.target as Element).closest("a, button, input, select, textarea, [tabindex]")) setPaused((p) => !p);
      },
    },
    <button type="button" data-motion-marquee-toggle="" onClick={() => setPaused((p) => !p)}>
      {paused ? playLabel : pauseLabel}
    </button>,
    <div data-motion-marquee-track="">
      <div data-motion-marquee-group="">{children}</div>
      <div data-motion-marquee-group="" aria-hidden="true" inert>
        {children}
      </div>
    </div>,
  );
}

/**
 * Anima a troca de layout dos filhos marcados com data-flip-id sempre que `deps` mudar (filtro,
 * ordenação, grade que vira lista). Use no contêiner.
 */
export function useFlip<T extends HTMLElement>(ref: RefObject<T | null>, deps: readonly unknown[], timing: MotionTiming = {}) {
  const before = useRef<Map<string, DOMRect> | null>(null);
  const timingRef = useRef(timing);
  timingRef.current = timing;
  // Roda depois que o React mexeu no DOM: a medida guardada na rodada anterior é o "antes".
  useIsoLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (before.current) void playFlip(node, before.current, timingRef.current);
    before.current = measureFlip(node);
    // As medidas valem até a próxima mudança; se a janela mudar de tamanho, mede de novo.
    const remeasure = () => (before.current = measureFlip(node));
    window.addEventListener("resize", remeasure);
    return () => window.removeEventListener("resize", remeasure);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
