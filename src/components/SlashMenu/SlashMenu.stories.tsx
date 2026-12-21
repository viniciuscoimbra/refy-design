import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { useLocale } from "../../lib/locale";
import type { SlashMenuItem } from "./SlashMenu";
import { SlashMenu } from "./SlashMenu";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const items: SlashMenuItem[] = [
  { id: "heading", label: "Heading", description: "Big section title", block: "heading", keywords: "title h2", icon: icon("M6 4v16M18 4v16M6 12h12") },
  { id: "subheading", label: "Subheading", description: "Smaller title", block: "subheading", keywords: "title h3", icon: icon("M7 6v12M15 6v12M7 12h8") },
  { id: "bullets", label: "Bulleted list", description: "List with dots", block: "bulletList", icon: icon("M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01") },
  { id: "numbers", label: "Numbered list", description: "List with numbers", block: "orderedList", icon: icon("M10 6h10M10 12h10M10 18h10M4 6h1v4M4 10h2") },
  { id: "quote", label: "Quote", description: "Highlighted citation", block: "quote", icon: icon("M6 17h3l2-4V7H5v6h3M14 17h3l2-4V7h-6v6h3") },
  { id: "divider", label: "Divider", description: "Line between sections", block: "divider", icon: icon("M4 12h16") },
];

const meta = {
  id: "components-molecules-slashmenu",
  title: "Components/Molecules/SlashMenu",
  component: SlashMenu,
  tags: ["autodocs"],
  args: { label: "Notes", items, placeholder: "Type / for blocks", hint: "Type / at the start of a line to add a heading, a list or a quote." },
  decorators: [(Story) => <div style={{ maxWidth: 520 }}><Story /></div>],
} satisfies Meta<typeof SlashMenu>;
export default meta;
type Story = StoryObj<typeof SlashMenu>;

function WithLog(props: Partial<React.ComponentProps<typeof SlashMenu>>) {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <SlashMenu label="Notes" items={items} {...props} onSelect={(item) => setLast(item.label)} />
      <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-2)" }} data-last-choice="">
        Last block: {last ?? "none"}
      </p>
    </div>
  );
}

export const Padrao: Story = { name: "Default", render: (args) => <WithLog {...args} /> };

export const Grupos: Story = {
  name: "Groups",
  args: {
    items: [
      { id: "text", label: "Text", description: "Plain paragraph", block: "paragraph", group: "Basic" },
      { id: "heading", label: "Heading", description: "Big section title", block: "heading", group: "Basic" },
      { id: "bullets", label: "Bulleted list", block: "bulletList", group: "Lists" },
      { id: "numbers", label: "Numbered list", block: "orderedList", group: "Lists" },
      { id: "todo", label: "To-do", description: "Item to check off", insert: "- [ ] ", keywords: "task checkbox", group: "Lists" },
    ],
  },
};

// Entries without a block run app code: here, today's date in the page locale.
function DateDemo() {
  const locale = useLocale();
  const today = new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date());
  return (
    <WithLog
      label="Meeting notes"
      placeholder="Type /date"
      hint="Try /date or /signature."
      items={[
        { id: "date", label: "Today's date", description: today, insert: `${today} `, keywords: "date day" },
        { id: "signature", label: "Signature", description: "Your name and role", insert: "— Ana Souza, Product design", keywords: "sign name" },
        ...items,
      ]}
    />
  );
}
export const Personalizado: Story = { name: "Custom entries", render: () => <DateDemo /> };

export const Controlado: Story = {
  name: "Controlled",
  render: function Controlled(args) {
    const [text, setText] = useState("## Weekly review\n\n");
    return (
      <div style={{ display: "grid", gap: "var(--space-3)" }}>
        <SlashMenu {...args} value={text} onChange={setText} />
        <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-2)" }}>{text.length} characters</p>
      </div>
    );
  },
};

export const Desligado: Story = { name: "Disabled", args: { disabled: true, defaultValue: "Notes are locked while the review is open." } };
