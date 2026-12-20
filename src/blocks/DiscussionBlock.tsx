"use client";
import { useState } from "react";
import { Avatar, AvatarGroup, Badge, Button, CommentThread, InlineEdit, Reactions, useLocale } from "../index";
import type { CommentAuthor, MentionOption, Reaction, ThreadComment } from "../index";
import styles from "./DiscussionBlock.module.css";

// Fixed clock, so "3 days ago" reads the same in the preview and in its tests.
const NOW = "2026-12-18T15:00:00Z";
const OPENED_AT = "2026-12-15T10:20:00Z";

const bruno: CommentAuthor = { id: "bruno", name: "Bruno Lima" };
const ana: CommentAuthor = { id: "ana", name: "Ana Souza" };
const diego: CommentAuthor = { id: "diego", name: "Diego Martins" };
const clara: CommentAuthor = { id: "clara", name: "Clara Reis" };
// The person using the page: their own comments can be edited and deleted.
const me = clara;

const people: MentionOption[] = [
  { id: "ana", label: "Ana Souza", description: "Design" },
  { id: "bruno", label: "Bruno Lima", description: "Engineering" },
  { id: "clara", label: "Clara Reis", description: "Product" },
  { id: "diego", label: "Diego Martins", description: "Engineering" },
  { id: "elisa", label: "Elisa Prado", description: "Support" },
];

type LabelTone = "danger" | "info" | "warn";
const labels: { id: string; name: string; tone: LabelTone }[] = [
  { id: "bug", name: "bug", tone: "danger" },
  { id: "export", name: "export", tone: "info" },
  { id: "performance", name: "performance", tone: "warn" },
];

const body = [
  "Exporting a workspace with more than a million rows stops after 30 seconds and the download never starts.",
  "Steps: open Reports, pick a large workspace, choose Export to CSV. Smaller workspaces work as expected.",
];

const seed: ThreadComment[] = [
  {
    id: "c1",
    author: ana,
    body: "I can reproduce it on a workspace with 1.2 million rows. It stops at 30 seconds every time.",
    createdAt: "2026-12-15T14:05:00Z",
    reactions: [{ emoji: "👀", count: 2, users: ["Bruno Lima", "Diego Martins"] }],
    replies: [
      {
        id: "c2",
        author: diego,
        body: "The request builds the whole file in memory before sending it. @Bruno Lima, streaming the rows would fix the timeout and the memory spike.",
        createdAt: "2026-12-16T09:30:00Z",
      },
      {
        id: "c3",
        author: bruno,
        body: "Agreed. I will draft the streaming endpoint this week.",
        createdAt: "2026-12-16T11:12:00Z",
        edited: true,
        reactions: [{ emoji: "🚀", count: 2, users: ["Ana Souza", "Diego Martins"] }],
      },
    ],
  },
  {
    id: "c4",
    author: clara,
    body: "Can we keep a progress bar while the file downloads? Support gets many tickets when people think the export froze.",
    createdAt: "2026-12-17T16:40:00Z",
    reactions: [{ emoji: "👍", count: 3, users: ["Ana Souza", "Bruno Lima", "Elisa Prado"] }],
  },
  {
    id: "c5",
    author: ana,
    body: "@Clara Reis yes: the browser shows its own progress once the stream starts. I will add a short note to the export dialog.",
    createdAt: "2026-12-18T13:15:00Z",
  },
];

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];
/** "3 days ago" in the page's language. */
function relative(date: string, locale: string) {
  const seconds = Math.round((new Date(date).getTime() - new Date(NOW).getTime()) / 1000);
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const [unit, size] = UNITS.find(([, length]) => Math.abs(seconds) >= length) ?? UNITS[UNITS.length - 1];
  return format.format(Math.round(seconds / size), unit);
}

/** Adds or removes the current person's reaction. */
function toggle(list: Reaction[], emoji: string): Reaction[] {
  const found = list.find((reaction) => reaction.emoji === emoji);
  if (!found) return [...list, { emoji, count: 1, reacted: true, users: [me.name] }];
  return list
    .map((reaction) =>
      reaction.emoji === emoji
        ? {
            ...reaction,
            count: reaction.count + (reaction.reacted ? -1 : 1),
            reacted: !reaction.reacted,
            users: reaction.reacted ? reaction.users?.filter((name) => name !== me.name) : [...(reaction.users ?? []), me.name],
          }
        : reaction,
    )
    .filter((reaction) => reaction.count > 0);
}

let nextId = 1;

