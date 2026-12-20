"use client";
import { forwardRef, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, KeyboardEvent, PointerEvent } from "react";
import type { CompareSliderCoreProps, CompareSliderOrientation } from "../../contracts/compare-slider";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import styles from "./CompareSlider.module.css";

export type { CompareSliderOrientation };

/** Props for the CompareSlider component. */
export interface CompareSliderProps extends CompareSliderCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {}

const clamp = (n: number) => Math.min(100, Math.max(0, n));
/** Uma casa decimal no arraste: suave sem encher `onPositionChange` de dízimas. */
const tidy = (n: number) => Math.round(clamp(n) * 10) / 10;

/**
 * CompareSlider: antes e depois sobrepostos, com uma divisória arrastável (mouse, toque e caneta).
 * A camada "depois" é recortada por `clip-path`, sem recriar a imagem. A divisória é um
 * `role="slider"` de 0 a 100 (quanto do quadro mostra "antes"); clicar em qualquer ponto a leva até ali.
 */
export const CompareSlider = forwardRef<HTMLDivElement, CompareSliderProps>(function CompareSlider(
  { before, after, position: positionProp, defaultPosition = 50, onPositionChange, orientation = "horizontal", beforeLabel, afterLabel, showLabels = true, aspectRatio, label, className, style, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onDragStart, ...rest },
  ref,
) {
  const m = useComponentMessages("compareSlider", enMessages.compareSlider);
  const [inner, setInner] = useState(() => clamp(defaultPosition));
  const [dragging, setDragging] = useState(false);
  const position = clamp(positionProp ?? inner);
  const root = useRef<HTMLDivElement | null>(null);
  const handle = useRef<HTMLDivElement>(null);
  const vertical = orientation === "vertical";
  const beforeName = beforeLabel ?? m.before;
  const afterName = afterLabel ?? m.after;
  const shown = Math.round(position);

  const commit = (next: number) => {
    const value = tidy(next);
    if (value === position) return;
    if (positionProp === undefined) setInner(value);
    onPositionChange?.(value);
  };

  const rtl = () => (root.current ? getComputedStyle(root.current).direction === "rtl" : false);
  const fromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (vertical) return ((event.clientY - box.top) / box.height) * 100;
    const share = ((event.clientX - box.left) / box.width) * 100;
    return rtl() ? 100 - share : share;
  };

  const down = (event: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    event.preventDefault();
    handle.current?.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    commit(fromPointer(event));
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    if (!dragging) setDragging(true);
    commit(fromPointer(event));
  };
  const up = (event: PointerEvent<HTMLDivElement>) => {
    (event.type === "pointercancel" ? onPointerCancel : onPointerUp)?.(event);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
  };

  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const big = event.shiftKey ? 10 : 1;
    // Na horizontal, a seta acompanha o lado da tela (invertida em RTL); na vertical, desce e sobe com a divisória.
    const flip = !vertical && rtl() ? -1 : 1;
    const steps: Record<string, number> = vertical
      ? { ArrowDown: big, ArrowUp: -big, ArrowRight: big, ArrowLeft: -big, PageDown: 10, PageUp: -10 }
      : { ArrowRight: big * flip, ArrowLeft: -big * flip, ArrowUp: big, ArrowDown: -big, PageUp: 10, PageDown: -10 };
    let next: number;
    if (event.key in steps) next = Math.round(position) + steps[event.key];
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 100;
    else return;
    event.preventDefault();
    commit(next);
  };

  const frame: CSSProperties & Record<"--compare-position", string> = { ...style, "--compare-position": `${position}%` };
  if (aspectRatio) frame.aspectRatio = String(aspectRatio);

  return (
    <div
      ref={(node) => {
        root.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn(styles.root, vertical && styles.vertical, aspectRatio ? styles.fixed : styles.fluid, dragging && styles.dragging, className)}
      style={frame}
      {...rest}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onDragStart={(event) => {
        onDragStart?.(event);
        event.preventDefault();
      }}
    >
      <div className={cn(styles.layer, styles.before)}>{before}</div>
      <div className={cn(styles.layer, styles.after)}>{after}</div>
      {showLabels && (
        <>
          <span className={cn(styles.tag, styles.tagBefore, position < 12 && styles.tagHidden)} aria-hidden="true">{beforeName}</span>
          <span className={cn(styles.tag, styles.tagAfter, position > 88 && styles.tagHidden)} aria-hidden="true">{afterName}</span>
        </>
      )}
      <div className={styles.divider}>
        <div
          ref={handle}
          role="slider"
          tabIndex={0}
          className={styles.handle}
          aria-label={label ?? m.label}
          aria-orientation={orientation}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={shown}
          aria-valuetext={m.value(beforeName, shown, afterName, 100 - shown)}
          onKeyDown={keys}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
          </svg>
        </div>
      </div>
    </div>
  );
});
