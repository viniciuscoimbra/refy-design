import type { ReactNode } from "react";
import { Avatar } from "../Avatar";
import { Bubble } from "../Bubble";
import { cn } from "../../lib/cn";
import styles from "./Message.module.css";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export interface MessageProps {
  author: string;
  initials?: string;
  time?: string;
  side?: "start" | "end";
  children: ReactNode;
  /** What sits under the bubble, aligned to it, such as Reactions or message actions. Outside the bubble, so its buttons keep their own surface. */
  footer?: ReactNode;
}
/** Avatar, autoria e corpo formam uma única linha de conversa. */
export function Message({
  author,
  initials,
  time,
  side = "start",
  children,
  footer,
}: MessageProps) {
  const m = useComponentMessages("message", enMessages.message);
  return (
    <article
      data-refy-message=""
      aria-label={m.from(author)}
      className={cn(styles.message, side === "end" && styles.end)}
    >
      <Avatar
        className={styles.avatar}
        size="sm"
        initials={initials ?? author.slice(0, 2)}
        alt={author}
      />
      <div className={styles.content}>
        <header className={styles.header}>
          <strong>{author}</strong>
          {time && <time>{time}</time>}
        </header>
        <Bubble side={side}>{children}</Bubble>
        {footer != null && <div className={styles.footer}>{footer}</div>}
      </div>
    </article>
  );
}
