import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { photos } from "../../blocks/photos";
import { Button } from "../Button";
import { Mentions } from "./Mentions";
import type { MentionOption, MentionRef } from "./Mentions";

const people: MentionOption[] = [
  { id: "ana", label: "Ana Souza", description: "@ana · Design", avatar: photos.personAna },
  { id: "bruno", label: "Bruno Lima", description: "@bruno · Frontend", avatar: photos.personBruno },
  { id: "clara", label: "Clara Mendes", description: "@clara · Product", avatar: photos.personClara },
  { id: "joao", label: "João Pereira", description: "@joao · Backend" },
  { id: "mariana", label: "Mariana Costa", description: "@mariana · Support" },
  { id: "pedro", label: "Pedro Alves", description: "@pedro · Data" },
];

const channels: MentionOption[] = [
  { id: "design", label: "design", description: "Reviews and critiques" },
  { id: "frontend", label: "frontend", description: "Web and mobile" },
  { id: "releases", label: "releases", description: "What shipped" },
  { id: "support", label: "support", description: "Customer questions" },
];

const meta = {
  id: "components-molecules-mentions",
  title: "Components/Molecules/Mentions",
  component: Mentions,
  tags: ["autodocs"],
  args: { label: "Comment", options: people, placeholder: "Type @ to mention someone" },
} satisfies Meta<typeof Mentions>;
export default meta;
type Story = StoryObj<typeof Mentions>;

export const Padrao: Story = { name: "Default" };

export const ComentarioPR: Story = {
  name: "Pull request comment",
  render: () => {
    const [mentions, setMentions] = useState<MentionRef[]>([
      { id: "ana", label: "Ana Souza", trigger: "@", start: 0, end: 10 },
      { id: "bruno", label: "Bruno Lima", trigger: "@", start: 15, end: 26 },
    ]);
    return (
      <div style={{ display: "grid", gap: "var(--space-3)", maxWidth: 560 }}>
        <Mentions
          label="Review comment"
          options={people}
          rows={4}
          maxLength={500}
          hint="Mentioned people get a notification."
          defaultValue="@Ana Souza and @Bruno Lima, the empty state still shows the old copy. Can you take a look before we merge?"
          onChange={(_, refs) => setMentions(refs)}
        />
        <p style={{ margin: 0, color: "var(--ink-3)", fontSize: "var(--text-xs)" }}>
          Notified: {mentions.length ? mentions.map((m) => m.label).join(", ") : "nobody"}
        </p>
        <div>
          <Button size="sm">Post comment</Button>
        </div>
      </div>
    );
  },
};

export const DoisGatilhos: Story = {
  name: "People and channels",
  args: {
    label: "Message",
    trigger: ["@", "#"],
    options: undefined,
    placeholder: "Type @ for people or # for channels",
    hint: "@ mentions a person; # links a channel.",
    onSearch: (query: string, trigger: string) => {
      const list = trigger === "#" ? channels : people;
      const q = query.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
      return list.filter((item) => item.label.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().includes(q));
    },
  },
};

export const BuscaRemota: Story = {
  name: "Remote search",
  args: {
    label: "Assign to",
    options: undefined,
    rows: 2,
    placeholder: "Type @ and a name",
    onSearch: (query: string) =>
      new Promise<MentionOption[]>((resolve) => {
        const q = query.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
        setTimeout(() => resolve(people.filter((p) => p.label.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().includes(q))), 600);
      }),
  },
};

export const Estados: Story = {
  name: "States",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)", maxWidth: 560 }}>
      <Mentions label="Reply" options={people} defaultValue="Thanks @Clara Mendes" maxLength={30} />
      <Mentions label="Note" options={people} defaultValue="" error="Write a note before sending." />
      <Mentions label="Locked comment" options={people} defaultValue="Approved by @Pedro Alves" disabled />
    </div>
  ),
};
