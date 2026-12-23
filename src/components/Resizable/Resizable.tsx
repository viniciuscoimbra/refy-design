"use client";
import { useId, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { ReactNode } from 'react';
import styles from './Resizable.module.css';
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export interface ResizableProps {
  first: ReactNode;
  second: ReactNode;
  label?: string;
  defaultSize?: number;
  size?: number;
  onSizeChange?: (size: number) => void;
  min?: number;
  max?: number;
}
export function Resizable({
  first,
  second,
  label: labelProp,
  defaultSize = 50,
  size,
  onSizeChange,
  min = 20,
  max = 80,
}: ResizableProps) {
  const m = useComponentMessages("resizable", enMessages.resizable);
  const label = labelProp ?? m.label;
  const [internal, setInternal] = useState(defaultSize),
    ref = useRef<HTMLDivElement>(null),
    id = useId(),
    // Sem arrastar (WCAG 2.5.7): um toque no divisor o pega e o toque seguinte, em qualquer painel,
    // leva o divisor até ali. Enter recolhe o primeiro painel e devolve o tamanho (splitter da APG).
    press = useRef<{ x: number; moved: boolean } | null>(null),
    restore = useRef<number | null>(null),
    swallow = useRef(false),
    pending = useRef<number | null>(null);
  const [armed, setArmed] = useState(false);
  const lower = Math.max(0, Math.min(min, max, 100)),
    upper = Math.max(lower, Math.min(100, Math.max(min, max))),
    current = Math.max(
      lower,
      Math.min(
        upper,
        Number.isFinite(size ?? internal) ? (size ?? internal) : 50,
      ),
    );
  const update = (value: number) => {
    const next = Math.max(lower, Math.min(upper, value));
    if (size === undefined) setInternal(next);
    onSizeChange?.(next);
  };
  const at = (clientX: number) => {
    const box = ref.current!.getBoundingClientRect();
    return box.width ? ((clientX - box.left) / box.width) * 100 : current;
  };
  // O toque que posiciona é do divisor: o conteúdo do painel não recebe pointerdown, pointerup nem clique.
  const hold = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!armed || event.button !== 0) return;
    if ((event.target as Element).closest('[role="separator"]')) return;
    event.preventDefault();
    event.stopPropagation();
    pending.current = event.pointerId;
  };
  const place = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pending.current !== event.pointerId) return;
    pending.current = null;
    event.preventDefault();
    event.stopPropagation();
    setArmed(false);
    update(at(event.clientX));
    swallow.current = true;
    // O clique vem logo depois do pointerup; se não vier (soltou fora), nada fica preso.
    setTimeout(() => (swallow.current = false));
  };
  const toggle = () => {
    if (current > lower) {
      restore.current = current;
      update(lower);
    } else update(restore.current ?? defaultSize);
  };
  return (
    <div
      className={styles.root}
      ref={ref}
      onPointerDownCapture={hold}
      onPointerUpCapture={place}
      onPointerCancelCapture={() => (pending.current = null)}
      onClickCapture={(event) => {
        // O toque que posicionou o divisor não chega ao conteúdo do painel.
        if (!swallow.current) return;
        swallow.current = false;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <div
        id={id}
        className={styles.panel}
        style={{ flexBasis: `${current}%` }}
      >
        {first}
      </div>
      <div
        className={styles.handle}
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={lower}
        aria-valuemax={upper}
        aria-valuenow={Math.round(current)}
        aria-controls={id}
        aria-describedby={armed ? `${id}-place` : undefined}
        data-armed={armed || undefined}
        onBlur={() => setArmed(false)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && armed) {
            event.preventDefault();
            setArmed(false);
          } else if (event.key === 'Enter') {
            event.preventDefault();
            toggle();
          } else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
            event.preventDefault();
            update(
              event.key === 'Home'
                ? lower
                : event.key === 'End'
                  ? upper
                  : current + (event.key === 'ArrowLeft' ? -2 : 2),
            );
          }
        }}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          press.current = { x: event.clientX, moved: false };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            const start = press.current;
            if (start && !start.moved) {
              if (Math.abs(event.clientX - start.x) < 4) return;
              start.moved = true;
            }
            setArmed(false);
            update(at(event.clientX));
          }
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onClick={() => {
          // Sem pointerdown (clique de tecnologia assistiva) também vale como toque.
          const moved = press.current?.moved;
          press.current = null;
          if (!moved) setArmed((value) => !value);
        }}
      >
        <span aria-hidden="true">⋮</span>
      </div>
      <span id={`${id}-place`} className={styles.srOnly} aria-live="polite">
        {armed ? m.place : ''}
      </span>
      <div className={styles.panel} style={{ flexBasis: `${100 - current}%` }}>
        {second}
      </div>
    </div>
  );
}
