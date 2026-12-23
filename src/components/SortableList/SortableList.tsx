"use client";
import { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, PointerEvent } from "react";
import type { SortableItem, SortableListCoreProps, SortableListOrientation, SortableMove } from "../../contracts/sortable-list";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import styles from "./SortableList.module.css";

export type { SortableItem, SortableListOrientation, SortableMove };

/** Props for the SortableList component. */
export interface SortableListProps extends SortableListCoreProps, Omit<HTMLAttributes<HTMLUListElement>, "children" | "onChange"> {}

type Grab = { id: string; from: number; snapshot: SortableItem[] };
type Drag = {
  id: string;
  from: number;
  pointerId: number;
  handle: HTMLElement;
  startX: number;
  startY: number;
  x: number;
  y: number;
  scroller: Element;
  scrollStart: number;
  active: boolean;
  to: number;
};

const EDGE = 40;
const signature = (items: SortableItem[]) => items.map((item) => `${item.id}\u0000${item.label}\u0000${item.disabled ? 1 : 0}`).join("\u0001");

/** Contêiner rolável mais próximo no eixo; sem nenhum, a própria página. */
function scrollParent(node: HTMLElement, horizontal: boolean): Element {
  const doc = node.ownerDocument;
  for (let el = node.parentElement; el && el !== doc.body; el = el.parentElement) {
    const style = getComputedStyle(el);
    const overflow = horizontal ? style.overflowX : style.overflowY;
    const room = horizontal ? el.scrollWidth > el.clientWidth : el.scrollHeight > el.clientHeight;
    if (room && /(auto|scroll)/.test(overflow)) return el;
  }
  return doc.scrollingElement ?? doc.documentElement;
}

/**
 * SortableList: reordenar arrastando pela alça, com teclado completo. A alça é um botão "Reorder
 * <item>": Espaço ou Enter pega, as setas movem, Espaço ou Enter solta e Esc devolve à posição de
 * antes. Cada passo é anunciado numa região live. No ponteiro (mouse, toque, caneta) o item segue o
 * dedo, uma linha marca o destino e a lista rola sozinha perto da borda. `onReorder` sai uma vez por
 * movimento concluído.
 */
