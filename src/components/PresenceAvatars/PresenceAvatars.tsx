"use client";
import { forwardRef, useState } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import type { PresenceAvatarsCoreProps, PresenceCursor, PresencePerson, PresenceStatus } from "../../contracts/presence-avatars";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Avatar } from "../Avatar";
import type { AvatarSize } from "../Avatar";
import { Popover } from "../Popover";
import { Tooltip } from "../Tooltip";
import { presenceColor, presenceInitials } from "./presence";
import styles from "./PresenceAvatars.module.css";

export type { PresenceCursor, PresencePerson, PresenceStatus };

/** Props for the PresenceAvatars component. */
export interface PresenceAvatarsProps extends PresenceAvatarsCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Avatar size, from the Avatar atom. Default "md". */
  size?: AvatarSize;
}

type Messages = typeof enMessages.presenceAvatars;

/** Avatar com anel na cor da pessoa e o ponto de estado; o nome acessível fica em quem o envolve. */
function PresenceFace({ person, size, m }: { person: PresencePerson; size: AvatarSize; m: Messages }) {
  const status = person.status ?? "active";
  return (
    <span className={cn(styles.face, styles[size])} data-status={status} style={{ "--presence-color": presenceColor(person) } as CSSProperties}>
      <Avatar size={size} src={person.avatar} alt="" initials={presenceInitials(person.name)} seed={person.id} />
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.srOnly}>{m.person(person.name, m[status])}</span>
    </span>
  );
}

/**
 * PresenceAvatars: quem está vendo a página agora, como nos editores colaborativos. Pilha de
 * avatares com anel na cor de cada pessoa (paleta de gráficos, escolhida pelo `id`), ponto de estado
 * (ativo ou ausente, também em texto), tooltip com o nome e "+N" que abre a lista de quem ficou de fora.
 * A lista é a informação acessível; os cursores do PresenceCursors são decorativos.
 */
export const PresenceAvatars = forwardRef<HTMLDivElement, PresenceAvatarsProps>(function PresenceAvatars(
  { people, max = 4, label, size = "md", className, ...rest },
  ref,
) {
  const m = useComponentMessages("presenceAvatars", enMessages.presenceAvatars);
  const [open, setOpen] = useState(false);
  const limit = Math.max(1, max);
  const visible = people.slice(0, limit);
  const hidden = people.slice(limit);

  return (
    <div ref={ref} role="group" aria-label={label ?? m.label(people.length)} className={cn(styles.presence, className)} {...rest}>
      <ul className={styles.stack}>
        {visible.map((person, index) => {
          const status = person.status ?? "active";
          return (
            <li key={person.id} className={styles.layer} style={{ zIndex: visible.length + 1 - index }}>
              <Tooltip label={person.name} description={m[status]}>
                <PresenceFace person={person} size={size} m={m} />
              </Tooltip>
            </li>
          );
        })}
        {hidden.length > 0 && (
          <li className={styles.layer} style={{ zIndex: 0 }}>
            <Popover
              open={open}
              onOpenChange={setOpen}
              label={m.list}
              content={
                <div className={styles.panel}>
                  <p className={styles.panelTitle}>{m.list}</p>
                  <ul className={styles.list}>
                    {hidden.map((person) => (
                      <li key={person.id} className={styles.row}>
                        <PresenceFace person={person} size="sm" m={m} />
                        <span className={styles.name} aria-hidden="true">{person.name}</span>
                        <span className={styles.status} aria-hidden="true">{m[person.status ?? "active"]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              }
            >
              <button type="button" className={cn(styles.more, styles[size])} aria-label={m.more(hidden.length)} onClick={() => setOpen((value) => !value)}>
                +{hidden.length}
              </button>
            </Popover>
          </li>
        )}
      </ul>
    </div>
  );
});
