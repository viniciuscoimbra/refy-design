"use client";
import { useState } from "react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Fab } from "../Fab";
import { Menu, type MenuEntry } from "../Menu";
import styles from "./FabMenu.module.css";

import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export interface FabMenuAction {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** @deprecated Use tone: "danger". */
  danger?: boolean;
  /** "danger" marks a destructive action, in red. */
  tone?: "danger";
  onSelect?: () => void;
}

export interface FabMenuProps {
  /** Three to five short actions is the recommended use. */
  actions: FabMenuAction[];
  /** Accessible name of the closed trigger. */
  label?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (id: string) => void;
  align?: "start" | "end";
  /** `inline` (default): stays where it is placed. `bottom-end` and `bottom-start`: fixed to a bottom corner of the screen, above the safe area, and does not scroll with the content. */
  placement?: "inline" | "bottom-end" | "bottom-start";
  className?: string;
}

const PlusIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

/**
 * FabMenu — ação flutuante que revela um Menu canônico acima do gatilho.
 * Menu continua dono dos itens, teclado, foco ativo, Escape e clique externo.
 */
export function FabMenu({
  actions,
  label: labelProp,
  open,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  align = "end",
  placement = "inline",
  className,
}: FabMenuProps) {
  const m = useComponentMessages("fabMenu", enMessages.fabMenu);
  const label = labelProp ?? m.open;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  function setOpen(next: boolean) {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  }

  const entries: MenuEntry[] = actions.map((action) => ({
    type: "item",
    id: action.id,
    label: action.label,
    icon: action.icon,
    disabled: action.disabled,
    tone: action.tone ?? (action.danger ? "danger" : undefined),
    onSelect: action.onSelect,
  }));

  return (
    <div className={cn(styles.host, placement !== "inline" && styles.fixed, placement === "bottom-start" && styles.start, className)} data-open={isOpen || undefined}>
      {isOpen && <div className={styles.scrim} aria-hidden="true" />}
      <Menu
        open={isOpen}
        onOpenChange={setOpen}
        onSelect={onSelect}
        entries={entries}
        align={align}
        side="top"
        className={styles.menuHost}
      >
        <Fab
          icon={PlusIcon}
          label={isOpen ? m.close : label}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          onClick={() => setOpen(!isOpen)}
          className={cn(styles.trigger, isOpen && styles.triggerOpen)}
        />
      </Menu>
    </div>
  );
}
