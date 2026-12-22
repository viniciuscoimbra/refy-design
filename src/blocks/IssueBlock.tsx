"use client";
import { useState } from "react";
import { CommentThread, PropertyPicker, RichTextEditor } from "../index";
import type { CommentAuthor, MentionOption, PropertyPickerProperty, PropertyPickerValue, Reaction, ThreadComment } from "../index";
import styles from "./IssueBlock.module.css";

// Fixed clock, so "2 days ago" reads the same in the preview and in its tests.
const NOW = "2027-01-13T15:00:00Z";

const ana: CommentAuthor = { id: "ana", name: "Ana Souza" };
const bruno: CommentAuthor = { id: "bruno", name: "Bruno Lima" };
const clara: CommentAuthor = { id: "clara", name: "Clara Reis" };
// The person using the page: their own comments can be edited and deleted.
const me = clara;

const people: MentionOption[] = [
  { id: "ana", label: "Ana Souza", description: "Design" },
  { id: "bruno", label: "Bruno Lima", description: "Engineering" },
  { id: "clara", label: "Clara Reis", description: "Product" },
  { id: "diego", label: "Diego Martins", description: "Support" },
];

const properties: PropertyPickerProperty[] = [
  {
    id: "status",
    type: "status",
    label: "Status",
    shortcut: "s",
    options: [
      { value: "backlog", label: "Backlog", tone: "neutral", shortcut: "1" },
      { value: "todo", label: "To do", tone: "info", shortcut: "2" },
      { value: "progress", label: "In progress", tone: "warn", shortcut: "3" },
      { value: "review", label: "In review", tone: "ok", shortcut: "4" },
      { value: "done", label: "Done", tone: "good", shortcut: "5" },
      { value: "canceled", label: "Canceled", tone: "critical", shortcut: "6" },
    ],
  },
  { id: "priority", type: "priority", label: "Priority", shortcut: "p" },
  {
    id: "assignee",
    type: "assignee",
    label: "Assignee",
    shortcut: "a",
    options: people.map((person) => ({ value: person.id, label: person.label })),
  },
  { id: "due", type: "date", label: "Due date", shortcut: "d" },
  {
    id: "labels",
    type: "label",
    label: "Labels",
    shortcut: "l",
    options: [
      { value: "bug", label: "Bug", tone: "critical" },
      { value: "mobile", label: "Mobile", tone: "info" },
      { value: "design", label: "Design", tone: "ok" },
      { value: "support", label: "Support", tone: "neutral" },
    ],
  },
];

const description = [
  "<p>On phones, the cart shows the old total for a moment after a coupon is applied. Customers tap <strong>Pay</strong> before the right total appears.</p>",
  "<h2>Steps</h2>",
  "<ol><li>Add two items to the cart.</li><li>Apply the coupon WINTER10.</li><li>Look at the total right away.</li></ol>",
  '<p>Reported to <span data-mention-id="diego">@Diego Martins</span> by three customers this week.</p>',
].join("");

const start: ThreadComment[] = [
  {
    id: "c1",
    author: bruno,
    body: "I can see it on a slow connection. The total waits for the coupon request before it changes.",
    createdAt: "2027-01-11T13:10:00Z",
    reactions: [{ emoji: "👀", count: 2 }],
    replies: [{ id: "c1-r1", author: ana, body: "Could we show a loading state on the total while it updates?", createdAt: "2027-01-11T14:02:00Z" }],
  },
  {
    id: "c2",
    author: clara,
    body: "@Bruno Lima let's block Pay until the new total is in. Aiming for the Friday release.",
    createdAt: "2027-01-12T10:30:00Z",
  },
];

let nextId = 1;

export function IssueBlock() {
  const [value, setValue] = useState<Record<string, PropertyPickerValue>>({
    status: "progress",
    priority: "high",
    assignee: "bruno",
    due: "2027-01-15",
    labels: ["bug", "mobile"],
  });
  const [comments, setComments] = useState(start);

  const update = (change: (comment: ThreadComment) => ThreadComment | null) =>
    setComments((list) =>
      list
        .map(change)
        .filter((comment): comment is ThreadComment => comment !== null)
        .map((comment) => ({ ...comment, replies: comment.replies?.map(change).filter((reply): reply is ThreadComment => reply !== null) })),
    );

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <nav aria-label="Breadcrumb">
          <ol className={styles.trail}>
            <li>Web store</li>
            <li aria-current="page">WEB-142</li>
          </ol>
        </nav>
      </header>

      <div className={styles.layout}>
        {/* First in the reading order, so on a phone, where it shows above the text, Tab reaches it first too. */}
        <aside className={styles.side} aria-label="Issue properties">
          <PropertyPicker label="Issue properties" layout="vertical" properties={properties} value={value} onChange={(next) => setValue(next)} />
        </aside>
        <main className={styles.main}>
          <h1 className={styles.title}>Cart total lags after applying a coupon</h1>
          <RichTextEditor label="Description" defaultValue={description} rows={6} mentionOptions={people} placeholder="Add a description" />

          <section className={styles.activity} aria-labelledby="issue-activity">
            <h2 id="issue-activity" className={styles.activityTitle}>
              Activity
            </h2>
            <CommentThread
              label="Comments"
              comments={comments}
              currentUser={me}
              now={NOW}
              mentionOptions={people}
              onReply={(text, parentId) => {
                const comment: ThreadComment = { id: `new-${nextId++}`, author: me, body: text, createdAt: NOW };
                setComments((list) =>
                  parentId ? list.map((item) => (item.id === parentId ? { ...item, replies: [...(item.replies ?? []), comment] } : item)) : [...list, comment],
                );
              }}
              onEdit={(id, text) => update((comment) => (comment.id === id ? { ...comment, body: text, edited: true } : comment))}
              onDelete={(id) => update((comment) => (comment.id === id ? null : comment))}
              onReact={(id, emoji) => update((comment) => (comment.id === id ? { ...comment, reactions: toggle(comment.reactions ?? [], emoji) } : comment))}
            />
          </section>
        </main>

      </div>
    </div>
  );
}

/** Adds the reaction of the person, or takes it back. */
function toggle(reactions: Reaction[], emoji: string): Reaction[] {
  const found = reactions.find((reaction) => reaction.emoji === emoji);
  if (!found) return [...reactions, { emoji, count: 1, reacted: true }];
  const count = found.count + (found.reacted ? -1 : 1);
  return count > 0 ? reactions.map((reaction) => (reaction === found ? { ...reaction, count, reacted: !found.reacted } : reaction)) : reactions.filter((reaction) => reaction !== found);
}
