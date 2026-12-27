"use client";
import { usePresence } from "../../lib/usePresence";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { DrawerDetent } from "../../contracts/organisms";
import { IconButton } from "../IconButton";
import { cn } from "../../lib/cn";
import { useDialogFocusTrap } from "../../lib/useDialogFocusTrap";
import styles from "./Drawer.module.css";

import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export type DrawerSide = "left" | "right" | "bottom" | "full";
export type { DrawerDetent };

/** Props for the Drawer component. */
export interface DrawerProps {
  /** Visible panel (controlled; the overlay has no internal state). */
  modal?: boolean;
  open: boolean;
  /** Close request: Esc, scrim or the × button. */
  onOpenChange: (open: boolean) => void;
  /** `left`/`right` = side; `bottom` = bottom; `full` = dynamic full screen. */
  side?: DrawerSide;
  /** Header title. */
  title?: ReactNode;
  /** Fixed footer (actions). */
  footer?: ReactNode;
  /** Side panel width. Ignored in bottom and full-screen panels. */
  width?: number | string;
  children: ReactNode;
  /** Hides the header × button. */
  hideClose?: boolean;
  /**
   * Only with `side="bottom"`: the heights the sheet stops at, smallest first, such as
   * `["peek", "medium", "large"]`. With more than one, a handle on top switches height, and dragging
   * snaps to the nearest one. Without it the sheet fits its content, as before.
   */
  detents?: DrawerDetent[];
  /** Current height, one of `detents`. Without it the sheet starts at the first one and keeps its own state. */
  detent?: DrawerDetent;
  /** Receives the height the person chose by dragging or with the handle. */
  onDetentChange?: (detent: DrawerDetent) => void;
  /** Height of `"peek"`, in px. Default 120, and never less than the handle, title and footer together. */
  peekHeight?: number;
  /**
   * Dragging below the smallest height closes the sheet (default `true`); with `false` it stays at the
   * smallest height. Esc, the scrim and the close button still close it.
   */
  dismissible?: boolean;
  className?: string;
}

// Alturas em fração da janela; "peek" é px. Medium e large seguem as folhas do iOS (metade e quase tudo).
const FRACTION = { medium: 0.5, large: 0.92 } as const;
/** Altura da parada em px, para a janela de agora. */
function detentPx(detent: DrawerDetent, peek: number, viewport: number) {
  if (detent === "peek") return peek;
  return Math.round(viewport * (typeof detent === "number" ? Math.min(Math.max(detent, 0), 1) : FRACTION[detent]));
}
/** Altura em CSS: px fixo para "peek", dvh para o resto, para acompanhar a barra do navegador no celular. */
function detentCss(detent: DrawerDetent, peek: number) {
  if (detent === "peek") return `${peek}px`;
  return `${(typeof detent === "number" ? Math.min(Math.max(detent, 0), 1) : FRACTION[detent]) * 100}dvh`;
}
// O gesto só vira arrasto depois de 6 px, para um toque continuar sendo toque.
const DRAG_START = 6;

/**
 * Drawer — painel deslizante; `side="bottom"` usa a variação inferior.
 *
 * Scrim atrás (clique fecha), Esc fecha, botão × no cabeçalho. Estrutura
 * head/body/foot com o body rolável. `role="dialog"` + `aria-modal`.
 * Controlado por `open`/`onOpenChange` — sem estado global.
 *
 *   <Drawer open={open} onOpenChange={setOpen} side="right" title="Detalhes">…</Drawer>
 */
