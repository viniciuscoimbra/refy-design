// Valores conferidos no código do Compose Material 3 (androidx-main, 21/12/2026):
// compose/material3/.../tokens/StandardMotionTokens.kt e ExpressiveMotionTokens.kt.
// Curvas e durações de m3.material.io (Easing and duration tokens), usadas onde não cabe mola.
import { springCurve, type Spring } from "./spring";

export type MotionScheme = "standard" | "expressive";
export type MotionSpeed = "fast" | "default" | "slow";
/** Espacial move posição e tamanho (pode passar do destino); efeito muda cor e opacidade (nunca passa). */
export type MotionKind = "spatial" | "effects";

export const motionSprings: Record<MotionScheme, Record<MotionKind, Record<MotionSpeed, Spring>>> = {
  standard: {
    spatial: { fast: { stiffness: 1400, damping: 0.9 }, default: { stiffness: 700, damping: 0.9 }, slow: { stiffness: 300, damping: 0.9 } },
    effects: { fast: { stiffness: 3800, damping: 1 }, default: { stiffness: 1600, damping: 1 }, slow: { stiffness: 800, damping: 1 } },
  },
  expressive: {
    spatial: { fast: { stiffness: 800, damping: 0.6 }, default: { stiffness: 380, damping: 0.8 }, slow: { stiffness: 200, damping: 0.8 } },
    effects: { fast: { stiffness: 3800, damping: 1 }, default: { stiffness: 1600, damping: 1 }, slow: { stiffness: 800, damping: 1 } },
  },
};

export const motionEasings = {
  standard: "cubic-bezier(0.2, 0, 0, 1)",
  standardDecelerate: "cubic-bezier(0, 0, 0, 1)",
  standardAccelerate: "cubic-bezier(0.3, 0, 1, 1)",
  emphasizedDecelerate: "cubic-bezier(0.05, 0.7, 0.1, 1)",
  emphasizedAccelerate: "cubic-bezier(0.3, 0, 0.8, 0.15)",
  linear: "linear",
} as const;

export const motionDurations = {
  short1: 50, short2: 100, short3: 150, short4: 200,
  medium1: 250, medium2: 300, medium3: 350, medium4: 400,
  long1: 450, long2: 500, long3: 550, long4: 600,
  extraLong1: 700, extraLong2: 800, extraLong3: 900, extraLong4: 1000,
} as const;

/** Nome do token CSS de uma mola: `--motion-spring-spatial-fast` (o esquema vem do atributo data-motion-scheme). */
export function springToken(kind: MotionKind, speed: MotionSpeed): string {
  return `--motion-spring-${kind}-${speed}`;
}

/** Curvas das 12 molas, calculadas uma vez. */
export function motionCurves(scheme: MotionScheme) {
  const out = {} as Record<MotionKind, Record<MotionSpeed, ReturnType<typeof springCurve>>>;
  for (const kind of ["spatial", "effects"] as const) {
    out[kind] = {} as Record<MotionSpeed, ReturnType<typeof springCurve>>;
    for (const speed of ["fast", "default", "slow"] as const) out[kind][speed] = springCurve(motionSprings[scheme][kind][speed]);
  }
  return out;
}
