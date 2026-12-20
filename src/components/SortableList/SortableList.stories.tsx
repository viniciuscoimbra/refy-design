import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { SortableList } from "./SortableList";
import type { SortableItem } from "./SortableList";

const tasks: SortableItem[] = [
  { id: "brief", label: "Write the brief" },
  { id: "research", label: "Interview five users" },
  { id: "sketch", label: "Sketch the first screens" },
  { id: "review", label: "Review with the team" },
  { id: "prototype", label: "Build the prototype" },
  { id: "test", label: "Run the usability test" },
  { id: "report", label: "Share the findings" },
  { id: "plan", label: "Plan the next sprint" },
];

const meta = {
  id: "components-molecules-sortablelist",
  title: "Components/Molecules/SortableList",
  component: SortableList,
  tags: ["autodocs"],
  args: { label: "Tasks", items: tasks },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
} satisfies Meta<typeof SortableList>;
export default meta;
type Story = StoryObj<typeof SortableList>;

export const Padrao: Story = { name: "Default" };

const tracks: SortableItem[] = [
  { id: "t1", label: "Morning light", description: "Field Notes · 3:42" },
  { id: "t2", label: "Slow river", description: "Open Air · 4:15" },
  { id: "t3", label: "City at night", description: "Field Notes · 2:58" },
  { id: "t4", label: "Long way home", description: "Quiet Rooms · 5:01" },
  { id: "t5", label: "Paper boats", description: "Open Air · 3:20" },
];
// The app keeps the order: it saves `items` from `onReorder` and shows what moved.
function PlaylistDemo() {
  const [items, setItems] = useState(tracks);
  const [last, setLast] = useState("Drag a song by its handle, or use the keyboard.");
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <SortableList
        label="Playlist"
        items={items}
        onReorder={(next, move) => {
          setItems(next);
          setLast(`Moved from ${move.from + 1} to ${move.to + 1}.`);
        }}
      />
      <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-2)" }}>{last}</p>
    </div>
  );
}
export const Playlist: Story = { name: "Playlist", render: () => <PlaylistDemo /> };

export const ItensFixos: Story = {
  name: "Pinned items",
  args: {
    label: "Navigation menu",
    items: [
      { id: "home", label: "Home", description: "Always first", disabled: true },
      { id: "projects", label: "Projects" },
      { id: "calendar", label: "Calendar" },
      { id: "reports", label: "Reports" },
      { id: "settings", label: "Settings" },
    ],
  },
};

export const Horizontal: Story = {
  name: "Horizontal",
  args: {
    label: "Columns",
    orientation: "horizontal",
    items: [
      { id: "todo", label: "To do" },
      { id: "doing", label: "In progress" },
      { id: "review", label: "In review" },
      { id: "done", label: "Done" },
    ],
  },
  decorators: [(Story) => <div style={{ overflowX: "auto", maxWidth: 640 }}><Story /></div>],
};

const backlog: SortableItem[] = Array.from({ length: 24 }, (_, index) => ({ id: `item-${index + 1}`, label: `Backlog item ${index + 1}` }));
export const ListaLonga: Story = {
  name: "Long list",
  args: { label: "Backlog", items: backlog },
  decorators: [(Story) => <div style={{ maxHeight: 320, overflowY: "auto", padding: "var(--space-1)" }}><Story /></div>],
};

export const Desligado: Story = { name: "Disabled", args: { disabled: true } };
