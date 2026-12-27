import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import styles from "./IconButton.module.css";

/** `floating`: translucent pill that stays readable over content that scrolls under it (map, photo, video). */
export type IconButtonVariant = "ghost" | "outline" | "solid" | "floating";
export type IconButtonSize = "sm" | "md" | "lg";

/** Props for icon-only buttons. */
export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required accessible label: the button has no visible text. */
  "aria-label": string;
  /** The icon, such as `<Trash2 />` from lucide-react, without size or color: the button sizes and paints it. */
  icon: ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
}

/** Botão só-ícone (toolbar, topbar, ações de linha). Sempre com aria-label. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, variant = "ghost", size = "md", className, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(styles.iconbtn, styles[variant], styles[size], className)}
      {...rest}
    >
      {icon}
    </button>
  );
});
