import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import type { MentionOption } from "../Mentions";
import { CommentThread } from "./CommentThread";
import type { CommentAuthor, ThreadComment } from "./CommentThread";

// A fixed clock keeps "2 hours ago" the same in every screenshot.
const NOW = "2026-12-20T15:00:00Z";
const ana: CommentAuthor = { id: "ana", name: "Ana Souza" };
const bruno: CommentAuthor = { id: "bruno", name: "Bruno Lima" };
const clara: CommentAuthor = { id: "clara", name: "Clara Reis" };
const people: MentionOption[] = [
  { id: "ana", label: "Ana Souza", description: "Design" },
  { id: "bruno", label: "Bruno Lima", description: "Engineering" },
  { id: "clara", label: "Clara Reis", description: "Product" },
];

const seed: ThreadComment[] = [
  {
    id: "c1",
    author: bruno,
    body: "The export button times out on files over 50 MB. Can we stream the download instead of building it in memory?",
    createdAt: "2026-12-20T13:00:00Z",
    reactions: [
      { emoji: "👍", count: 3, users: ["Ana Souza", "Clara Reis", "Diego"] },
      { emoji: "👀", count: 1, users: ["Clara Reis"] },
    ],
    replies: [
      {
        id: "c2",
        author: clara,
        body: "Agreed. @Ana Souza, does the progress bar still make sense if we stream?",
        createdAt: "2026-12-20T13:40:00Z",
      },
      {
        id: "c3",
        author: ana,
        body: "Yes, we can show bytes sent. I will update the mockup today.",
        createdAt: "2026-12-20T14:10:00Z",
        edited: true,
        reactions: [{ emoji: "🙏", count: 1, users: ["Bruno Lima"] }],
      },
    ],
  },
  {
    id: "c4",
    author: ana,
    body: "Added the new empty state to the file. Feedback welcome before Friday.",
    createdAt: "2026-12-19T11:00:00Z",
  },
];

const meta = {
  id: "components-organisms-commentthread",
  title: "Components/Organisms/CommentThread",
  component: CommentThread,
  tags: ["autodocs"],
  args: { comments: seed, now: NOW },
} satisfies Meta<typeof CommentThread>;
export default meta;
type Story = StoryObj<typeof CommentThread>;

let next = 100;
const toggleReaction = (comment: ThreadComment, emoji: string, me: string): ThreadComment => {
  const list = comment.reactions ?? [];
  const found = list.find((r) => r.emoji === emoji);
  const reactions = !found
    ? [...list, { emoji, count: 1, reacted: true, users: [me] }]
    : list
        .map((r) => (r.emoji === emoji ? { ...r, count: r.count + (r.reacted ? -1 : 1), reacted: !r.reacted } : r))
        .filter((r) => r.count > 0);
  return { ...comment, reactions };
};

function ThreadDemo() {
  const [comments, setComments] = useState(seed);
  const map = (fn: (c: ThreadComment) => ThreadComment | null) =>
    setComments((list) =>
      list
        .map((c) => fn(c))
        .filter((c): c is ThreadComment => c !== null)
        .map((c) => ({ ...c, replies: c.replies?.map((r) => fn(r)).filter((r): r is ThreadComment => r !== null) })),
    );
  return (
    <div style={{ maxWidth: 640 }}>
      <CommentThread
        comments={comments}
        currentUser={ana}
        now={NOW}
        mentionOptions={people}
        onReply={(body, parentId) => {
          const comment: ThreadComment = { id: `n${next++}`, author: ana, body, createdAt: NOW };
          setComments((list) => (parentId ? list.map((c) => (c.id === parentId ? { ...c, replies: [...(c.replies ?? []), comment] } : c)) : [...list, comment]));
        }}
        onEdit={(id, body) => map((c) => (c.id === id ? { ...c, body, edited: true } : c))}
        onDelete={(id) => map((c) => (c.id === id ? null : c))}
        onReact={(id, emoji) => map((c) => (c.id === id ? toggleReaction(c, emoji, ana.name) : c))}
      />
    </div>
  );
}

export const Padrao: Story = { name: "Default", render: () => <ThreadDemo /> };

export const SoLeitura: Story = { name: "Read only", args: { comments: seed, now: NOW } };

export const Carregando: Story = { name: "Loading", args: { comments: [], loading: true } };

function EmptyDemo() {
  const [comments, setComments] = useState<ThreadComment[]>([]);
  return (
    <div style={{ maxWidth: 640 }}>
      <CommentThread
        comments={comments}
        currentUser={ana}
        now={NOW}
        onReply={(body) => setComments((list) => [...list, { id: `n${next++}`, author: ana, body, createdAt: NOW }])}
      />
    </div>
  );
}
export const Vazio: Story = { name: "Empty", render: () => <EmptyDemo /> };

function ResolveDemo() {
  const [resolved, setResolved] = useState(false);
  return <div style={{ maxWidth: 640 }}><CommentThread comments={seed} currentUser={ana} now={NOW} onReply={() => {}} resolved={resolved} onResolvedChange={setResolved} /></div>;
}

export const Resolver: Story = { name: "Resolve", render: () => <ResolveDemo /> };
