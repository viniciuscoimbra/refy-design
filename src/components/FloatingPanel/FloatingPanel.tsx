"use client";
import { useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import type { FloatingPanelCoreProps, FloatingPanelPlacement, FloatingPanelPosition, FloatingPanelSize } from "../../contracts/floating-panel";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Context } from "../../lib/themeScope";
import { IconButton } from "../IconButton";
import { Menu, type MenuEntry } from "../Menu";
import styles from "./FloatingPanel.module.css";

export type { FloatingPanelPlacement, FloatingPanelPosition, FloatingPanelSize } from "../../contracts/floating-panel";

/** Props for the FloatingPanel component. */
export interface FloatingPanelProps extends FloatingPanelCoreProps, Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {}

const MARGIN = 8;
const STEP = 16;
const BIG_STEP = 64;
const SIZE_STEP = 64;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const svg = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const moveIcon = svg("M12 3v18M3 12h18M12 3l-3 3m3-3 3 3M12 21l-3-3m3 3 3-3M3 12l3-3m-3 3 3 3M21 12l-3-3m3 3-3 3");
const minimizeIcon = svg("M6 12h12");
const restoreIcon = svg("M6 15l6-6 6 6");
const closeIcon = svg("M6 6l12 12M18 6 6 18");

/** Estado que o pai pode controlar ou deixar com o componente, como nos outros componentes da casa. */
function useControlled<T>(value: T | undefined, initial: T, onChange?: (next: T) => void): [T, (next: T) => void] {
  const [inner, setInner] = useState(initial);
  const current = value !== undefined ? value : inner;
  return [current, (next) => { if (value === undefined) setInner(next); onChange?.(next); }];
}

interface Viewport { width: number; height: number }

/** Tamanho que cabe na janela, sem ficar menor que o mínimo quando a janela deixa. */
const fitSize = (size: FloatingPanelSize, min: FloatingPanelSize, vp: Viewport): FloatingPanelSize => ({
  width: Math.max(Math.min(min.width, vp.width - 2 * MARGIN), Math.min(size.width, vp.width - 2 * MARGIN)),
  height: Math.max(Math.min(min.height, vp.height - 2 * MARGIN), Math.min(size.height, vp.height - 2 * MARGIN)),
});
/** Posição que deixa o painel inteiro dentro da janela, com uma margem. */
const fitPosition = (pos: FloatingPanelPosition, size: FloatingPanelSize, vp: Viewport): FloatingPanelPosition => ({
  x: Math.round(Math.min(Math.max(MARGIN, pos.x), Math.max(MARGIN, vp.width - size.width - MARGIN))),
  y: Math.round(Math.min(Math.max(MARGIN, pos.y), Math.max(MARGIN, vp.height - size.height - MARGIN))),
});
const placed = (placement: FloatingPanelPlacement, size: FloatingPanelSize, vp: Viewport, rtl: boolean): FloatingPanelPosition => {
  if (placement === "center") return { x: (vp.width - size.width) / 2, y: (vp.height - size.height) / 2 };
  const [block, side] = placement.split("-") as ["top" | "bottom", "start" | "end"];
  const left = (side === "start") !== rtl;
  return { x: left ? MARGIN * 2 : vp.width - size.width - MARGIN * 2, y: block === "top" ? MARGIN * 2 : vp.height - size.height - MARGIN * 2 };
};

/**
 * FloatingPanel: janela solta sobre a página (propriedades, câmera, ajuda). Arrasta pelo título,
 * redimensiona pelo canto e minimiza; é um diálogo não modal, então o foco não fica preso. Quem não
 * arrasta usa o menu Mover e redimensionar: lugares prontos, maior e menor, ou setas do teclado.
 */
