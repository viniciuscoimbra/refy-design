import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { TagsInput } from "./TagsInput";

const labels = ["bug", "design", "documentation", "accessibility", "performance", "good first issue", "help wanted"];

const meta = {
  id: "components-molecules-tagsinput",
  title: "Components/Molecules/TagsInput",
  component: TagsInput,
  tags: ["autodocs"],
  args: { label: "Labels", placeholder: "Add a label", defaultValue: ["design", "accessibility"] },
} satisfies Meta<typeof TagsInput>;
export default meta;
type Story = StoryObj<typeof TagsInput>;

export const Padrao: Story = { name: "Default" };
export const Sugestoes: Story = {
  name: "Suggestions",
  args: { defaultValue: ["bug"], suggestions: labels, hint: "Pick a known label or type a new one." },
};
export const Controlado: Story = {
  name: "Controlled",
  render: () => {
    const [tags, setTags] = useState<string[]>(["react", "css"]);
    return (
      <div style={{ display: "grid", gap: "var(--space-2)" }}>
        <TagsInput label="Skills" value={tags} onChange={setTags} placeholder="Type and press Enter" />
        <p style={{ margin: 0 }}>Tags: {tags.length ? tags.join(", ") : "none"}</p>
      </div>
    );
  },
};
export const Validacao: Story = {
  name: "Validation and limit",
  args: {
    label: "Invite by email",
    placeholder: "name@example.com",
    defaultValue: ["ana@example.com"],
    max: 3,
    hint: "Up to 3 people. Paste a list separated by commas.",
    validate: (tag: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag) ? undefined : `${tag} is not a valid email`),
  },
};
export const Estados: Story = {
  name: "States",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <TagsInput label="Topics" defaultValue={["travel"]} error="Add at least two topics" />
      <TagsInput label="Locked" defaultValue={["finance", "q4"]} disabled />
    </div>
  ),
};
