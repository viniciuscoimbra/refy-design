"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { Badge, Button, Divider, IconButton, Message, MessageScroller, PresenceAvatars, RichTextEditor, useLocale } from "../index";
import type { MentionOption, PresencePerson } from "../index";
import styles from "./TeamChatBlock.module.css";

// Fixed day and zone, so message times read the same in the preview and in its tests.
const TIME_ZONE = "America/Sao_Paulo";
const ME = { name: "Clara Reis", initials: "CR" };

type Post = { id: string; author: string; initials: string; at: string; text?: string; html?: string };
type Channel = { id: string; name: string; topic: string; unread: number; posts: Post[] };

const people: PresencePerson[] = [
  { id: "ana", name: "Ana Souza" },
  { id: "bruno", name: "Bruno Lima" },
  { id: "clara", name: "Clara Reis" },
  { id: "diego", name: "Diego Martins", status: "away" },
  { id: "elena", name: "Elena Rocha" },
];

const mentions: MentionOption[] = people.map((person) => ({ id: person.id, label: person.name }));

const post = (id: string, author: string, at: string, text: string): Post => ({
  id,
  author,
  initials: author
    .split(" ")
    .map((part) => part[0])
    .join(""),
  at: `2027-01-13T${at}:00-03:00`,
  text,
});

const start: Channel[] = [
  {
    id: "general",
    name: "general",
    topic: "News for the whole studio",
    unread: 0,
    posts: [
      post("g1", "Elena Rocha", "08:55", "Good morning! The coffee machine on the second floor is fixed."),
      post("g2", "Bruno Lima", "09:12", "Reminder: all-hands moves to 16:00 today."),
    ],
  },
  {
    id: "design",
    name: "design",
    topic: "Reviews, critiques and the new checkout",
    unread: 3,
    posts: [
      post("d1", "Ana Souza", "09:40", "I posted the new checkout screens in the review board."),
      post("d2", "Clara Reis", "09:46", "Looks great. Can we try a bigger total on phones?"),
      post("d3", "Ana Souza", "10:05", "Sure, trying two sizes now."),
      post("d4", "Bruno Lima", "10:31", "The coupon field needs an error state too. It fails silently today."),
      post("d5", "Ana Souza", "10:38", "Good catch. Adding it to the next round."),
      post("d6", "Elena Rocha", "10:42", "Can someone check the dark mode version before the review at 14:00?"),
    ],
  },
  {
    id: "releases",
    name: "releases",
    topic: "What ships and when",
    unread: 5,
    posts: [
      post("r1", "Bruno Lima", "08:30", "Release 4.12 is in staging."),
      post("r2", "Diego Martins", "09:02", "Support checked the cart fix. No new tickets since yesterday."),
      post("r3", "Bruno Lima", "09:20", "Going to production at 11:00."),
      post("r4", "Bruno Lima", "11:04", "Deploy done. Watching errors for the next hour."),
      post("r5", "Elena Rocha", "11:10", "Nice work, everyone!"),
    ],
  },
  {
    id: "random",
    name: "random",
    topic: "Anything goes",
    unread: 0,
    posts: [post("x1", "Diego Martins", "12:15", "Lunch at the new place on the corner?")],
  },
];

const backIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

let nextId = 1;

