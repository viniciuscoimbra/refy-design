"use client";
import { useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, RefObject } from "react";
import type { BulkAction, BulkActionBarCoreProps, BulkActionBarPlacement } from "../../contracts/curated";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Button } from "../Button";
import { IconButton } from "../IconButton";
import { Menu } from "../Menu";
import styles from "./BulkActionBar.module.css";

export type { BulkAction, BulkActionBarPlacement };

/** Props for the BulkActionBar component. */
export interface BulkActionBarProps extends BulkActionBarCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Where the focus goes when the bar closes with the focus inside it (clear, Esc or the last action). Usually the table or list. */
  returnFocusRef?: RefObject<HTMLElement | null>;
}

const closeIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
const moreIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="5" cy="12" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="19" cy="12" r="1.8" />
  </svg>
);

/**
 * BulkActionBar: aparece quando há itens marcados ("3 selecionados"), com ações, "Selecionar todos"
 * e "Limpar seleção". A contagem é anunciada; Esc limpa; ao sumir, o foco volta para `returnFocusRef`.
 */
export function BulkActionBar({
  count,
  total,
  actions,
  onAction,
  onClear,
  onSelectAll,
  maxVisible = 3,
  placement = "inline",
  label,
  returnFocusRef,
  className,
  onKeyDown,
  ...rest
}: BulkActionBarProps) {
  const m = useComponentMessages("bulkActionBar", enMessages.bulkActionBar);
  const [menuOpen, setMenuOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const focusInside = useRef(false);
  const visible = actions.slice(0, maxVisible);
  const overflow = actions.slice(maxVisible);
  const open = count > 0;

  // A barra some com o foco dentro (limpar, Esc ou excluir tudo): o foco não pode cair no body.
  useLayoutEffect(() => {
    if (open || !focusInside.current) return;
    focusInside.current = false;
    returnFocusRef?.current?.focus();
  }, [open, returnFocusRef]);

  const clear = () => {
    focusInside.current = bar.current?.contains(document.activeElement) ?? false;
    onClear();
  };
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Escape" || menuOpen) return;
    event.preventDefault();
    clear();
  };
  const run = (id: string) => {
    focusInside.current = bar.current?.contains(document.activeElement) ?? false;
    onAction(id);
  };

  return (
    <>
      <span role="status" className={styles.srOnly}>{open ? m.selected(count) : ""}</span>
      {open && (
        <div
          ref={bar}
          role="group"
          aria-label={label ?? m.label}
          className={cn(styles.bar, styles[placement], className)}
          onKeyDown={keys}
          onFocus={() => { focusInside.current = true; }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) focusInside.current = false;
          }}
          {...rest}
        >
          <div className={styles.summary}>
            <strong className={styles.count} aria-hidden="true">{m.selected(count)}</strong>
            {onSelectAll && total != null && count < total && (
              <button type="button" className={styles.link} onClick={onSelectAll}>{m.selectAll(total)}</button>
            )}
          </div>
          <div className={styles.actions}>
            {visible.map((action) => (
              <Button
                key={action.id}
                size="sm"
                variant={action.tone === "danger" ? "danger" : "secondary"}
                leadingIcon={action.icon}
                disabled={action.disabled}
                onClick={() => run(action.id)}
              >
                {action.label}
              </Button>
            ))}
            {overflow.length > 0 && (
              <Menu
                open={menuOpen}
                onOpenChange={setMenuOpen}
                align="end"
                side={placement === "floating" ? "top" : "bottom"}
                ariaLabel={m.more}
                onSelect={run}
                entries={overflow.map((action) => ({ id: action.id, label: action.label, icon: action.icon, danger: action.tone === "danger", disabled: action.disabled }))}
              >
                <IconButton aria-label={m.more} variant="outline" size="sm" icon={moreIcon} onClick={() => setMenuOpen((v) => !v)} />
              </Menu>
            )}
            <span className={styles.divider} aria-hidden="true" />
            <IconButton aria-label={m.clear} title={m.clear} size="sm" icon={closeIcon} onClick={clear} />
          </div>
        </div>
      )}
    </>
  );
}
