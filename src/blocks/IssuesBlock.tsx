"use client";
import { useState } from "react";
import { AppShell, Avatar, Button, IconButton, Kbd, Segmented } from "../index";
import { photos } from "./photos";
import styles from "./IssuesBlock.module.css";

// My issues, as a tracker for software teams shows them: dense rows grouped by status, the id in
// mono, a status dot and a short priority tag, and the selected issue open beside the list on a
// wide screen.
type Status = "progress" | "review" | "todo";
type Priority = 0 | 1 | 2 | 3;
interface Issue {
  id: string;
  title: string;
  status: Status;
  priority: Priority;
  label?: string;
  who: keyof typeof people;
  due?: string;
}
const people = {
  ana: { name: "Ana Souza", src: photos.personAna },
  bruno: { name: "Bruno Lima", src: photos.personBruno },
  clara: { name: "Clara Nunes", src: photos.personClara },
};
const issues: Issue[] = [
  {
    id: "WEB-142",
    title: "Cart total takes a second to update after a coupon",
    status: "progress",
    priority: 1,
    label: "Bug",
    who: "clara",
    due: "Jan 15",
  },
  {
    id: "WEB-139",
    title: "Move checkout fields to the new address form",
    status: "progress",
    priority: 2,
    label: "Checkout",
    who: "clara",
  },
  {
    id: "API-88",
    title: "Rate limit the coupon endpoint per account",
    status: "review",
    priority: 2,
    label: "API",
    who: "bruno",
    due: "Jan 12",
  },
  {
    id: "WEB-151",
    title: "Empty state for orders with no items",
    status: "todo",
    priority: 3,
    who: "ana",
  },
  {
    id: "WEB-148",
    title: "Keyboard focus lost after closing the size picker",
    status: "todo",
    priority: 1,
    label: "Accessibility",
    who: "clara",
  },
  {
    id: "MOB-41",
    title: "Sync the saved cart between phone and web",
    status: "todo",
    priority: 2,
    label: "Mobile",
    who: "bruno",
  },
  {
    id: "WEB-137",
    title: "Show delivery date before payment",
    status: "progress",
    priority: 3,
    label: "Checkout",
    who: "ana",
  },
  {
    id: "API-91",
    title: "Return the coupon error in the shopper's language",
    status: "review",
    priority: 3,
    label: "API",
    who: "clara",
  },
  {
    id: "WEB-155",
    title: "Gift wrap option in the cart",
    status: "todo",
    priority: 0,
    who: "ana",
  },
  {
    id: "MOB-44",
    title: "Pull to refresh on the orders screen",
    status: "todo",
    priority: 3,
    label: "Mobile",
    who: "bruno",
  },
  {
    id: "WEB-157",
    title: "Lazy-load product photos below the fold",
    status: "todo",
    priority: 2,
    label: "Performance",
    who: "clara",
  },
  {
    id: "API-93",
    title: "Log why a payment was declined",
    status: "todo",
    priority: 2,
    label: "API",
    who: "bruno",
  },
];
const details: Record<
  string,
  {
    text: string;
    activity: { who: keyof typeof people; what: string; when: string }[];
  }
> = {
  "WEB-142": {
    text: "On a slow connection the cart shows the old total for a moment after the coupon applies. Shoppers tap Pay before the right total appears.",
    activity: [
      {
        who: "bruno",
        what: "Can reproduce on a slow 3G profile. The total waits for the coupon reply.",
        when: "2 days ago",
      },
      {
        who: "clara",
        what: "moved this from Todo to In progress",
        when: "yesterday",
      },
      {
        who: "ana",
        what: "Three shoppers reported it this week.",
        when: "3 hours ago",
      },
    ],
  },
};
const glyph = (d: string) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
const ring = glyph(
  "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
);
const cycle = glyph("M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4");
const nav = [
  {
    items: [
      {
        id: "inbox",
        label: "Inbox",
        icon: glyph("M4 13l2.5-8h11L20 13v6H4zM4 13h5l1 2h4l1-2h5"),
        badge: 3,
      },
      {
        id: "mine",
        label: "My issues",
        icon: glyph("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20a7 7 0 0 1 14 0"),
      },
    ],
  },
  {
    section: "Web team",
    items: [
      { id: "web-issues", label: "Issues", icon: ring },
      { id: "web-cycles", label: "Sprints", icon: cycle },
      {
        id: "web-projects",
        label: "Projects",
        icon: glyph("M4 5h16v14H4zM4 10h16M10 10v9"),
      },
    ],
  },
  {
    section: "Mobile team",
    items: [
      { id: "mob-issues", label: "Issues", icon: ring },
      { id: "mob-cycles", label: "Sprints", icon: cycle },
    ],
  },
];
const groups: { status: Status; title: string }[] = [
  { status: "progress", title: "In progress" },
  { status: "review", title: "In review" },
  { status: "todo", title: "Todo" },
];
const priorityName = ["No priority", "Urgent", "High", "Medium"] as const;