export function TeamChatBlock() {
  const locale = useLocale();
  const [channels, setChannels] = useState(() => start.map((channel) => (channel.id === "design" ? { ...channel, unread: 0 } : channel)));
  const [openId, setOpenId] = useState("design");
  // Where "New messages" goes in each channel: the number of posts read before it was opened.
  const [readUpTo, setReadUpTo] = useState<Record<string, number>>(() => ({ design: 3 }));
  const [view, setView] = useState<"list" | "channel">("channel");
  const [draft, setDraft] = useState("");
  const [focusTarget, setFocusTarget] = useState<"channel" | "list" | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const current = channels.find((channel) => channel.id === openId)!;
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE });
  const stacked = () => typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches;

  // On a phone the list and the channel are two screens; focus follows the screen that shows up.
  useEffect(() => {
    if (focusTarget === "channel") title.current?.focus();
    if (focusTarget === "list") page.current?.querySelector<HTMLElement>(`[data-channel="${openId}"]`)?.focus();
    if (focusTarget) setFocusTarget(null);
  }, [focusTarget, openId]);

  const open = (id: string) => {
    const channel = channels.find((item) => item.id === id)!;
    setReadUpTo((marks) => ({ ...marks, [id]: channel.unread ? channel.posts.length - channel.unread : channel.posts.length }));
    setChannels((list) => list.map((item) => (item.id === id ? { ...item, unread: 0 } : item)));
    setOpenId(id);
    setDraft("");
    setView("channel");
    if (stacked()) setFocusTarget("channel");
  };

  const send = () => {
    const text = draft.replace(/<[^>]+>/g, "").trim();
    if (!text) return;
    const mine: Post = { id: `me-${nextId++}`, author: ME.name, initials: ME.initials, at: "2027-01-13T10:45:00-03:00", html: draft };
    setChannels((list) => list.map((item) => (item.id === openId ? { ...item, posts: [...item.posts, mine] } : item)));
    setDraft("");
  };

  const divider = readUpTo[openId] ?? current.posts.length;

  return (
    <div ref={page} className={styles.page} data-view={view}>
      <nav className={styles.sidebar} aria-label="Channels">
        <p className={styles.workspace}>Studio Norte</p>
        <h2 className={styles.sectionTitle}>Channels</h2>
        <ul className={styles.channels}>
          {channels.map((channel) => (
            <li key={channel.id}>
              <button
                type="button"
                data-channel={channel.id}
                className={styles.channel}
                aria-current={channel.id === openId ? "page" : undefined}
                data-unread={channel.unread > 0 || undefined}
                onClick={() => open(channel.id)}
              >
                <span className={styles.channelName}>
                  <span aria-hidden="true">#</span>
                  {channel.name}
                </span>
                {channel.unread > 0 && (
                  <Badge tone="info">
                    {channel.unread}
                    <span className={styles.srOnly}> unread</span>
                  </Badge>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <main className={styles.channelView}>
        <header className={styles.head}>
          <span className={styles.back}>
            <IconButton aria-label="Back to channels" icon={backIcon} variant="ghost" onClick={() => { setView("list"); setFocusTarget("list"); }} />
          </span>
          <div className={styles.who}>
            <h1 ref={title} tabIndex={-1} className={styles.channelTitle}>
              <span aria-hidden="true">#</span>
              {current.name}
            </h1>
            <p className={styles.topic}>{current.topic}</p>
          </div>
          <PresenceAvatars people={people} size="sm" max={3} />
        </header>

        <div className={styles.history}>
          <MessageScroller key={current.id} maxHeight={440} label={`Messages in #${current.name}`}>
            {current.posts.map((item, index) => (
              <Fragment key={item.id}>
                {index === divider && <Divider className={styles.newDivider} label="New messages" spacing="sm" />}
                <Message author={item.author} initials={item.initials} time={time.format(new Date(item.at))}>
                  {item.html ? <div className={styles.rich} dangerouslySetInnerHTML={{ __html: item.html }} /> : item.text}
                </Message>
              </Fragment>
            ))}
          </MessageScroller>
        </div>

        <div className={styles.composer}>
          <RichTextEditor
            label={`Message #${current.name}`}
            value={draft}
            onChange={(value) => setDraft(value.html)}
            formats={["bold", "italic", "link", "bulletList"]}
            mentionOptions={mentions}
            placeholder="Write a message, @ to mention"
            rows={2}
          />
          <Button className={styles.send} size="sm" onClick={send} disabled={!draft.replace(/<[^>]+>/g, "").trim()}>
            Send
          </Button>
        </div>
      </main>
    </div>
  );
}
