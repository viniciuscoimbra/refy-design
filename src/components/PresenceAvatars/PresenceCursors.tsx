"use client";
import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { PresenceCursorsCoreProps } from "../../contracts/presence-avatars";
import { cn } from "../../lib/cn";
import { presenceColor } from "./presence";
import styles from "./PresenceAvatars.module.css";

/** Props for the PresenceCursors component. */
export interface PresenceCursorsProps extends PresenceCursorsCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Content the cursors move over. With it, the component wraps the content; without it, place it inside a positioned container. */
  children?: ReactNode;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));

/**
 * PresenceCursors: a camada de cursores ao vivo por cima de um contêiner. Cada cursor é uma seta na
 * cor da pessoa com o nome ao lado, em posição de 0 a 1 do contêiner; muda de lugar com transição
 * curta (nenhuma com movimento reduzido). Não pega eventos do ponteiro e fica fora do leitor de tela:
 * quem está presente se lê no PresenceAvatars.
 */
export const PresenceCursors = forwardRef<HTMLDivElement, PresenceCursorsProps>(function PresenceCursors(
  { people, cursors, children, className, ...rest },
  ref,
) {
  const byId = new Map(people.map((person) => [person.id, person]));
  const layer = (
    <div className={styles.cursors} aria-hidden="true" data-presence-cursors="">
      {cursors.map((cursor) => {
        const person = byId.get(cursor.id);
        if (!person || person.status === "away") return null;
        return (
          <div
            key={cursor.id}
            className={styles.cursor}
            data-cursor-id={cursor.id}
            style={{ "--cursor-x": String(clamp01(cursor.x)), "--cursor-y": String(clamp01(cursor.y)), "--presence-color": presenceColor(person) } as CSSProperties}
          >
            <svg className={styles.arrow} viewBox="0 0 16 20" focusable="false">
              <path d="M1 1v15.5l4.2-4 2.9 6.4 2.6-1.2-2.9-6.3H14z" />
            </svg>
            <span className={styles.tag}>{person.name}</span>
          </div>
        );
      })}
    </div>
  );
  if (children === undefined) {
    return <div ref={ref} className={cn(styles.cursorsOnly, className)} {...rest} aria-hidden="true">{layer}</div>;
  }
  return (
    <div ref={ref} className={cn(styles.surface, className)} {...rest}>
      {children}
      {layer}
    </div>
  );
});
