"use client";
import { forwardRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import type { BottomNavAction, BottomNavCoreProps, BottomNavItem, BottomNavPosition } from "../../contracts/bottom-nav";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import styles from "./BottomNav.module.css";

export type { BottomNavAction, BottomNavItem, BottomNavPosition };

/** Props for the BottomNav component. */
export interface BottomNavProps extends BottomNavCoreProps, Omit<HTMLAttributes<HTMLElement>, "children" | "onSelect" | "defaultValue"> {}

/**
 * BottomNav: abas no rodapé do celular para a navegação principal (3 a 5 destinos).
 * `nav` com nome, lista de links (`href`) ou botões (`onSelect`); o destino atual recebe
 * `aria-current="page"`. Ícone e rótulo sempre visíveis, aviso (ponto ou contador) com texto para
 * leitor de tela, ação central opcional elevada e área segura do rodapé (`env(safe-area-inset-bottom)`).
 */
export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(function BottomNav(
  { items, value: valueProp, defaultValue, onSelect, action, label, max = 99, position = "sticky", className, ...rest },
  ref,
) {
  const m = useComponentMessages("bottomNav", enMessages.bottomNav);
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;

  const select = (item: BottomNavItem) => {
    if (item.disabled) return;
    if (valueProp === undefined) setInner(item.id);
    onSelect?.(item.id);
  };

  const cell = (item: BottomNavItem) => {
    const current = item.id === value;
    const count = typeof item.badge === "number" ? item.badge : 0;
    const dot = item.badge === true;
    const hasBadge = dot || count > 0;
    const spoken = item.badgeLabel ?? (dot ? m.dot : m.count(count));
    const content: ReactNode = (
      <>
        <span className={styles.icon} aria-hidden="true">
          {item.icon}
          {/* O número vem do CSS (attr): o nome falado é o aria-label, e o "3" solto não entra nele. */}
          {hasBadge && <span className={cn(styles.badge, dot && styles.dot)} data-count={dot ? undefined : count > max ? `${max}+` : String(count)} />}
        </span>
        <span className={styles.label}>{item.label}</span>
      </>
    );
    const common = {
      className: cn(styles.item, current && styles.current),
      "aria-current": current ? ("page" as const) : undefined,
      // Com aviso, o nome falado leva o rótulo visível e o texto do aviso: "Inbox, 3 new".
      "aria-label": hasBadge ? `${item.label}, ${spoken}` : undefined,
    };
    return (
      <li key={item.id} className={styles.cell}>
        {item.href && !item.disabled ? (
          <a {...common} href={item.href} onClick={() => select(item)}>
            {content}
          </a>
        ) : item.href ? (
          <a {...common} role="link" aria-disabled="true">
            {content}
          </a>
        ) : (
          <button {...common} type="button" disabled={item.disabled} onClick={() => select(item)}>
            {content}
          </button>
        )}
      </li>
    );
  };

  const middle = Math.ceil(items.length / 2);
  const center = action && (
    <li key="__action" className={cn(styles.cell, styles.actionCell)}>
      {action.href ? (
        <a className={styles.action} href={action.href} aria-label={action.label} onClick={action.onSelect}>
          <span className={styles.actionIcon} aria-hidden="true">{action.icon}</span>
        </a>
      ) : (
        <button type="button" className={styles.action} aria-label={action.label} onClick={action.onSelect}>
          <span className={styles.actionIcon} aria-hidden="true">{action.icon}</span>
        </button>
      )}
    </li>
  );

  return (
    <nav ref={ref} aria-label={label ?? m.label} className={cn(styles.bar, styles[position], className)} {...rest}>
      <ul className={styles.list}>
        {action ? [...items.slice(0, middle).map(cell), center, ...items.slice(middle).map(cell)] : items.map(cell)}
      </ul>
    </nav>
  );
});
