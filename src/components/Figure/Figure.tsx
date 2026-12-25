"use client";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { hasContent, regionName } from "./hasContent";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import styles from "./Figure.module.css";

declare const process: { env: { NODE_ENV?: string } };

/** How wide the figure is: the text measure, the whole column, or the whole screen. */
export type FigureSpan = "text" | "wide" | "bleed";
/** What happens when the figure is narrow, as on a phone: the image shrinks, or it stays wider and scrolls sideways. */
export type FigureNarrow = "fit" | "scroll";

/** Props for the Figure component. */
export interface FigureProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Image address. Leave it out and pass `children` for a chart in HTML or a `CompareSlider`. */
  src?: string;
  /** Text alternative of the image. Required with `src`; empty only when the caption already says everything the image shows. */
  alt?: string;
  /** Intrinsic width of the image in px, so the page keeps its place before it loads. */
  width?: number;
  /** Intrinsic height of the image in px. */
  height?: number;
  /** Caption under the image, in a real `<figcaption>`. It also names the scroll area. */
  caption?: ReactNode;
  /** Content in place of the image: a chart in HTML, a table, a `CompareSlider`. */
  children?: ReactNode;
  /** `text` stays on the text measure; inside `Prose`, `wide` takes the whole column and `bleed` the whole screen, while the text stays on the measure. Default `text`. */
  span?: FigureSpan;
  /** `fit` shrinks the image to the column; `scroll` keeps it wider than the column when the figure is 40rem or narrower (`--figure-scroll-width`, default `182cqi`, 182% of the column) and scrolls it sideways; on a phone the area goes edge to edge. Default `fit`. */
  narrow?: FigureNarrow;
  /** Name of the scroll area, ahead of the caption: use it when the caption does not say what the image shows. Without both, the area takes the `alt`, then `aria-label`. */
  scrollLabel?: string;
}

/**
 * Figure: imagem ou conteúdo com legenda num `<figure>` real. Dentro do Prose, `wide` e `bleed`
 * saem da medida do texto (o Prose abre a largura só quando tem uma delas como filha direta). Com
 * `narrow="scroll"`, a área que de fato rola entra no Tab como região com nome, como pede o
 * WCAG 2.1.1 para conteúdo que só aparece rolando; quando a imagem cabe, ela sai do Tab.
 */
export const Figure = forwardRef<HTMLElement, FigureProps>(function Figure(
  { src, alt, width, height, caption, children, span = "text", narrow = "fit", scrollLabel, className, ...rest },
  ref,
) {
  const captionId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  // Começa focável (no servidor não há medida); depois segue a medida real da área.
  const [scrollable, setScrollable] = useState(true);
  const scroll = narrow === "scroll";
  const hasCaption = hasContent(caption);
  const name = regionName({ scrollLabel, caption, alt, ariaLabel: rest["aria-label"] });
  const captionNames = name.kind === "caption";
  const label = name.kind === "label" ? name.label : undefined;
  useEffect(() => {
    const area = scrollRef.current;
    const track = area?.firstElementChild as HTMLElement | null | undefined;
    if (!scroll || !area || !track) return;
    // Mede a rolagem real da área: inclui um gráfico dentro de invólucro, e o recuo só existe
    // enquanto a faixa passa da tela (o CSS o põe na sobra quando ela cabe).
    const update = () => setScrollable(area.scrollWidth > area.clientWidth);
    update();
    // Media query que muda só o espaçamento não muda caixa nenhuma: a janela também avisa.
    window.addEventListener("resize", update);
    const observers: { disconnect(): void }[] = [{ disconnect: () => window.removeEventListener("resize", update) }];
    if (typeof ResizeObserver !== "undefined") {
      // Todo o conteúdo, nas duas caixas: um gráfico aninhado que cresce por media query, ou um
      // padding que muda só uma delas (a de borda ou a de conteúdo), muda a rolagem.
      const content = new ResizeObserver(update);
      const border = new ResizeObserver(update);
      const watch = () => {
        content.disconnect();
        border.disconnect();
        content.observe(area);
        content.observe(track);
        for (const element of Array.from(track.querySelectorAll("*"))) {
          content.observe(element);
          border.observe(element, { box: "border-box" });
        }
      };
      watch();
      observers.push(content, border);
      // Conteúdo trocado (um gráfico que chega depois do carregando) passa a ser observado.
      if (typeof MutationObserver !== "undefined") {
        const mutation = new MutationObserver(() => { watch(); update(); });
        mutation.observe(track, { childList: true, subtree: true, attributes: true, characterData: true });
        observers.push(mutation);
      }
    }
    return () => observers.forEach((observer) => observer.disconnect());
  }, [scroll]);
  useEffect(() => {
    if (!isDevelopment()) return;
    if (src && alt === undefined)
      console.warn('Refy Figure: pass alt with src. Use alt="" only when the caption already says everything the image shows.');
    if (scroll && !captionNames && !label)
      console.warn("Refy Figure: the scroll area needs a name. Pass caption, scrollLabel or aria-label.");
  }, [src, alt, scroll, captionNames, label]);
  const media = children ?? <img className={styles.image} src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />;
  const named = captionNames || Boolean(label);
  const focusable = scroll && scrollable && named;
  return (
    <figure ref={ref} data-refy-figure="" data-span={span} data-narrow={narrow} className={cn(styles.figure, className)} {...rest}>
      <div className={styles.frame}>
        {scroll ? (
          <div ref={scrollRef} className={styles.scroll}
            role={focusable ? "region" : undefined}
            tabIndex={focusable ? 0 : undefined}
            aria-labelledby={focusable && captionNames ? captionId : undefined}
            aria-label={focusable && !captionNames ? label : undefined}>
            <div className={styles.track} data-refy-figure-children={children == null ? undefined : ""}>{media}</div>
          </div>
        ) : children == null ? (
          media
        ) : (
          <div data-refy-figure-children="">{media}</div>
        )}
      </div>
      {hasCaption && <figcaption id={captionId} className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
});


function isDevelopment() {
  try {
    return process.env.NODE_ENV !== "production";
  } catch {
    return false;
  }
}