export function FloatingPanel({
  title,
  children,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  minimized: minimizedProp,
  defaultMinimized = false,
  onMinimizedChange,
  position: positionProp,
  defaultPosition,
  onPositionChange,
  placement = "bottom-end",
  size: sizeProp,
  defaultSize = { width: 360, height: 280 },
  onSizeChange,
  minSize = { width: 240, height: 160 },
  resizable = true,
  minimizable = true,
  closable = true,
  className,
  style,
  onKeyDown,
  ...rest
}: FloatingPanelProps) {
  const m = useComponentMessages("floatingPanel", enMessages.floatingPanel);
  const { portal } = useContext(Context);
  const titleId = useId();
  const panel = useRef<HTMLElement>(null);
  const arrangeButton = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
  const [minimized, setMinimized] = useControlled(minimizedProp, defaultMinimized, onMinimizedChange);
  const [size, setSize] = useControlled(sizeProp, defaultSize, onSizeChange);
  const [positionState, setPosition] = useControlled<FloatingPanelPosition | undefined>(positionProp, defaultPosition, (p) => p && onPositionChange?.(p));
  const [viewport, setViewport] = useState<Viewport | null>(null);
  const [rtl, setRtl] = useState(false);
  const [barHeight, setBarHeight] = useState(44);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mode, setMode] = useState<null | { kind: "move" | "resize"; position: FloatingPanelPosition; size: FloatingPanelSize }>(null);
  const [announcement, setAnnouncement] = useState("");

  // A janela pode mudar de tamanho: o painel é medido de novo e volta para dentro dela.
  useIsoLayoutEffect(() => {
    const measure = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  useIsoLayoutEffect(() => {
    if (!open || !panel.current) return;
    setRtl(getComputedStyle(panel.current).direction === "rtl");
    const bar = panel.current.querySelector<HTMLElement>("[data-floating-panel-bar]");
    if (bar) setBarHeight(bar.offsetHeight);
  }, [open, viewport]);

  // Abriu depois de fechado: o foco vai para o painel e volta, ao fechar, para onde estava.
  const wasOpen = useRef(open);
  useEffect(() => {
    if (open && !wasOpen.current) {
      returnTo.current = document.activeElement as HTMLElement | null;
      panel.current?.focus();
    }
    if (!open && wasOpen.current && returnTo.current?.isConnected) returnTo.current.focus();
    wasOpen.current = open;
  }, [open]);

  if (!open || !viewport) return null;

  const fitted = fitSize(size, minSize, viewport);
  const shown = { width: fitted.width, height: minimized ? barHeight : fitted.height };
  const position = fitPosition(positionState ?? placed(placement, fitted, viewport, rtl), shown, viewport);

  const moveTo = (next: FloatingPanelPosition) => setPosition(fitPosition(next, shown, viewport));
  const resizeTo = (next: FloatingPanelSize, anchorEnd = rtl) => {
    const s = fitSize({ width: Math.max(minSize.width, next.width), height: Math.max(minSize.height, next.height) }, minSize, viewport);
    setSize(s);
    // No RTL o canto de redimensionar fica à esquerda: a borda direita fica parada e a esquerda anda.
    const x = anchorEnd ? position.x + fitted.width - s.width : position.x;
    setPosition(fitPosition({ x, y: position.y }, s, viewport));
  };
  const close = () => {
    setMode(null);
    setOpen(false);
  };
  const startMode = (kind: "move" | "resize") => {
    setMode({ kind, position, size: fitted });
    setAnnouncement(kind === "move" ? m.moveHint : m.resizeHint);
    // O menu fecha e devolve o foco ao botão; o painel pega o foco logo depois.
    setTimeout(() => panel.current?.focus(), 0);
  };
  const endMode = (cancel: boolean) => {
    if (cancel && mode) {
      setSize(mode.size);
      setPosition(mode.position);
    }
    setMode(null);
    setAnnouncement(cancel ? m.cancelled : m.done);
    arrangeButton.current?.focus();
  };

  const keys = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (mode) {
      const step = event.shiftKey ? (mode.kind === "move" ? BIG_STEP : SIZE_STEP) : STEP;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
      if (d) {
        event.preventDefault();
        if (mode.kind === "move") moveTo({ x: position.x + d[0], y: position.y + d[1] });
        // Seta para a direita alarga, para cima encurta, nos dois sentidos de escrita.
        else resizeTo({ width: fitted.width + d[0], height: fitted.height + d[1] }, false);
      } else if (event.key === "Enter" || event.key === "Escape") {
        event.preventDefault();
        endMode(event.key === "Escape");
      }
      return;
    }
    if (event.key === "Escape" && closable && !menuOpen) {
      event.preventDefault();
      close();
    }
  };

  const drag = (kind: "move" | "resize") => (event: ReactPointerEvent<HTMLElement>) => {
    // Botões e o menu ficam dentro da barra: apertar neles não arrasta. Capturar o ponteiro ali mandaria
    // o clique para a barra, e o item do menu nunca seria escolhido.
    if (event.button !== 0 || (kind === "move" && (event.target as Element).closest("button, a, input, [role='menu'], [role='menuitem']"))) return;
    event.preventDefault();
    const node = event.currentTarget;
    node.setPointerCapture(event.pointerId);
    const start = { x: event.clientX, y: event.clientY, position, size: fitted };
    const moveListener = (e: PointerEvent) => {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (kind === "move") setPosition(fitPosition({ x: start.position.x + dx, y: start.position.y + dy }, shown, viewport));
      else {
        const width = Math.max(minSize.width, start.size.width + (rtl ? -dx : dx));
        const height = Math.max(minSize.height, start.size.height + dy);
        const s = fitSize({ width, height }, minSize, viewport);
        setSize(s);
        if (rtl) setPosition(fitPosition({ x: start.position.x + start.size.width - s.width, y: start.position.y }, s, viewport));
      }
    };
    const up = () => {
      node.removeEventListener("pointermove", moveListener);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", up);
    };
    node.addEventListener("pointermove", moveListener);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
  };

  const spot = (placement: FloatingPanelPlacement) => () => moveTo(placed(placement, shown, viewport, rtl));
  const entries: MenuEntry[] = [
    { id: "move", label: m.move, onSelect: () => startMode("move") },
    ...(resizable && !minimized ? [{ id: "resize", label: m.resize, onSelect: () => startMode("resize") }] : []),
    { type: "separator" },
    { id: "top-left", label: m.topLeft, onSelect: spot(rtl ? "top-end" : "top-start") },
    { id: "top-right", label: m.topRight, onSelect: spot(rtl ? "top-start" : "top-end") },
    { id: "bottom-left", label: m.bottomLeft, onSelect: spot(rtl ? "bottom-end" : "bottom-start") },
    { id: "bottom-right", label: m.bottomRight, onSelect: spot(rtl ? "bottom-start" : "bottom-end") },
    { id: "center", label: m.center, onSelect: spot("center") },
    ...(resizable && !minimized
      ? ([
          { type: "separator" },
          { id: "larger", label: m.larger, onSelect: () => resizeTo({ width: fitted.width + SIZE_STEP, height: fitted.height + SIZE_STEP }) },
          { id: "smaller", label: m.smaller, onSelect: () => resizeTo({ width: fitted.width - SIZE_STEP, height: fitted.height - SIZE_STEP }) },
        ] as MenuEntry[])
      : []),
  ];

  const node = (
    <section
      {...rest}
      ref={panel}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={cn(styles.panel, className)}
      data-minimized={minimized || undefined}
      data-mode={mode?.kind}
      style={{ ...style, left: position.x, top: position.y, width: shown.width, height: minimized ? undefined : shown.height }}
      onKeyDown={keys}
    >
      <header className={styles.bar} data-floating-panel-bar="" onPointerDown={drag("move")}>
        <h2 id={titleId} className={styles.title}>{title}</h2>
        <Menu open={menuOpen} onOpenChange={setMenuOpen} ariaLabel={m.arrange(title)} align="end" entries={entries}>
          <IconButton ref={arrangeButton} size="sm" aria-label={m.arrange(title)} icon={moveIcon} onClick={() => setMenuOpen(!menuOpen)} />
        </Menu>
        {minimizable && (
          <IconButton size="sm" aria-label={minimized ? m.restore(title) : m.minimize(title)} aria-expanded={!minimized} icon={minimized ? restoreIcon : minimizeIcon} onClick={() => { setMode(null); setMinimized(!minimized); }} />
        )}
        {closable && <IconButton size="sm" aria-label={m.close(title)} icon={closeIcon} onClick={close} />}
      </header>
      <div className={styles.body} hidden={minimized}>{children}</div>
      {resizable && !minimized && <div className={styles.corner} aria-hidden="true" onPointerDown={drag("resize")} />}
      <span className={styles.srOnly} role="status">{announcement}</span>
    </section>
  );
  return portal ? createPortal(node, portal) : node;
}
