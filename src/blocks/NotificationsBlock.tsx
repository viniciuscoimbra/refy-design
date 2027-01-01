"use client";
import { useState } from "react";
import { ActivityItem, Button, Drawer, Segmented } from "../index";
import { photos } from "./photos";
import styles from "./NotificationsBlock.module.css";

// Notifications of a social app: likes, comments, mentions and new followers grouped by when they
// happened, a filter for mentions and for activity on your posts, unread ones marked until you
// read them, and follow back right on the line.
type Kind = "like" | "comment" | "mention" | "follow";
interface Note {
  id: string;
  kind: Kind;
  actor: { name: string; src?: string; seed?: string };
  text: string;
  quote?: string;
  age: string;
  group: "today" | "week" | "earlier";
  thumb?: { src: string; alt: string };
}

const NOTES: Note[] = [
  { id: "n1", kind: "like", actor: { name: "Ana Lima", src: photos.personAna }, text: "liked your photo.", age: "12 min", group: "today", thumb: { src: photos.coverCoast, alt: "Your photo: sea and rocks in black and white" } },
  { id: "n2", kind: "comment", actor: { name: "Bruno Alves", src: photos.personBruno }, text: "commented on your photo:", quote: "Which beach is this?", age: "1 h", group: "today", thumb: { src: photos.coverCoast, alt: "Your photo: sea and rocks in black and white" } },
  { id: "n3", kind: "follow", actor: { name: "Marta Ruiz", seed: "marta" }, text: "started following you.", age: "3 h", group: "today" },
  { id: "n4", kind: "mention", actor: { name: "Kenji Sato", seed: "kenji" }, text: "mentioned you in a comment:", quote: "@clara you have to see this view.", age: "2 d", group: "week", thumb: { src: photos.coverPlateau, alt: "Kenji's photo: green field after the rain" } },
  { id: "n5", kind: "like", actor: { name: "Lia Okafor", seed: "lia" }, text: "liked your comment:", quote: "The plant got the best spot.", age: "4 d", group: "week" },
  { id: "n6", kind: "follow", actor: { name: "Tom Becker", seed: "tom" }, text: "started following you.", age: "6 d", group: "week" },
  { id: "n7", kind: "comment", actor: { name: "Clara Nunes", src: photos.personClara }, text: "replied to your comment:", quote: "Next time, come along.", age: "2 w", group: "earlier", thumb: { src: photos.homeBalcony, alt: "Clara's photo: balconies full of plants" } },
];
const GROUPS = [
  { id: "today", title: "Today" },
  { id: "week", title: "This week" },
  { id: "earlier", title: "Earlier" },
] as const;
const UNREAD = ["n1", "n2", "n3"];

export function NotificationsBlock() {
  const [filter, setFilter] = useState("all");
  const [unread, setUnread] = useState<string[]>(UNREAD);
  const [followed, setFollowed] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  // A notification opens what happened (the photo, the comment, the profile) and counts as read.
  const [open, setOpen] = useState<Note | null>(null);
  const show = (note: Note) => {
    setOpen(note);
    setUnread((ids) => ids.filter((id) => id !== note.id));
  };
  const follow = (note: Note) => setFollowed((ids) => (ids.includes(note.id) ? ids.filter((id) => id !== note.id) : [...ids, note.id]));
  const shown = NOTES.filter((note) => (filter === "mentions" ? note.kind === "mention" : filter === "posts" ? note.kind === "like" || note.kind === "comment" : true));

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <h1 className={styles.title}>Notifications</h1>
        {/* aria-disabled keeps the focus on the button once nothing is left to mark, and the count is said. */}
        <Button
          variant="link"
          size="sm"
          aria-disabled={unread.length === 0 || undefined}
          onClick={() => {
            if (unread.length === 0) return;
            setNotice(unread.length === 1 ? "1 notification marked as read." : `${unread.length} notifications marked as read.`);
            setUnread([]);
          }}
        >
          Mark all as read
        </Button>
      </header>
      <Segmented
        className={styles.filter}
        label="Show"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "All" },
          { value: "mentions", label: "Mentions" },
          { value: "posts", label: "My posts" },
        ]}
      />
      {GROUPS.map((group) => {
        const notes = shown.filter((note) => note.group === group.id);
        if (notes.length === 0) return null;
        return (
          <section key={group.id} className={styles.group} aria-labelledby={`group-${group.id}`}>
            <h2 id={`group-${group.id}`} className={styles.groupTitle}>{group.title}</h2>
            <ul className={styles.list}>
              {notes.map((note) => {
                const isUnread = unread.includes(note.id);
                const isFollowed = followed.includes(note.id);
                return (
                  // Unread lines carry the word for screen readers, not only the tint and the dot.
                  <li key={note.id} className={styles.item} data-unread={isUnread || undefined}>
                    <ActivityItem
                      density="compact"
                      actor={{ name: note.actor.name, src: note.actor.src, seed: note.actor.seed }}
                      title={
                        <button type="button" className={styles.open} onClick={() => show(note)}>
                          <span className={styles.srOnly}>{`${note.actor.name} `}</span>
                          {note.text}
                          {note.quote && (
                            <>
                              {" "}
                              <q className={styles.quote}>{note.quote}</q>
                            </>
                          )}
                        </button>
                      }
                      timestamp={
                        <>
                          {note.age}
                          {isUnread && <span className={styles.srOnly}>Unread</span>}
                        </>
                      }
                      action={
                        note.kind === "follow" ? (
                          <Button
                            size="sm"
                            variant={isFollowed ? "secondary" : "primary"}
                            aria-pressed={isFollowed}
                            aria-label={isFollowed ? `Following: ${note.actor.name}` : `Follow back: ${note.actor.name}`}
                            onClick={() => follow(note)}
                          >
                            {isFollowed ? "Following" : "Follow back"}
                          </Button>
                        ) : note.thumb ? (
                          <img className={styles.thumb} src={note.thumb.src} alt={note.thumb.alt} loading="lazy" />
                        ) : undefined
                      }
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {shown.length === 0 && <p className={styles.empty}>Nothing here yet.</p>}
      <p role="status" className={styles.srOnly}>{notice}</p>
      <Drawer open={open !== null} onOpenChange={(next) => !next && setOpen(null)} title={open?.actor.name}>
        {open && (
          <div className={styles.detail}>
            {open.thumb && <img className={styles.detailPhoto} src={open.thumb.src} alt={open.thumb.alt} />}
            <p className={styles.detailText}>
              {`${open.actor.name} ${open.text}`}
              {open.quote && (
                <>
                  {" "}
                  <q className={styles.quote}>{open.quote}</q>
                </>
              )}
            </p>
            <p className={styles.detailAge}>{open.age}</p>
            {open.kind === "follow" && (
              <Button variant={followed.includes(open.id) ? "secondary" : "primary"} aria-pressed={followed.includes(open.id)} onClick={() => follow(open)}>
                {followed.includes(open.id) ? "Following" : "Follow back"}
              </Button>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