/** A dot per status: hollow to do, filled in progress and in review, each in its own color. */
function StatusRing({ status }: { status: Status }) {
  return (
    <svg
      className={styles.ring}
      data-status={status}
      viewBox="0 0 14 14"
      aria-hidden="true"
    >
      <circle
        cx="7"
        cy="7"
        r="4.5"
        fill={status === "todo" ? "none" : "currentColor"}
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
const priorityTag = ["–", "P1", "P2", "P3"] as const;
/** The priority as a short tag; the open issue spells it out beside it. */
function PriorityMark({ priority }: { priority: Priority }) {
  return (
    <span
      className={styles.priority}
      data-urgent={priority === 1 ? "" : undefined}
      aria-hidden="true"
    >
      {priorityTag[priority]}
    </span>
  );
}
const icon = (d: string) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

export function IssuesBlock() {
  const [filter, setFilter] = useState("assigned");
  const [selected, setSelected] = useState("WEB-142");
  const [notice, setNotice] = useState("");
  const open = issues.find((issue) => issue.id === selected) ?? issues[0];

  const detail = details[open.id];
  return (
    <AppShell
      responsiveSidebar
      contentMaxWidth={4000}
      sidebar={{
        brand: "Trackline",
        groups: nav,
        activeId: "mine",
        onNavigate: (item) =>
          setNotice(`${item.label} opens here in your app.`),
        account: { name: "Clara", initials: "CN", src: photos.personClara },
      }}
      topbar={{
        showBrand: false,
        composition: "dense",
        crumbs: [{ label: "My issues" }],
      }}
    >
      <div className={styles.root}>
        <div className={styles.page}>
          <div className={styles.main}>
            <header className={styles.head}>
              <h1 className={styles.title}>My issues</h1>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setNotice("A new issue opens here in your app.")}
              >
                New issue
              </Button>
            </header>
            <button
              type="button"
              className={styles.command}
              onClick={() =>
                setNotice("The command menu opens here in your app.")
              }
            >
              {icon(
                "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8",
              )}
              <span>Search issues</span>
            </button>
            <Segmented
              label="Show"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "assigned", label: "Assigned" },
                { value: "created", label: "Created" },
                { value: "subscribed", label: "Subscribed" },
              ]}
            />

            {groups.map((group) => {
              const rows = issues.filter(
                (issue) => issue.status === group.status,
              );
              return (
                <section
                  key={group.status}
                  className={styles.group}
                  aria-labelledby={`issues-${group.status}`}
                >
                  <h2
                    id={`issues-${group.status}`}
                    className={styles.groupTitle}
                  >
                    <StatusRing status={group.status} />
                    {group.title}
                    <span className={styles.count}>{rows.length}</span>
                  </h2>
                  <ul className={styles.rows}>
                    {rows.map((issue) => (
                      <li key={issue.id}>
                        <button
                          type="button"
                          className={styles.row}
                          aria-current={
                            issue.id === selected ? "true" : undefined
                          }
                          onClick={() => setSelected(issue.id)}
                        >
                          <PriorityMark priority={issue.priority} />
                          <span className={styles.id}>{issue.id}</span>
                          <StatusRing status={issue.status} />
                          <span className={styles.rowTitle}>{issue.title}</span>
                          {issue.label ? (
                            <span className={styles.label}>{issue.label}</span>
                          ) : null}
                          <Avatar
                            src={people[issue.who].src}
                            alt={people[issue.who].name}
                            size="sm"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
            <p className={styles.notice} role="status">
              {notice}
            </p>
          </div>

          <aside className={styles.peek} aria-label={`${open.id} details`}>
            <div className={styles.peekHead}>
              <span className={styles.id}>{open.id}</span>
              <IconButton
                aria-label="Copy link"
                variant="ghost"
                size="sm"
                icon={icon(
                  "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
                )}
                onClick={() =>
                  setNotice("The link to the issue is copied here in your app.")
                }
              />
            </div>
            <h2 className={styles.peekTitle}>{open.title}</h2>
            <dl className={styles.props}>
              <dt>Status</dt>
              <dd>
                <StatusRing status={open.status} />
                {groups.find((group) => group.status === open.status)?.title}
              </dd>
              <dt>Priority</dt>
              <dd>
                <PriorityMark priority={open.priority} />
                {priorityName[open.priority]}
              </dd>
              <dt>Assignee</dt>
              <dd>
                <Avatar src={people[open.who].src} alt="" size="sm" />
                {people[open.who].name}
              </dd>
              {open.label ? (
                <>
                  <dt>Label</dt>
                  <dd>
                    <span className={styles.label}>{open.label}</span>
                  </dd>
                </>
              ) : null}
              {open.due ? (
                <>
                  <dt>Due</dt>
                  <dd>{open.due}</dd>
                </>
              ) : null}
            </dl>
            {detail ? (
              <>
                <p className={styles.description}>{detail.text}</p>
                <section
                  className={styles.activity}
                  aria-labelledby="issue-activity"
                >
                  <h3 id="issue-activity" className={styles.activityTitle}>
                    Activity
                  </h3>
                  <ol className={styles.events}>
                    {detail.activity.map((event, index) => (
                      <li key={index}>
                        <Avatar src={people[event.who].src} alt="" size="sm" />
                        <p>
                          <strong>{people[event.who].name}</strong> {event.what}{" "}
                          <span className={styles.when}>· {event.when}</span>
                        </p>
                      </li>
                    ))}
                  </ol>
                </section>
              </>
            ) : null}
            <p className={styles.keys}>
              <Kbd>J</Kbd> <Kbd>K</Kbd> to move, <Kbd>S</Kbd> to change status
            </p>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
