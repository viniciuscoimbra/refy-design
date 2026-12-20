import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Reactions } from "./Reactions";
import type { Reaction } from "./Reactions";

const sample: Reaction[] = [
  { emoji: "👍", count: 12, reacted: true, label: "thumbs up", users: ["Ana", "Bruno", "Clara", "Diego", "Eva"] },
  { emoji: "🎉", count: 4, users: ["Bruno", "Clara", "Fábio", "Gil"] },
  { emoji: "❤️", count: 2, users: ["Ana", "Eva"] },
  { emoji: "👀", count: 1, users: ["Diego"] },
];

const meta = {
  id: "components-molecules-reactions",
  title: "Components/Molecules/Reactions",
  component: Reactions,
  tags: ["autodocs"],
  args: { reactions: sample, onToggle: () => {}, onAdd: () => {} },
} satisfies Meta<typeof Reactions>;
export default meta;
type Story = StoryObj<typeof Reactions>;

export const Padrao: Story = { name: "Default" };

const ME = "You";

function useReactions(initial: Reaction[]) {
  const [list, setList] = useState(initial);
  const toggle = (emoji: string) =>
    setList((items) =>
      items
        .map((r) => (r.emoji === emoji ? { ...r, reacted: !r.reacted, count: r.count + (r.reacted ? -1 : 1), users: r.reacted ? r.users?.filter((u) => u !== ME) : [ME, ...(r.users ?? [])] } : r))
        .filter((r) => r.count > 0),
    );
  const add = (emoji: string) =>
    setList((items) => (items.some((r) => r.emoji === emoji) ? items.map((r) => (r.emoji === emoji && !r.reacted ? { ...r, reacted: true, count: r.count + 1, users: [ME, ...(r.users ?? [])] } : r)) : [...items, { emoji, count: 1, reacted: true, users: [ME] }]));
  return { list, toggle, add };
}

function MessageDemo() {
  const { list, toggle, add } = useReactions(sample);
  return (
    <article style={{ display: "grid", gap: "var(--space-2)", maxWidth: 480 }}>
      <p style={{ margin: 0 }}>
        <strong>Clara</strong> The new release is live. Thanks, everyone!
      </p>
      <Reactions reactions={list} onToggle={toggle} onAdd={add} />
    </article>
  );
}
export const NaMensagem: Story = { name: "In a message", render: () => <MessageDemo /> };

function ManyDemo() {
  const { list, toggle, add } = useReactions([
    { emoji: "🚀", count: 1280, users: ["Ana", "Bruno"] },
    { emoji: "👍", count: 342, reacted: true },
    { emoji: "🎉", count: 57 },
    { emoji: "❤️", count: 21 },
    { emoji: "😂", count: 9 },
    { emoji: "🔥", count: 3 },
    { emoji: "👏", count: 2 },
  ]);
  return <Reactions reactions={list} onToggle={toggle} onAdd={add} max={4} />;
}
export const ComLimite: Story = { name: "With max", render: () => <ManyDemo /> };

export const Pequeno: Story = { name: "Small", args: { size: "sm" } };

export const SoLeitura: Story = { name: "Read only", args: { disabled: true, onAdd: undefined } };

export const OpcoesProprias: Story = {
  name: "Custom options",
  render: () => {
    const { list, toggle, add } = useReactions([{ emoji: "✅", count: 3, users: ["Ana", "Bruno", "Clara"] }]);
    return <Reactions reactions={list} onToggle={toggle} onAdd={add} options={["✅", "❌", "👀", "🙋"]} label="Votes" />;
  },
};
