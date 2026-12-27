import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import type { MediaRailCoreProps, MediaRailItem } from "../../contracts/media-rail";
import styles from "./MediaRail.module.css";

export type { MediaRailItem };

/** Props of the horizontal rail of media cards. */
export interface MediaRailProps extends MediaRailCoreProps, Omit<HTMLAttributes<HTMLUListElement>, "children"> {}

/**
 * MediaRail: trilho horizontal de cartões de mídia (mídia quadrada, título, apoio e detalhe), com a
 * borda de saída esmaecida. Rola de lado no toque, na roda e no teclado; o foco num cartão o traz
 * para a vista. Semântica de lista; cada cartão com `href` é um link. Para escolher um entre vários
 * com setas, é Carousel; para as fotos de uma mesma coisa, ImageGallery.
 */
export function MediaRail({ items, label, onItemPress, className, ...rest }: MediaRailProps) {
  return (
    <ul {...rest} className={cn(styles.rail, className)} role="list" aria-label={label}>
      {items.map((item) => {
        const body = (
          <>
            <span className={styles.media}>
              {item.media}
              {item.badge && (
                <span className={styles.badge} aria-hidden="true">
                  {item.badge}
                </span>
              )}
            </span>
            <strong className={styles.title}>{item.title}</strong>
            {item.subtitle && <small className={styles.subtitle}>{item.subtitle}</small>}
            {item.meta && <span className={styles.meta}>{item.meta}</span>}
          </>
        );
        return (
          <li key={item.key ?? item.title} className={styles.item}>
            {item.href ? (
              <a href={item.href} className={styles.card} onClick={onItemPress ? () => onItemPress(item) : undefined}>
                {body}
              </a>
            ) : onItemPress ? (
              <button type="button" className={cn(styles.card, styles.button)} onClick={() => onItemPress(item)}>
                {body}
              </button>
            ) : (
              <div className={styles.card}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
