import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Reactions } from "../Reactions";
import type { Reaction } from "../Reactions";
import { EmojiPicker } from "./EmojiPicker";
import type { EmojiCategory } from "./EmojiPicker";

const meta = {
  id: "components-molecules-emojipicker",
  title: "Components/Molecules/EmojiPicker",
  component: EmojiPicker,
  tags: ["autodocs"],
  args: { onSelect: () => undefined },
} satisfies Meta<typeof EmojiPicker>;
export default meta;
type Story = StoryObj<typeof EmojiPicker>;

function PickedDemo(props: { skinTones?: boolean; recentKey?: string; categories?: EmojiCategory[]; columns?: number }) {
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", justifyItems: "start" }}>
      <div style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-lg)", background: "var(--surface)" }}>
        <EmojiPicker {...props} onSelect={(emoji) => setPicked((list) => [...list, emoji])} />
      </div>
      <p style={{ margin: 0, color: "var(--ink-2)", fontSize: "var(--text-sm)" }}>
        Picked: <output>{picked.join(" ") || "nothing yet"}</output>
      </p>
    </div>
  );
}

export const Padrao: Story = { name: "Default", render: () => <PickedDemo /> };

export const TonsDePele: Story = { name: "Skin tones", render: () => <PickedDemo skinTones /> };

export const RecentesSalvos: Story = {
  name: "Saved recents",
  render: () => <PickedDemo recentKey="refy-story-emoji-recent" />,
};

const votes: EmojiCategory[] = [
  {
    id: "votes",
    label: "Votes",
    emojis: [
      { emoji: "👍", name: "agree", keywords: ["yes"] },
      { emoji: "👎", name: "disagree", keywords: ["no"] },
      { emoji: "🤔", name: "not sure", keywords: ["maybe"] },
    ],
  },
  {
    id: "status",
    label: "Status",
    emojis: [
      { emoji: "✅", name: "done" },
      { emoji: "🚧", name: "in progress" },
      { emoji: "⛔", name: "blocked" },
    ],
  },
];
export const ConjuntoProprio: Story = { name: "Custom set", render: () => <PickedDemo categories={votes} columns={6} /> };

function ReactionsDemo() {
  const [reactions, setReactions] = useState<Reaction[]>([
    { emoji: "👍", count: 4, reacted: true, users: ["Ana", "Bruno", "Clara", "You"] },
    { emoji: "🎉", count: 2, users: ["Diego", "Eva"] },
  ]);
  const toggle = (emoji: string) =>
    setReactions((list) => {
      const found = list.find((r) => r.emoji === emoji);
      if (!found) return [...list, { emoji, count: 1, reacted: true }];
      const count = found.count + (found.reacted ? -1 : 1);
      return count > 0 ? list.map((r) => (r.emoji === emoji ? { ...r, count, reacted: !r.reacted } : r)) : list.filter((r) => r.emoji !== emoji);
    });
  return <Reactions reactions={reactions} onToggle={toggle} onAdd={toggle} picker="full" />;
}
export const NasReacoes: Story = { name: "In Reactions", render: () => <ReactionsDemo /> };
