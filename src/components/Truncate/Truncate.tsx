"use client";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import type { TruncateCoreProps } from "../../contracts/truncate";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import styles from "./Truncate.module.css";

/** Props for the Truncate component. */
export interface TruncateProps extends TruncateCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Element that holds the text. Default "p"; use "div" when the text has blocks inside. */
  as?: "p" | "div";
}

/** Height of `lines` lines of the element; null when line-height is "normal" and cannot be read. */
function clampHeight(el: HTMLElement, lines: number) {
  const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
  return Number.isFinite(lineHeight) ? lineHeight * lines : null;
}

/**
 * Truncate: long text cut to `lines` lines with "Show more" and "Show less".
 * The button only appears when the text overflows (measured in the browser; none on the server).
 */
export const Truncate = forwardRef<HTMLDivElement, TruncateProps>(function Truncate(
  {
    children,
    lines = 3,
    expanded: expandedProp,
    defaultExpanded = false,
    onExpandedChange,
    moreLabel,
    lessLabel,
    fade = false,
    as: Tag = "p",
    className,
    style,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("truncate", enMessages.truncate);
  const contentId = `${useId()}-text`;
  const textRef = useRef<HTMLElement | null>(null);
  const [inner, setInner] = useState(defaultExpanded);
  const expanded = expandedProp ?? inner;
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const measure = () => {
      const limit = clampHeight(el, lines);
      // Aberto, o texto inteiro aparece: compara com a altura das linhas. Fechado, o corte já diz.
      const next = limit !== null ? el.scrollHeight > limit + 1 : el.scrollHeight > el.clientHeight + 1;
      setOverflows((before) => (limit === null && expanded ? before : next));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [lines, expanded, children]);

  const toggle = () => {
    const next = !expanded;
    if (expandedProp === undefined) setInner(next);
    onExpandedChange?.(next);
  };
  const clamped = overflows && !expanded;

  return (
    <div ref={ref} className={cn(styles.root, className)} style={style} {...rest}>
      <Tag
        ref={textRef as never}
        id={contentId}
        className={cn(styles.text, !expanded && styles.clamp, clamped && fade && styles.fade)}
        style={{ "--truncate-lines": lines } as CSSProperties}
        // Um link escondido pelo corte que recebe foco abre o texto: o foco nunca fica invisível.
        onFocusCapture={() => {
          if (clamped) toggle();
        }}
      >
        {children}
      </Tag>
      {overflows && (
        <button type="button" className={styles.toggle} aria-expanded={expanded} aria-controls={contentId} onClick={toggle}>
          {expanded ? (lessLabel ?? m.less) : (moreLabel ?? m.more)}
        </button>
      )}
    </div>
  );
});
