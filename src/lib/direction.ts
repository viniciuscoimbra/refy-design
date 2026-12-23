import type { KeyboardEvent as ReactKeyboardEvent } from "react";

type AnyKeyboardEvent = Pick<ReactKeyboardEvent, "key" | "currentTarget"> | KeyboardEvent;

/** Direção de escrita efetiva do elemento, herdada de qualquer `dir` acima dele. */
export function isRtl(element: Element | null | undefined): boolean {
  if (!element || typeof getComputedStyle !== "function") return false;
  return getComputedStyle(element).direction === "rtl";
}

/**
 * Tecla em termos de leitura: em `dir="rtl"`, seta para a esquerda avança e seta
 * para a direita volta, como pede o APG para componentes horizontais. As outras
 * teclas passam como estão.
 */
export function inlineKey(event: AnyKeyboardEvent): string {
  const { key } = event;
  if (key !== "ArrowLeft" && key !== "ArrowRight") return key;
  const target = event.currentTarget;
  if (!(target instanceof Element) || !isRtl(target)) return key;
  return key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
}
