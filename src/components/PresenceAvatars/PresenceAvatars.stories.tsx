import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../Button";
import { Card } from "../Card/Card";
import { SectionHeader } from "../SectionHeader/SectionHeader";
import { photos } from "../../blocks/photos";
import { PresenceAvatars } from "./PresenceAvatars";
import { PresenceCursors } from "./PresenceCursors";
import type { PresenceCursor, PresencePerson } from "./PresenceAvatars";

const team: PresencePerson[] = [
  { id: "ana", name: "Ana Souza", avatar: photos.personAna },
  { id: "bruno", name: "Bruno Lima", avatar: photos.personBruno },
  { id: "clara", name: "Clara Mendes", avatar: photos.personClara, status: "away" },
  { id: "diego", name: "Diego Alves" },
  { id: "elena", name: "Elena Rocha", status: "away" },
  { id: "felipe", name: "Felipe Costa" },
];

/** Cursor paths for the live example: each person walks between a few points of the page. */
const paths: Record<string, Array<[number, number]>> = {
  ana: [[0.18, 0.3], [0.42, 0.52], [0.3, 0.72]],
  bruno: [[0.7, 0.24], [0.58, 0.46], [0.78, 0.6]],
  diego: [[0.36, 0.84], [0.52, 0.7], [0.22, 0.58]],
};

function LiveDocument() {
  const [tick, setTick] = useState(0);
  const [clicks, setClicks] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), 1500);
    return () => window.clearInterval(timer);
  }, []);
  const cursors: PresenceCursor[] = Object.entries(paths).map(([id, points]) => {
    const [x, y] = points[tick % points.length];
    return { id, x, y };
  });
  const people = team.slice(0, 4);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "min(100%, 560px)" }}>
      <SectionHeader title="Launch plan" action={<PresenceAvatars people={people} max={3} />} />
      <PresenceCursors people={people} cursors={cursors}>
        <Card style={{ minHeight: 280, display: "grid", gap: "var(--space-3)", alignContent: "start" }}>
          <p style={{ margin: 0 }}>Goals for the first quarter and the owners of each step.</p>
          {["Research: Ana", "Design review: Bruno", "Pilot with two customers: Clara", "Launch notes: Diego"].map((line) => (
            <p key={line} style={{ margin: 0 }}>{line}</p>
          ))}
          <Button variant="secondary" size="sm" onClick={() => setClicks((value) => value + 1)} style={{ justifySelf: "start" }}>
            Add comment
          </Button>
          {clicks > 0 && <p style={{ margin: 0 }}>Comment added</p>}
        </Card>
      </PresenceCursors>
    </div>
  );
}

const meta = {
  id: "components-molecules-presenceavatars",
  title: "Components/Molecules/PresenceAvatars",
  component: PresenceAvatars,
  tags: ["autodocs"],
  args: { people: team, max: 4 },
} satisfies Meta<typeof PresenceAvatars>;
export default meta;
type Story = StoryObj<typeof PresenceAvatars>;

/** Six people on the page: four in the stack, "+2" opens the list with the others. */
export const Padrao: Story = { name: "Default" };

/** Live cursors over a document, with the stack in the header. The cursors never catch clicks. */
export const ComCursores: Story = { name: "With live cursors", render: () => <LiveDocument /> };

/** Everyone fits: no "+N" button. Away people have a dashed ring and a hollow dot. */
export const Todos: Story = { name: "Active and away", args: { people: team.slice(0, 4), max: 4 } };

/** A large meeting in a compact toolbar: small avatars and three before the "+N". */
export const Compacto: Story = {
  name: "Compact, many people",
  args: {
    size: "sm",
    max: 3,
    people: [
      ...team,
      { id: "gabriela", name: "Gabriela Nunes" },
      { id: "heitor", name: "Heitor Prado", status: "away" },
      { id: "iris", name: "Iris Moura" },
      { id: "joao", name: "João Pires" },
    ],
  },
};

/** Your own colors, for example to match the team color in your product. */
export const CoresProprias: Story = {
  name: "Custom colors",
  args: {
    max: 4,
    people: [
      { id: "ana", name: "Ana Souza", avatar: photos.personAna, color: "var(--primary)" },
      { id: "bruno", name: "Bruno Lima", avatar: photos.personBruno, color: "var(--critical)" },
      { id: "clara", name: "Clara Mendes", avatar: photos.personClara, color: "var(--good)" },
    ],
  },
};
