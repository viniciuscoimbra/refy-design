import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import styles from "./Section.module.css";

export type SectionLayout = "split" | "stacked" | "columns";
export type SectionWidth = "auto" | "content" | "wide" | "full";

/** Props for the Section layout. */
export interface SectionProps extends HTMLAttributes<HTMLElement> {
  /** `split`: text and proof side by side; `stacked`: text above the proof; `columns`: the theme's column grid. */
  layout?: SectionLayout;
  /** In `split`, puts the proof before the text on wide screens (zigzag). On the phone, the text comes first. */
  reverse?: boolean;
  /** In `split`, gives the proof more width. */
  wide?: boolean;
  /** Page width of the section, read from the theme: `content` (`--section-width-content`, 72rem) for text, forms and grids, `wide` (`--section-width-wide`, 90rem) for a gallery without a title, `full` edge to edge. `content` and `wide` center the section with side padding. Default `auto` takes the parent's width. Under a SiteHeader, use `content` (on the Hero too), so the text lines up with the header; `wide` is wider than the SiteHeader, so a SectionHeader in it starts off the header's line. */
  width?: SectionWidth;
  /** The section's proof or media (in `split` and `stacked`). */
  aside?: ReactNode;
  children?: ReactNode;
}

/**
 * Section — bloco de página. `split` alterna texto e prova com `reverse`; `columns` distribui
 * os filhos pela grade do tema (`--section-columns`) e na ordem do tema (`--section-order-1..4`).
 */
export const Section = forwardRef<HTMLElement, SectionProps>(function Section(
  { layout = "split", reverse = false, wide = false, width = "auto", aside, className, children, ...rest },
  ref,
) {
  const sized = styles[`width-${width}`];
  if (layout === "columns")
    return <section ref={ref} className={cn(styles.columns, sized, className)} {...rest}>{children}</section>;
  return (
    <section
      ref={ref}
      className={cn(styles.section, styles[layout], reverse && styles.reverse, wide && styles.wide, sized, className)}
      {...rest}
    >
      <div className={styles.text}>{children}</div>
      {aside && <div className={styles.aside}>{aside}</div>}
    </section>
  );
});
