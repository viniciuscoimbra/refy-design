"use client";
import { useState } from "react";
import type { CommentAuthor, ThreadComment } from "../index";
import { Avatar, Button, Card, CommentThread, IconButton, Segmented, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./FeedBlock.module.css";

// A social feed: posts with a photo, like, save and comments, the people you follow or a mix
// picked for you, and accounts to follow on the side. Fixed clock, so "2 hours ago" reads the same
// in the preview and in its tests.
const NOW = "2026-12-20T18:00:00Z";

const me: CommentAuthor = { id: "me", name: "You" };
const ana: CommentAuthor = { id: "ana", name: "Ana Lima", avatar: photos.personAna };
const bruno: CommentAuthor = { id: "bruno", name: "Bruno Alves", avatar: photos.personBruno };
const clara: CommentAuthor = { id: "clara", name: "Clara Nunes", avatar: photos.personClara };

interface Post {
  id: string;
  author: CommentAuthor;
  place: string;
  age: string;
  src: string;
  alt: string;
  caption: string;
  likes: number;
  following: boolean;
  comments: ThreadComment[];
}

const POSTS: Post[] = [
  {
    id: "coast",
    author: clara,
    place: "Lisbon coast",
    age: "2 h",
    src: photos.coverCoast,
    alt: "Wet sand at low tide under a cloudy sky",
    caption: "Low tide on the way back from the coast. The sand kept the shape of the water.",
    likes: 1204,
    following: true,
    comments: [
      { id: "c1", author: ana, body: "This light is unreal.", createdAt: "2026-12-20T16:40:00Z" },
      { id: "c2", author: bruno, body: "Which beach is this?", createdAt: "2026-12-20T17:10:00Z" },
    ],
  },
  {
    id: "studio",
    author: bruno,
    place: "Porto",
    age: "5 h",
    src: photos.homeStudio,
    alt: "Grey sofa and a large plant",
    caption: "Moved the studio to a smaller room. Less space, more light.",
    likes: 318,
    following: true,
    comments: [{ id: "s1", author: clara, body: "The plant got the best spot.", createdAt: "2026-12-20T14:05:00Z" }],
  },
  {
    id: "neon",
    author: ana,
    place: "Downtown",
    age: "1 d",
    src: photos.coverNeon,
    alt: "Neon city at night",
    caption: "Night walk downtown. Every corner had a sign still on.",
    likes: 2981,
    following: false,
    comments: [],
  },
];

const SUGGESTED = [
  { id: "marta", name: "Marta Ruiz", initials: "MR", reason: "Followed by Clara" },
  { id: "kenji", name: "Kenji Sato", initials: "KS", reason: "New to the app" },
  { id: "lia", name: "Lia Okafor", initials: "LO", reason: "Followed by Bruno" },
];

const heart = (filled: boolean) => (
  <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
);
const bubble = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12z" />
  </svg>
);
const bookmark = (filled: boolean) => (
  <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 4h12v16l-6-4-6 4z" />
  </svg>
);

let nextId = 1;

function PostCard({ post }: { post: Post }) {
  const locale = useLocale();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState(post.comments);
  const likes = new Intl.NumberFormat(locale).format(post.likes + (liked ? 1 : 0));
  const count = comments.length;

  return (
    <article aria-labelledby={`${post.id}-author`}>
    <Card className={styles.post}>
      <header className={styles.head}>
        <Avatar src={post.author.avatar} alt="" size="sm" />
        <div className={styles.who}>
          <strong id={`${post.id}-author`}>{post.author.name}</strong>
          <span>{`${post.place} · ${post.age}`}</span>
        </div>
      </header>
      {/* Double click on the photo likes it, as in the apps; the heart button does the same for keyboard and touch. */}
      <img className={styles.photo} src={post.src} alt={post.alt} loading="lazy" onDoubleClick={() => setLiked(true)} />
      <div className={styles.actions}>
        <IconButton variant="ghost" size="lg" aria-label="Like" aria-pressed={liked} icon={heart(liked)} className={liked ? styles.liked : undefined} onClick={() => setLiked((value) => !value)} />
        <IconButton variant="ghost" size="lg" aria-label="Comment" aria-expanded={open} icon={bubble} onClick={() => setOpen(true)} />
        <IconButton variant="ghost" size="lg" className={styles.save} aria-label="Save" aria-pressed={saved} icon={bookmark(saved)} onClick={() => setSaved((value) => !value)} />
      </div>
      <div className={styles.body}>
        <p className={styles.likes}>{`${likes} likes`}</p>
        <p className={styles.caption}>
          <strong>{post.author.name}</strong> {post.caption}
        </p>
        {count > 0 && !open && (
          <Button variant="link" size="sm" className={styles.more} onClick={() => setOpen(true)}>
            {count === 1 ? "View 1 comment" : `View ${count} comments`}
          </Button>
        )}
        {open && (
          <CommentThread
            className={styles.thread}
            label={`Comments on the post by ${post.author.name}`}
            comments={comments}
            currentUser={me}
            now={NOW}
            onReply={(text, parentId) => {
              const comment: ThreadComment = { id: `${post.id}-new-${nextId++}`, author: me, body: text, createdAt: NOW };
              setComments((list) =>
                parentId ? list.map((item) => (item.id === parentId ? { ...item, replies: [...(item.replies ?? []), comment] } : item)) : [...list, comment],
              );
            }}
          />
        )}
      </div>
    </Card>
    </article>
  );
}

export function FeedBlock() {
  const [view, setView] = useState("for-you");
  const [follows, setFollows] = useState<string[]>([]);
  const posts = view === "following" ? POSTS.filter((post) => post.following) : POSTS;

  return (
    <div className={styles.page}>
      <main className={styles.feed} aria-labelledby="feed-title">
        <div className={styles.top}>
          <h1 id="feed-title" className={styles.title}>Home</h1>
          <Segmented
            label="Posts to show"
            value={view}
            onChange={setView}
            options={[
              { value: "for-you", label: "For you" },
              { value: "following", label: "Following" },
            ]}
          />
        </div>
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </main>
      <aside className={styles.side} aria-labelledby="suggested-title">
        <h2 id="suggested-title" className={styles.sideTitle}>Suggested for you</h2>
        <ul className={styles.people}>
          {SUGGESTED.map((person) => {
            const following = follows.includes(person.id);
            return (
              <li key={person.id} className={styles.person}>
                <Avatar initials={person.initials} seed={person.id} alt="" size="sm" />
                <div className={styles.who}>
                  <strong>{person.name}</strong>
                  <span>{person.reason}</span>
                </div>
                <Button
                  size="sm"
                  variant={following ? "ghost" : "link"}
                  aria-pressed={following}
                  aria-label={following ? `Following ${person.name}` : `Follow ${person.name}`}
                  onClick={() => setFollows((list) => (following ? list.filter((id) => id !== person.id) : [...list, person.id]))}
                >
                  {following ? "Following" : "Follow"}
                </Button>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
