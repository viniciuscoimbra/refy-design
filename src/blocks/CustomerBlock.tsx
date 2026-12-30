"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
  ActivityTimeline,
  Avatar,
  Badge,
  Button,
  Item,
  KeyValueList,
  Stat,
  StatGroup,
  Tabs,
  Textarea,
  useCurrency,
  useLocale,
} from "../index";
import type { ActivityEvent } from "../index";
import { photos } from "./photos";
import styles from "./CustomerBlock.module.css";

// Customer record of a sales team: who the person is, what is open with them, everything that
// happened in order, and a note that lands in the history as soon as it is saved. The company,
// people and amounts are made up.

const you = { name: "Bruno Lima", src: photos.personBruno };
const clara = { name: "Clara Mendes", src: photos.personClara };

const phone = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </svg>
);
const mail = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 6h18v12H3zM3 7l9 6 9-6" />
  </svg>
);
const meet = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 5h16v15H4zM4 10h16M9 3v4M15 3v4" />
  </svg>
);
const stage = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 12h12M12 6l6 6-6 6" />
  </svg>
);
const note = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 4h10l4 4v12H5zM14 4v5h5M8 13h8M8 17h5" />
  </svg>
);

const history: ActivityEvent[] = [
  {
    id: "call",
    timestamp: "2026-12-22T10:40-03:00",
    icon: phone,
    actor: you,
    title: "called Ana, 12 min",
    description:
      "Ana wants to start in February, after the holiday menu. She asked for the price of a second store.",
  },
  {
    id: "stage",
    timestamp: "2026-12-18T16:05-03:00",
    icon: stage,
    actor: you,
    title: "moved the deal to Negotiating",
    description: "Waiting for Ana to read the proposal.",
  },
  {
    id: "proposal",
    timestamp: "2026-12-18T15:50-03:00",
    icon: mail,
    actor: you,
    title: "sent the proposal",
    description: "Annual plan for 1 store. Opened twice by Ana.",
  },
  {
    id: "demo",
    timestamp: "2026-12-10T14:00-03:00",
    icon: meet,
    actor: clara,
    title: "gave a demo to Ana and the head baker",
    description:
      "Showed the stock count by batch. They count flour by hand every Monday today.",
  },
  {
    id: "lead",
    timestamp: "2026-02-16T09:12-03:00",
    icon: note,
    title: "Came from the website form",
    description: '"We have one bakery and want to open a second one in 2027."',
  },
];

const deals = [
  {
    id: "annual",
    name: "Annual plan · 1 store",
    detail: "Expected to close on Jan 15, 2027 · 60%",
    amount: 18400,
    status: "Negotiating",
    tone: "info" as const,
  },
  {
    id: "pilot",
    name: "Pilot · 3 months",
    detail: "Closed on Mar 4, 2026",
    amount: 4200,
    status: "Won",
    tone: "success" as const,
  },
];

