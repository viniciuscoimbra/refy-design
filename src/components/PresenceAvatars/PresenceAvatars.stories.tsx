import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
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
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)" }}>
        <h2 style={{ margin: 0, fontSize: "var(--text-md)", color: "var(--ink-1)" }}>Launch plan</h2>
        <PresenceAvatars people={people} max={3} />
      </div>
      <PresenceCursors people={people} cursors={cursors}>
        <div style={{ minHeight: 280, padding: "var(--space-5)", border: "1px solid var(--line)", borderRadius: "var(--radius-lg)", background: "var(--surface)", display: "grid", gap: "var(--space-3)", alignContent: "start", color: "var(--ink-2)" }}>
          <p style={{ margin: 0 }}>Goals for the first quarter and the owners of each step.</p>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} style={{ height: 18, width: `${90 - i * 12}%`, borderRadius: "var(--radius-sm)", background: "var(--surface-2)" }} />
          ))}
          <button type="button" onClick={() => setClicks((value) => value + 1)} style={{ justifySelf: "start", minHeight: 32, padding: "0 var(--space-3)", borderRadius: "var(--radius-md)", border: "1px solid var(--line)", background: "var(--surface-2)", color: "var(--ink-1)", font: "inherit" }}>
            Add comment
          </button>
          {clicks > 0 && <p style={{ margin: 0, color: "var(--ink-2)" }}>Comment added</p>}
        </div>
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
