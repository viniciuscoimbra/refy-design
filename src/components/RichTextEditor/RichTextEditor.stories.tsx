import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import type { RichTextValue } from "./RichTextEditor";
import { RichTextEditor } from "./RichTextEditor";
import type { SlashMenuItem } from "../SlashMenu";

const meta = {
  id: "components-organisms-richtexteditor",
  title: "Components/Organisms/RichTextEditor",
  component: RichTextEditor,
  tags: ["autodocs"],
  args: {
    label: "Description",
    placeholder: "Write a description…",
    defaultValue:
      "<p>The launch moves to <strong>next Tuesday</strong>. Read the <a href=\"https://example.com/plan\">updated plan</a> before the review.</p><ul><li>Confirm the venue</li><li>Send the invitations</li></ul>",
  },
  decorators: [(Story) => <div style={{ maxWidth: 560 }}><Story /></div>],
} satisfies Meta<typeof RichTextEditor>;
export default meta;
type Story = StoryObj<typeof RichTextEditor>;

const people = [
  { id: "ana", label: "Ana Souza", description: "Product design" },
  { id: "bruno", label: "Bruno Lima", description: "Engineering" },
  { id: "carla", label: "Carla Mendes", description: "Marketing" },
  { id: "diego", label: "Diego Rocha", description: "Support" },
];

const blocks: SlashMenuItem[] = [
  { id: "text", label: "Text", description: "Plain paragraph", block: "paragraph", group: "Basic" },
  { id: "heading", label: "Heading", description: "Big section title", block: "heading", keywords: "title h2", group: "Basic" },
  { id: "subheading", label: "Subheading", description: "Smaller title", block: "subheading", keywords: "title h3", group: "Basic" },
  { id: "bullets", label: "Bulleted list", description: "List with dots", block: "bulletList", group: "Lists" },
  { id: "numbers", label: "Numbered list", description: "List with numbers", block: "orderedList", group: "Lists" },
  { id: "quote", label: "Quote", description: "Highlighted citation", block: "quote", group: "Other" },
  { id: "divider", label: "Divider", description: "Line between sections", block: "divider", group: "Other" },
];

/** Shows what the editor gives back, the way an app would store it. */
function WithOutput(props: Partial<React.ComponentProps<typeof RichTextEditor>>) {
  const [value, setValue] = useState<RichTextValue | null>(null);
  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <RichTextEditor label="Description" {...props} onChange={setValue} />
      <section aria-label="Output" style={{ display: "grid", gap: "var(--space-2)", fontSize: "var(--text-xs)", color: "var(--ink-2)" }}>
        <strong>HTML</strong>
        <pre data-output="html" style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "var(--font-mono)" }}>{value?.html ?? "—"}</pre>
        <strong>Markdown</strong>
        <pre data-output="markdown" style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "var(--font-mono)" }}>{value?.markdown ?? "—"}</pre>
      </section>
    </div>
  );
}

export const Padrao: Story = { name: "Default", render: (args) => <WithOutput {...args} /> };

export const MencoesEBlocos: Story = {
  name: "Mentions and blocks",
  args: {
    label: "Update",
    defaultValue: "",
    placeholder: "Type @ to mention someone or / for blocks",
    hint: "Type @ to mention a teammate, / at the start of a line for a heading, list or quote.",
    mentionOptions: people,
    slashItems: blocks,
  },
  render: (args) => <WithOutput {...args} />,
};

export const Vazio: Story = { name: "Empty", args: { defaultValue: "", hint: "Ctrl or Cmd + B, I and K format the selection." } };

export const FormatosBasicos: Story = {
  name: "Basic formats",
  args: { label: "Comment", formats: ["bold", "italic", "link"], defaultValue: "", placeholder: "Leave a comment", rows: 3 },
};

export const SomenteLeitura: Story = { name: "Read only", args: { readOnly: true } };

export const ComErro: Story = { name: "Error", args: { error: "Add at least one sentence about the change.", defaultValue: "" } };

export const Desligado: Story = { name: "Disabled", args: { disabled: true } };