export function CustomerBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  const [tab, setTab] = useState("activity");
  const [events, setEvents] = useState(history);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const noteField = useRef<HTMLTextAreaElement>(null);
  const titleId = useId();
  const [narrow, setNarrow] = useState(false);

  // Three amounts share one row on a phone; their second line would wrap into two there, and the
  // date and the pilot are also in the deals and in the activity.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(max-width: 520px)");
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  const writeNote = () => {
    setTab("notes");
    requestAnimationFrame(() => noteField.current?.focus());
  };
  const save = () => {
    const text = draft.trim();
    if (!text) return;
    const now = new Date();
    setEvents((list) => [
      {
        id: `note-${list.length}`,
        timestamp: now,
        icon: note,
        actor: you,
        title: "Note",
        description: text,
      },
      ...list,
    ]);
    setDraft("");
    setNotice("Note saved. It is at the top of the activity.");
    // O botão desliga com o campo vazio e levava o foco junto para o body: volta ao campo da nota.
    requestAnimationFrame(() => noteField.current?.focus());
  };
  const notes = events.filter((event) => event.id.startsWith("note-"));

  const activity = (
    <ActivityTimeline
      events={events}
      title="Activity"
      showHeader={false}
      timezone="America/Sao_Paulo"
      density="compact"
    />
  );
  const dealList = (
    <ul className={styles.deals}>
      {deals.map((deal) => (
        <li key={deal.id}>
          <Item
            variant="plain"
            title={deal.name}
            description={deal.detail}
            actions={
              <span className={styles.amount}>
                <strong>{money(deal.amount)}</strong>
                <Badge tone={deal.tone}>{deal.status}</Badge>
              </span>
            }
          />
        </li>
      ))}
    </ul>
  );
  const notePanel = (
    <div className={styles.notes}>
      <Textarea
        ref={noteField}
        label="New note"
        hint="Only your team sees it."
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        rows={3}
        maxLength={500}
        showCount
        block
      />
      <div className={styles.noteActions}>
        <Button variant="primary" onClick={save} disabled={!draft.trim()}>
          Save note
        </Button>
      </div>
      {notes.length === 0 ? (
        <p className={styles.muted}>
          No notes yet. Calls and emails show up in the activity on their own.
        </p>
      ) : (
        <ul className={styles.noteList}>
          {notes.map((item) => (
            <li key={item.id}>{item.description}</li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <div className={styles.page}>
      <header className={styles.header} aria-labelledby={titleId}>
        <div className={styles.who}>
          <Avatar
            size="xl"
            className={styles.avatar}
            src={photos.personAna}
            alt=""
            initials="AR"
          />
          <div className={styles.heading}>
            <p className={styles.eyebrow}>Customers</p>
            <h1 id={titleId} className={styles.title}>
              Ana Ribeiro
            </h1>
            <p className={styles.muted}>
              Purchasing lead at Fermento Bakery · São Paulo
            </p>
            <div className={styles.badges}>
              <Badge tone="info">Negotiating</Badge>
              <Badge>Customer since Mar 2026</Badge>
            </div>
          </div>
        </div>
        <div className={styles.actions}>
          <Button onClick={writeNote}>Write a note</Button>
          <Button variant="primary" href="mailto:ana@fermento.example">
            Email Ana
          </Button>
        </div>
      </header>

      <div className={styles.stats}>
        <StatGroup minTileWidth={96}>
          <Stat
            label="Open deal"
            value={money(18400)}
            description={narrow ? undefined : "Closes on Jan 15"}
          />
          <Stat
            label="Paid so far"
            value={money(4200)}
            description={narrow ? undefined : "3-month pilot"}
          />
          <Stat
            label="Last contact"
            value="6"
            unit="days ago"
            description={narrow ? undefined : "Call on Dec 22"}
          />
        </StatGroup>
      </div>

      <div className={styles.layout}>
        <aside className={styles.aside}>
          <KeyValueList
            title="Contact"
            items={[
              {
                id: "email",
                label: "Email",
                value: (
                  <a className={styles.contactLink} href="mailto:ana@fermento.example">ana@fermento.example</a>
                ),
              },
              {
                id: "phone",
                label: "Phone",
                value: <a className={styles.contactLink} href="tel:+5511955550142">(11) 95555-0142</a>,
              },
              {
                id: "owner",
                label: "Account owner",
                value: (
                  <span className={styles.owner}>
                    <Avatar size="xs" src={you.src} alt="" initials="BL" />
                    Bruno Lima
                  </span>
                ),
              },
            ]}
          />
          <KeyValueList
            title="Company"
            items={[
              { id: "name", label: "Name", value: "Fermento Bakery" },
              { id: "size", label: "Size", value: "1 store · 14 people" },
              { id: "source", label: "Came from", value: "Website form" },
            ]}
          />
        </aside>
        <section className={styles.main} aria-label="Customer history">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              {
                id: "activity",
                label: "Activity",
                badge: events.length,
                content: activity,
              },
              {
                id: "deals",
                label: "Deals",
                badge: deals.length,
                content: dealList,
              },
              {
                id: "notes",
                label: "Notes",
                badge: notes.length || undefined,
                content: notePanel,
              },
            ]}
          />
          <p role="status" className={styles.notice}>
            {notice}
          </p>
        </section>
      </div>
    </div>
  );
}
