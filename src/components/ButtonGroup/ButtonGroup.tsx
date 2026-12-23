"use client";
import { Children, cloneElement, isValidElement, useState } from "react";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactElement } from "react";
import { cn } from "../../lib/cn";
import styles from "./ButtonGroup.module.css";

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Visual axis of the set of actions. */
  orientation?: "horizontal" | "vertical";
  /** Accessible name of the action group. */
  label?: string;
  /** Initial active index. The group keeps a single active option. */
  defaultActiveIndex?: number;
  /** Controlled active index. */
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  /** `single` (default): one button stays active, with `aria-pressed`. `none`: the buttons are separate actions (Undo, Redo, Zoom in), with no active one and no `aria-pressed`. */
  selection?: "single" | "none";
}

/** Botões com bordas contíguas: escolha única (`selection="single"`) ou ações avulsas (`selection="none"`). */
export function ButtonGroup({ orientation = "horizontal", label, defaultActiveIndex = 0, activeIndex, onActiveIndexChange, selection = "single", className, children, ...rest }: ButtonGroupProps) {
  const [internalActive, setInternalActive] = useState(defaultActiveIndex);
  const selectedIndex = activeIndex ?? internalActive;
  const items = Children.map(children, (child, index) => {
    if (!isValidElement(child)) return child;
    const button = child as ReactElement<ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string }>;
    if (selection === "none") return cloneElement(button, { variant: button.props.variant ?? "secondary" });
    const selected = index === selectedIndex;
    return cloneElement(button, {
      "aria-pressed": selected,
      variant: selected ? "primary" : "secondary",
      onClick: (event) => {
        if (!button.props.disabled) {
          if (activeIndex === undefined) setInternalActive(index);
          onActiveIndexChange?.(index);
        }
        button.props.onClick?.(event);
      },
    });
  });
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(styles.group, styles[orientation], className)}
      {...rest}
    >
      {items}
    </div>
  );
}