export const SortableList = forwardRef<HTMLUListElement, SortableListProps>(function SortableList(
  { label, items, onReorder, renderItem, orientation = "vertical", disabled = false, className, ...rest },
  ref,
) {
  const m = useComponentMessages("sortableList", enMessages.sortableList);
  const instructionsId = useId();
  const horizontal = orientation === "horizontal";
  const [order, setOrder] = useState(items);
  const seen = useRef(signature(items));
  const [grab, setGrab] = useState<Grab | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const [live, setLive] = useState("");
  const listRef = useRef<HTMLUListElement | null>(null);
  const drag = useRef<Drag | null>(null);
  const moving = useRef(false);
  const refocus = useRef<string | null>(null);
  // Sem arrastar (WCAG 2.5.7): um toque na alça pega, um toque em outra alça solta ali.
  const placing = useRef(false);
  const dragged = useRef(false);
  // Espaço e Enter já agiram em `keys`; o clique que o navegador gera depois não repete.
  const keyClick = useRef(false);

  // A lista segue `items` quando o app manda outra ordem; sem isso, guarda a ordem que a pessoa fez.
  useEffect(() => {
    const next = signature(items);
    if (next === seen.current) return;
    seen.current = next;
    setOrder(items);
    setGrab(null);
  }, [items]);

  const handleOf = (id: string) => listRef.current?.querySelector<HTMLButtonElement>(`[data-sortable-handle="${CSS.escape(id)}"]`);
  const itemOf = (id: string) => listRef.current?.querySelector<HTMLLIElement>(`[data-sortable-item="${CSS.escape(id)}"]`);

  // O Chrome tira o foco de um nó que o React move no DOM: depois de cada passo, o foco volta à alça.
  useLayoutEffect(() => {
    const id = refocus.current;
    refocus.current = null;
    if (id && handleOf(id) !== listRef.current?.ownerDocument.activeElement) handleOf(id)?.focus();
    moving.current = false;
  });

  const finish = (next: SortableItem[], id: string, from: number) => {
    const to = next.findIndex((item) => item.id === id);
    seen.current = signature(next);
    if (to !== from) onReorder?.(next, { from, to });
  };

  const pick = (item: SortableItem, index: number) => {
    setGrab({ id: item.id, from: index, snapshot: order });
    setLive(m.picked(item.label, index + 1, order.length));
  };
  const drop = () => {
    if (!grab) return;
    const index = order.findIndex((item) => item.id === grab.id);
    setLive(m.dropped(order[index].label, index + 1, order.length));
    setGrab(null);
    finish(order, grab.id, grab.from);
  };
  const cancelGrab = (keepFocus = true) => {
    if (!grab) return;
    const item = grab.snapshot[grab.from];
    moving.current = true;
    refocus.current = keepFocus ? grab.id : null;
    setOrder(grab.snapshot);
    setGrab(null);
    setLive(m.cancelled(item.label, grab.from + 1, grab.snapshot.length));
  };
  const shift = (to: number) => {
    if (!grab) return;
    const from = order.findIndex((item) => item.id === grab.id);
    const target = Math.max(0, Math.min(order.length - 1, to));
    if (target === from) return;
    const next = order.slice();
    const [item] = next.splice(from, 1);
    next.splice(target, 0, item);
    moving.current = true;
    refocus.current = item.id;
    setOrder(next);
    setLive(m.moved(item.label, target + 1, next.length));
  };

  const keys = (event: KeyboardEvent<HTMLButtonElement>, item: SortableItem, index: number) => {
    if (event.key === "Escape" && drag.current?.active) {
      event.preventDefault();
      stopDrag(true);
      return;
    }
    // Com o foco em outra alça (o toque foi cancelado no meio), Esc ainda devolve o item pego.
    if (event.key === "Escape" && grab && grab.id !== item.id) {
      event.preventDefault();
      cancelGrab(false);
      return;
    }
    const locked = disabled || item.disabled;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      keyClick.current = true;
      if (event.repeat || locked) return;
      // Um arraste que ainda não começou (botão do mouse preso) não convive com o teclado.
      if (drag.current) stopDrag(true);
      if (grab?.id === item.id) drop();
      else if (grab) {
        // O item pego ficou para trás (o foco saiu sem soltar): volta ao lugar e o novo é pego.
        const original = grab.snapshot;
        cancelGrab(false);
        setGrab({ id: item.id, from: original.findIndex((entry) => entry.id === item.id), snapshot: original });
        setLive(m.picked(item.label, original.findIndex((entry) => entry.id === item.id) + 1, original.length));
      } else pick(item, index);
      return;
    }
    if (grab?.id !== item.id) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const back = horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
    const forward = horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
    if (event.key === back) shift(index - 1);
    else if (event.key === forward) shift(index + 1);
    else if (event.key === "Home") shift(0);
    else if (event.key === "End") shift(order.length - 1);
    else if (event.key === "Escape") cancelGrab();
    else return;
    event.preventDefault();
  };

  // Ponteiro: o item acompanha o dedo; o destino sai dos pontos médios dos outros itens.
  const locate = (d: Drag) => {
    const others = order.filter((item) => item.id !== d.id);
    let to = 0;
    for (const other of others) {
      const box = itemOf(other.id)?.getBoundingClientRect();
      if (!box) continue;
      const middle = horizontal ? box.left + box.width / 2 : box.top + box.height / 2;
      const rtl = horizontal && listRef.current && getComputedStyle(listRef.current).direction === "rtl";
      if (rtl ? (d.x < middle) : (horizontal ? d.x : d.y) > middle) to += 1;
    }
    d.to = to;
    setDropAt(to);
    const scroll = horizontal ? d.scroller.scrollLeft : d.scroller.scrollTop;
    const el = itemOf(d.id);
    el?.style.setProperty("--sortable-drag-x", horizontal ? `${d.x - d.startX + scroll - d.scrollStart}px` : "0px");
    el?.style.setProperty("--sortable-drag-y", horizontal ? "0px" : `${d.y - d.startY + scroll - d.scrollStart}px`);
  };
  const stopDrag = (cancelled: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.handle.hasPointerCapture(d.pointerId)) d.handle.releasePointerCapture(d.pointerId);
    const el = itemOf(d.id);
    el?.style.removeProperty("--sortable-drag-x");
    el?.style.removeProperty("--sortable-drag-y");
    setDragId(null);
    setDropAt(null);
    if (!d.active) return;
    // Só um arraste que terminou solta um clique depois; um cancelado não.
    dragged.current = !cancelled;
    const item = order[d.from];
    if (cancelled) {
      setLive(m.cancelled(item.label, d.from + 1, order.length));
      return;
    }
    const next = order.filter((entry) => entry.id !== d.id);
    next.splice(d.to, 0, item);
    moving.current = true;
    refocus.current = item.id;
    setOrder(next);
    setLive(m.moved(item.label, d.to + 1, next.length));
    finish(next, d.id, d.from);
  };

  const pointerDown = (event: PointerEvent<HTMLButtonElement>, item: SortableItem, index: number) => {
    dragged.current = false;
    keyClick.current = false;
    // Com um item pego, o toque em uma alça é o destino, não um arraste: o foco que sai não cancela.
    if (grab) {
      placing.current = event.button === 0;
      return;
    }
    placing.current = false;
    if (disabled || item.disabled || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    const scroller = scrollParent(event.currentTarget, horizontal);
    drag.current = {
      id: item.id,
      from: index,
      pointerId: event.pointerId,
      handle: event.currentTarget,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      scroller,
      scrollStart: horizontal ? scroller.scrollLeft : scroller.scrollTop,
      active: false,
      to: index,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || event.pointerId !== d.pointerId) return;
    // Pegou pelo teclado com o botão preso: o ponteiro não arrasta mais.
    if (grab) {
      stopDrag(true);
      return;
    }
    d.x = event.clientX;
    d.y = event.clientY;
    if (!d.active) {
      if (Math.hypot(d.x - d.startX, d.y - d.startY) < 4) return;
      d.active = true;
      setDragId(d.id);
      setLive(m.picked(order[d.from].label, d.from + 1, order.length));
    }
    locate(d);
  };

  // Rolagem automática perto da borda do contêiner (ou da janela) enquanto arrasta.
  useEffect(() => {
    if (!dragId) return;
    const view = listRef.current?.ownerDocument.defaultView;
    if (!view) return;
    let frame = 0;
    let last = view.performance.now();
    const step = (now: number) => {
      const elapsed = Math.min(32, now - last);
      last = now;
      const d = drag.current;
      if (!d?.active) return;
      const doc = view.document;
      const page = d.scroller === doc.scrollingElement || d.scroller === doc.documentElement;
      const box = page ? { top: 0, left: 0, bottom: view.innerHeight, right: view.innerWidth } : d.scroller.getBoundingClientRect();
      const point = horizontal ? d.x : d.y;
      const start = horizontal ? box.left : box.top;
      const end = horizontal ? box.right : box.bottom;
      const direction = point > end - EDGE ? 1 : point < start + EDGE ? -1 : 0;
      if (direction) {
        const before = horizontal ? d.scroller.scrollLeft : d.scroller.scrollTop;
        const amount = direction * Math.max(1, elapsed * 0.6);
        if (horizontal) d.scroller.scrollLeft += amount;
        else d.scroller.scrollTop += amount;
        if ((horizontal ? d.scroller.scrollLeft : d.scroller.scrollTop) !== before) locate(d);
      }
      frame = view.requestAnimationFrame(step);
    };
    frame = view.requestAnimationFrame(step);
    return () => view.cancelAnimationFrame(frame);
  });

  const tap = (item: SortableItem, index: number) => {
    // O clique que vem do teclado já passou por `keys`; o que sobra de um arraste não conta. Um clique
    // de tecnologia assistiva, sem tecla nem ponteiro, vale como toque.
    const fromKey = keyClick.current;
    const wasDrag = dragged.current;
    keyClick.current = false;
    dragged.current = false;
    placing.current = false;
    if (fromKey || wasDrag || disabled || item.disabled) return;
    if (!grab) {
      pick(item, index);
      return;
    }
    if (grab.id === item.id) {
      drop();
      return;
    }
    const from = order.findIndex((entry) => entry.id === grab.id);
    const next = order.slice();
    const [moved] = next.splice(from, 1);
    next.splice(index, 0, moved);
    moving.current = true;
    refocus.current = moved.id;
    setOrder(next);
    setGrab(null);
    setLive(m.dropped(moved.label, index + 1, next.length));
    finish(next, moved.id, grab.from);
  };

  const others = dragId ? order.filter((item) => item.id !== dragId) : [];
  const markerFor = (id: string): "before" | "after" | undefined => {
    if (dropAt === null || !dragId) return undefined;
    if (dropAt < others.length) return others[dropAt].id === id ? "before" : undefined;
    return others[others.length - 1]?.id === id ? "after" : undefined;
  };

  return (
    <>
      <ul
        ref={(node) => {
          listRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        aria-label={label}
        className={cn(styles.list, horizontal && styles.horizontal, (grab || dragId) && styles.sorting, className)}
        {...rest}
      >
        {order.map((item, index) => {
          const locked = disabled || Boolean(item.disabled);
          const lifted = grab?.id === item.id || dragId === item.id;
          return (
            <li
              key={item.id}
              data-sortable-item={item.id}
              data-drop={markerFor(item.id)}
              className={cn(styles.item, lifted && styles.lifted, dragId === item.id && styles.dragging, locked && styles.locked)}
            >
              <button
                type="button"
                data-sortable-handle={item.id}
                className={styles.handle}
                aria-label={m.handle(item.label)}
                aria-describedby={instructionsId}
                aria-pressed={grab?.id === item.id}
                aria-disabled={locked || undefined}
                onKeyDown={(event) => keys(event, item, index)}
                onBlur={() => {
                  keyClick.current = false;
                  if (grab?.id === item.id && !moving.current && !placing.current) cancelGrab(false);
                }}
                onClick={() => tap(item, index)}
                onKeyUp={(event) => {
                  if (event.key === " " || event.key === "Enter") setTimeout(() => (keyClick.current = false));
                }}
                onPointerDown={(event) => pointerDown(event, item, index)}
                onPointerMove={pointerMove}
                onPointerUp={() => stopDrag(false)}
                onPointerCancel={() => {
                  if (placing.current) {
                    placing.current = false;
                    cancelGrab(false);
                  }
                  stopDrag(true);
                }}
                onLostPointerCapture={() => drag.current && stopDrag(false)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="9" cy="6" r="1.6" />
                  <circle cx="15" cy="6" r="1.6" />
                  <circle cx="9" cy="12" r="1.6" />
                  <circle cx="15" cy="12" r="1.6" />
                  <circle cx="9" cy="18" r="1.6" />
                  <circle cx="15" cy="18" r="1.6" />
                </svg>
              </button>
              <div className={styles.content}>
                {renderItem ? (
                  renderItem(item, index)
                ) : (
                  <>
                    <span className={styles.label}>{item.label}</span>
                    {item.description && <span className={styles.description}>{item.description}</span>}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <span id={instructionsId} className={styles.srOnly}>
        {m.instructions}
      </span>
      <span className={styles.srOnly} aria-live="assertive" aria-atomic="true">
        {live}
      </span>
    </>
  );
});