export function DiscussionBlock() {
  const locale = useLocale();
  const [title, setTitle] = useState("Export to CSV times out on large workspaces");
  const [state, setState] = useState<"open" | "closed">("open");
  const [comments, setComments] = useState(seed);
  const [bodyReactions, setBodyReactions] = useState<Reaction[]>([
    { emoji: "👍", count: 5, users: ["Ana Souza", "Diego Martins", "Elisa Prado", "Bruno Lima", "Marina Costa"] },
    { emoji: "❤️", count: 1, users: ["Elisa Prado"] },
  ]);
  const [subscribed, setSubscribed] = useState(true);

  // Applies a change to every comment and reply; returning null removes it.
  const update = (change: (comment: ThreadComment) => ThreadComment | null) =>
    setComments((list) =>
      list
        .map(change)
        .filter((comment): comment is ThreadComment => comment !== null)
        .map((comment) => ({ ...comment, replies: comment.replies?.map(change).filter((reply): reply is ThreadComment => reply !== null) })),
    );

  const total = comments.reduce((sum, comment) => sum + 1 + (comment.replies?.length ?? 0), 0);
  const authors = [bruno, ...comments.flatMap((comment) => [comment.author, ...(comment.replies ?? []).map((reply) => reply.author)])];
  const participants = authors.filter((author, index) => authors.findIndex((other) => other.id === author.id) === index);
  const open = state === "open";
  const opened = relative(OPENED_AT, locale);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>fernway/web-app · #482</p>
        <h1 className={styles.srOnly}>{title}</h1>
        <InlineEdit
          className={styles.title}
          size="lg"
          label="Title"
          value={title}
          maxLength={120}
          validate={(value) => (value.trim() ? undefined : "Give the discussion a title.")}
          onConfirm={(value) => setTitle(value.trim())}
        />
        <div className={styles.meta}>
          <Badge tone={open ? "success" : "neutral"} dot>
            {open ? "Open" : "Closed"}
          </Badge>
          <span className={styles.muted}>{`${bruno.name} opened this discussion ${opened}`}</span>
          <span className={styles.muted}>{total === 1 ? "1 comment" : `${total} comments`}</span>
          <ul className={styles.labels} aria-label="Labels">
            {labels.map((label) => (
              <li key={label.id}>
                <Badge tone={label.tone}>{label.name}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <div className={styles.layout}>
        <main className={styles.main}>
          <article className={styles.post} aria-labelledby="discussion-author">
            <Avatar size="md" initials="BL" aria-hidden="true" />
            <div className={styles.postMain}>
              <p id="discussion-author" className={styles.postHead}>
                <strong>{bruno.name}</strong>
                <span className={styles.muted}>{opened}</span>
              </p>
              {body.map((paragraph) => (
                <p key={paragraph} className={styles.postBody}>
                  {paragraph}
                </p>
              ))}
              <Reactions
                size="sm"
                picker="full"
                reactions={bodyReactions}
                onToggle={(emoji) => setBodyReactions((list) => toggle(list, emoji))}
                onAdd={(emoji) => setBodyReactions((list) => toggle(list, emoji))}
              />
            </div>
          </article>

          <h2 className={styles.sectionTitle}>Comments</h2>
          <CommentThread
            comments={comments}
            currentUser={me}
            now={NOW}
            mentionOptions={people}
            onReply={(text, parentId) => {
              const comment: ThreadComment = { id: `new-${nextId++}`, author: me, body: text, createdAt: NOW };
              setComments((list) =>
                parentId ? list.map((item) => (item.id === parentId ? { ...item, replies: [...(item.replies ?? []), comment] } : item)) : [...list, comment],
              );
              setSubscribed(true);
            }}
            onEdit={(id, text) => update((comment) => (comment.id === id ? { ...comment, body: text, edited: true } : comment))}
            onDelete={(id) => update((comment) => (comment.id === id ? null : comment))}
            onReact={(id, emoji) => update((comment) => (comment.id === id ? { ...comment, reactions: toggle(comment.reactions ?? [], emoji) } : comment))}
          />
          <div className={styles.closeRow}>
            <Button variant="secondary" onClick={() => setState(open ? "closed" : "open")}>
              {open ? "Close discussion" : "Reopen discussion"}
            </Button>
          </div>
        </main>

        <aside className={styles.aside} aria-label="Discussion details">
          <section className={styles.asideSection} aria-labelledby="discussion-people">
            <h2 id="discussion-people" className={styles.asideTitle}>
              Participants
            </h2>
            <AvatarGroup size="sm" max={5} items={participants.map((person) => ({ name: person.name }))} />
            <p className={styles.muted}>{participants.length === 1 ? "1 person" : `${participants.length} people`}</p>
          </section>
          <section className={styles.asideSection} aria-labelledby="discussion-labels">
            <h2 id="discussion-labels" className={styles.asideTitle}>
              Labels
            </h2>
            <ul className={styles.labels}>
              {labels.map((label) => (
                <li key={label.id}>
                  <Badge tone={label.tone}>{label.name}</Badge>
                </li>
              ))}
            </ul>
          </section>
          <section className={styles.asideSection} aria-labelledby="discussion-notify">
            <h2 id="discussion-notify" className={styles.asideTitle}>
              Notifications
            </h2>
            <Button variant="secondary" size="sm" onClick={() => setSubscribed((value) => !value)}>
              {subscribed ? "Unsubscribe" : "Subscribe"}
            </Button>
            <p className={styles.muted} role="status">
              {subscribed ? "You get an email for new comments here." : "You only hear about this when someone mentions you."}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
