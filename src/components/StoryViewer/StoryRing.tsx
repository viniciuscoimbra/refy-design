"use client";
import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import type { StoryRingCoreProps, StoryRingSize, StoryUser } from "../../contracts/story-viewer";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import styles from "./StoryViewer.module.css";

export type { StoryRingSize };

/** Props for the StoryRing component. */
export interface StoryRingProps extends StoryRingCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onSelect"> {}

/** Items the person has not seen yet: none when the whole user is marked as seen. */
export function unseenCount(user: StoryUser) {
  return user.seen ? 0 : user.items.filter((item) => !item.seen).length;
}

/** Up to two initials of a name, for a person without a photo. */
export function initialsOf(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * StoryRing: fileira rolável de anéis de stories, como no Instagram. Cada pessoa é um botão com nome
 * "Ver stories de Ana, 3 novos"; o anel tem o gradiente da marca enquanto há item novo e fica cinza
 * quando tudo foi visto.
 */
export const StoryRing = forwardRef<HTMLDivElement, StoryRingProps>(function StoryRing(
  { users, onSelect, size = "md", label, className, ...rest },
  ref,
) {
  const m = useComponentMessages("storyViewer", enMessages.storyViewer);
  return (
    <div ref={ref} className={cn(styles.rings, styles[size], className)} {...rest}>
      <ul className={styles.ringList} aria-label={label ?? m.list}>
        {users.map((user) => {
          const unseen = unseenCount(user);
          return (
            <li key={user.id} className={styles.ringItem}>
              <button
                type="button"
                className={styles.ringButton}
                aria-label={m.ring(user.name, unseen)}
                data-user={user.id}
                onClick={() => onSelect?.(user.id)}
              >
                <span className={cn(styles.ring, unseen === 0 && styles.ringSeen)} aria-hidden="true">
                  {/* Initials drawn by CSS: the button name says the full name, and visible "DL" would not match it. */}
                  <span className={styles.ringAvatar} data-initials={user.avatar ? undefined : initialsOf(user.name)}>
                    {user.avatar ? <img src={user.avatar} alt="" draggable={false} /> : null}
                  </span>
                </span>
                <span className={styles.ringName} aria-hidden="true">{user.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
});