export function Drawer({
  open,
  modal = true,
  onOpenChange,
  side = "right",
  title,
  footer,
  width,
  children,
  hideClose,
  detents,
  detent,
  onDetentChange,
  peekHeight = 120,
  dismissible = true,
  className,
}: DrawerProps) {
  const m = useComponentMessages("common", enMessages.common);
  const dm = useComponentMessages("drawer", enMessages.drawer);
  const stops = side === "bottom" && detents?.length ? detents : undefined;
  const [ownDetent, setOwnDetent] = useState<DrawerDetent | undefined>(undefined);
  const current = stops ? (detent !== undefined && stops.includes(detent) ? detent : ownDetent !== undefined && stops.includes(ownDetent) ? ownDetent : stops[0]) : undefined;
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  // Alça, título e rodapé medidos: a altura "peek" nunca esconde o rodapé, e o corpo que rola entra no Tab.
  const [chrome, setChrome] = useState(0);
  const [scrollable, setScrollable] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const peek = Math.max(peekHeight, chrome);
  const hasStops = Boolean(stops);
  const drag = useRef<{ id: number; startY: number; startHeight: number; lastY: number; lastT: number; velocity: number; active: boolean } | null>(null);
  const swallowClick = useRef(false);
  const choose = (next: DrawerDetent) => {
    if (detent === undefined) setOwnDetent(next);
    if (next !== current) onDetentChange?.(next);
  };
  const largest = stops ? stops.reduce((a, b) => (detentPx(b, peek, 1000) > detentPx(a, peek, 1000) ? b : a)) : undefined;
  const atMax = current !== undefined && current === largest;
  const name = (d: DrawerDetent) => (typeof d === "number" ? dm.percent.replace("{percent}", String(Math.round(d * 100))) : dm[d]);
  // O arrasto segue na janela: um movimento rápido sai da alça antes de passar do limiar, e o elemento
  // deixaria de receber os eventos. Sem captura no pointerdown, um toque continua sendo clique no botão de dentro.
  const startDrag = (event: ReactPointerEvent<HTMLElement>, fromBody = false) => {
    if (!stops || !open || event.button !== 0) return;
    // No corpo, o gesto só puxa a folha com toque ou caneta e abaixo da altura máxima; na máxima ele rola a lista.
    if (fromBody && (event.pointerType === "mouse" || atMax)) return;
    const panel = panelRef.current;
    if (!panel) return;
    drag.current = { id: event.pointerId, startY: event.clientY, startHeight: panel.getBoundingClientRect().height, lastY: event.clientY, lastT: event.timeStamp, velocity: 0, active: false };
    const move = (native: PointerEvent) => moveDrag(native);
    const up = (native: PointerEvent) => {
      if (drag.current && native.pointerId !== drag.current.id) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      endDrag(native);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  const moveDrag = (event: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dy = event.clientY - d.startY;
    if (!d.active) {
      if (Math.abs(dy) < DRAG_START) return;
      d.active = true;
    }
    const dt = Math.max(event.timeStamp - d.lastT, 1);
    d.velocity = (event.clientY - d.lastY) / dt;
    d.lastY = event.clientY;
    d.lastT = event.timeStamp;
    const max = detentPx(largest!, peek, window.innerHeight);
    setDragHeight(Math.min(Math.max(d.startHeight - dy, 0), max));
  };
  const endDrag = (event: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    if (!d.active || !stops) return;
    swallowClick.current = true;
    // O clique que o navegador manda depois do arrasto cai no elemento sob o dedo; sem clique, a marca some no próximo gesto.
    window.setTimeout(() => { swallowClick.current = false; }, 0);
    const viewport = window.innerHeight;
    // Arremesso rápido (> 0,5 px/ms) projeta a altura uns 200 ms à frente antes de escolher a parada.
    const height = d.startHeight - (event.clientY - d.startY) - (Math.abs(d.velocity) > 0.5 ? d.velocity * 200 : 0);
    const sorted = [...stops].sort((a, b) => detentPx(a, peek, viewport) - detentPx(b, peek, viewport));
    const smallest = detentPx(sorted[0], peek, viewport);
    setDragHeight(null);
    if (dismissible && height < smallest * 0.5) { onOpenChange(false); return; }
    choose(sorted.reduce((a, b) => (Math.abs(detentPx(b, peek, viewport) - height) < Math.abs(detentPx(a, peek, viewport) - height) ? b : a)));
  };
  const dragHandlers = stops ? { onPointerDown: (e: ReactPointerEvent<HTMLElement>) => startDrag(e) } : {};
  const bodyHandlers = stops ? { onPointerDown: (e: ReactPointerEvent<HTMLElement>) => startDrag(e, true) } : {};
  const cycle = () => {
    if (swallowClick.current) { swallowClick.current = false; return; }
    if (!stops) return;
    const i = stops.indexOf(current!);
    choose(stops[(i + 1) % stops.length]);
  };
  const panelRef = useRef<HTMLDivElement>(null);
  const present = usePresence(open, panelRef);
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const body = bodyRef.current;
    if (!present || !stops || !panel || !body) return;
    const measure = () => {
      let height = 0;
      for (const child of Array.from(panel.children) as HTMLElement[]) {
        if (child === body) continue;
        const style = getComputedStyle(child);
        height += child.offsetHeight + parseFloat(style.marginTop) + parseFloat(style.marginBottom);
      }
      // O preenchimento do corpo não encolhe: entra na conta para o rodapé não sair da tela.
      const own = getComputedStyle(body);
      height += parseFloat(own.paddingTop) + parseFloat(own.paddingBottom);
      const style = getComputedStyle(panel);
      height += parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
      setChrome(Math.ceil(height));
      setScrollable(body.scrollHeight > body.clientHeight + 1);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    observer.observe(body);
    return () => observer.disconnect();
  }, [present, hasStops]);
  // A altura troca de uma vez e o movimento vem de um translate (FLIP): animar height refaria o layout a cada quadro.
  const sheetHeight = stops ? (dragHeight !== null ? `${dragHeight}px` : detentCss(current!, peek)) : undefined;
  const lastHeight = useRef<number | null>(null);
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!present || !sheetHeight || !panel) {
      lastHeight.current = null;
      return;
    }
    const now = panel.getBoundingClientRect().height;
    const before = lastHeight.current;
    lastHeight.current = now;
    if (before === null || dragHeight !== null || Math.abs(before - now) < 1 || typeof panel.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const style = getComputedStyle(panel);
    const time = style.getPropertyValue("--motion-orientation-duration").trim();
    const duration = time.endsWith("ms") ? parseFloat(time) : time.endsWith("s") ? parseFloat(time) * 1000 : 240;
    try {
      panel.animate([{ transform: `translateY(${now - before}px)` }, { transform: "translateY(0)" }], { duration: Number.isFinite(duration) ? duration : 240, easing: style.getPropertyValue("--motion-ease-enter").trim() || "ease-out" });
    } catch {
      // Curva que o navegador não aceita: a altura já trocou, só fica sem o movimento.
    }
  }, [sheetHeight, present]);
  const titleId = useId();
  useDialogFocusTrap(present, panelRef, () => onOpenChange(false), modal);

  if (!present) return null;

  return (
    <>
      {modal && <div data-refy-scrim="" data-motion-state={open ? "open" : "closing"} className={styles.scrim} aria-hidden="true" onClick={open ? () => onOpenChange(false) : undefined} />}
      <div
        ref={panelRef}
        data-motion-state={open ? "open" : "closing"}
        onKeyDownCapture={open ? undefined : event => { event.preventDefault(); event.stopPropagation(); }}
        role="dialog"
        aria-modal={modal || undefined}
        onKeyDown={event => { if (!modal && event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); onOpenChange(false); } }}
        aria-labelledby={title ? titleId : undefined}
        aria-label={!title ? m.panel : undefined}
        tabIndex={-1}
        className={cn(styles.panel, styles[side], className)}
        data-detent={current === undefined ? undefined : String(current)}
        data-dragging={dragHeight !== null || undefined}
        data-detent-max={atMax || undefined}
        onClickCapture={open ? (stops ? event => { if (swallowClick.current && event.target !== event.currentTarget) { swallowClick.current = false; event.preventDefault(); event.stopPropagation(); } } : undefined) : event => { event.preventDefault(); event.stopPropagation(); }}
        style={stops ? ({ "--drawer-sheet-height": sheetHeight } as CSSProperties) : side === "bottom" || side === "full" || width == null ? undefined : { width }}
      >
        {side === "bottom" && (stops && stops.length > 1 ? (
          <button type="button" className={styles.handle} aria-label={`${dm.height}: ${name(current!)}`} onClick={cycle} {...dragHandlers}>
            <span className={styles.grab} aria-hidden="true" />
          </button>
        ) : <span className={styles.grab} aria-hidden="true" />)}
        {(title || !hideClose) && (
          <div className={styles.head} {...dragHandlers}>
            {title && <h2 id={titleId} className={styles.title}>{title}</h2>}
            {!hideClose && (
              <IconButton
                size="sm"
                aria-label={m.close}
                className={styles.close}
                onClick={() => onOpenChange(false)}
                icon={
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <line x1="6" y1="6" x2="18" y2="18" />
                    <line x1="18" y1="6" x2="6" y2="18" />
                  </svg>
                }
              />
            )}
          </div>
        )}
        <div ref={bodyRef} className={styles.body} tabIndex={stops && scrollable ? 0 : undefined} {...bodyHandlers}>{children}</div>
        {footer && <div className={styles.foot}>{footer}</div>}
      </div>
    </>
  );
}
