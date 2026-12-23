import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import styles from "./Fab.module.css";

export type FabSize = "md" | "lg";
export type FabVariant = "primary" | "surface";
export type FabPlacement = "inline" | "bottom-end" | "bottom-start";

/** Props for the floating action button. */
export interface FabProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon (required; it is the subject of the FAB). */
  icon: ReactNode;
  /** If present and `extended`, becomes an extended FAB with text. */
  label?: string;
  extended?: boolean;
  size?: FabSize;
  variant?: FabVariant;
  /** `inline` (default): stays where it is placed. `bottom-end` and `bottom-start`: fixed to a bottom corner of the screen, above the safe area, and does not scroll with the content. */
  placement?: FabPlacement;
}

/**
 * FAB — floating action button. Redondo por padrão; com `extended` + `label`
 * vira pílula com texto. `placement="bottom-end"` prende no canto da tela.
 */
export const Fab = forwardRef<HTMLButtonElement, FabProps>(function Fab(
  { icon, label, extended = false, size = "lg", variant = "primary", placement = "inline", className, ...rest },
  ref
) {
  const isExtended = extended && !!label;
  return (
    <button
      ref={ref}
      type="button"
      aria-label={!isExtended ? label : undefined}
      className={cn(
        styles.fab,
        styles[size],
        styles[variant],
        isExtended && styles.extended,
        placement !== "inline" && styles.fixed,
        placement === "bottom-start" && styles.start,
        className
      )}
      {...rest}
    >
      <span className={styles.icon}>{icon}</span>
      {isExtended && <span className={styles.label}>{label}</span>}
    </button>
  );
});
