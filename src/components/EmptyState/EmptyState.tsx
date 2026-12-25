import type { EmptyStateCoreProps } from "../../contracts/empty-state";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import styles from "./EmptyState.module.css";

/** Props for the EmptyState component. */
export interface EmptyStateProps extends EmptyStateCoreProps {
  /** Icon inside the frame (via prop, never bundled). */
  icon?: ReactNode;
  title: ReactNode;
  /** Explanatory copy (max ~36ch). */
  message?: ReactNode;
  /** Optional CTA (e.g. <Button>Clear filters</Button>). */
  action?: ReactNode;
  /** Dashed border around it, signaling absence. Default `true`. */
  bordered?: boolean;
  /** Heading level of the title. Default `h2`, which never skips a level after the page `h1`. */
  titleAs?: "h2" | "h3" | "h4";
  className?: string;
}

/**
 * EmptyState — estado de "nada aqui" com ícone, título, copy e CTA opcional.
 *
 * Borda dashed em volta para indicar ausência (desligável com
 * `bordered={false}` quando o container já tem moldura própria).
 *
 *   <EmptyState icon={<SearchIcon />} title="Nenhuma issue corresponde"
 *     message="Tente remover filtros." action={<Button>Limpar filtros</Button>} />
 */
export function EmptyState({ icon, title, message, action, bordered = true, titleAs: Title = "h2", className }: EmptyStateProps) {
  return (
    <div className={cn(styles.empty, bordered && styles.bordered, className)}>
      {icon && <div className={styles.icon}>{icon}</div>}
      <Title className={styles.title}>{title}</Title>
      {message && <p className={styles.message}>{message}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
