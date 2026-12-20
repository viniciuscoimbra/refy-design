import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { photos } from "../../blocks/photos";
import { media } from "../../blocks/media";
import { StoryViewer } from "./StoryViewer";
import { StoryRing } from "./StoryRing";
import type { StoryUser } from "./StoryViewer";

const people: StoryUser[] = [
  {
    id: "ana",
    name: "Ana",
    avatar: photos.personAna,
    items: [
      { id: "ana-1", type: "image", src: photos.homeBalcony, alt: "Balcony full of plants in the morning light" },
      { id: "ana-2", type: "image", src: photos.coverSunday, alt: "Open window with plants on a Sunday" },
      { id: "ana-3", type: "image", src: photos.homeQuiet, alt: "Living room facing the trees" },
    ],
  },
  {
    id: "bruno",
    name: "Bruno",
    avatar: photos.personBruno,
    items: [
      { id: "bruno-1", type: "image", src: photos.coverNeon, alt: "City lights at night" },
      { id: "bruno-2", type: "video", src: media.gradient, alt: "Theme colors flowing into each other" },
    ],
  },
  {
    id: "clara",
    name: "Clara",
    avatar: photos.personClara,
    items: [
      { id: "clara-1", type: "image", src: photos.shopTeapot, alt: "Cast iron teapot on the counter", duration: 8 },
      { id: "clara-2", type: "image", src: photos.shopMug, alt: "White mug with fresh coffee" },
    ],
  },
  {
    id: "diego",
    name: "Diego Lima",
    seen: true,
    items: [{ id: "diego-1", type: "image", src: photos.coverCoast, alt: "Dry field under a white sky" }],
  },
];

/** Ring row and viewer wired together, with "seen" kept in state like a real feed. */
function Feed({ users: initial = people, size, startOpen }: { users?: StoryUser[]; size?: "sm" | "md" | "lg"; startOpen?: string }) {
  const [users, setUsers] = useState(initial);
  const [current, setCurrent] = useState<string | undefined>(startOpen);
  const markSeen = (userId: string, itemId: string) =>
    setUsers((list) =>
      list.map((u) => {
        if (u.id !== userId) return u;
        const items = u.items.map((item) => (item.id === itemId ? { ...item, seen: true } : item));
        return { ...u, items, seen: items.every((item) => item.seen) };
      }),
    );
  return (
    <div style={{ maxWidth: 480 }}>
      <StoryRing users={users} size={size} onSelect={setCurrent} />
      <StoryViewer users={users} open={current != null} startUserId={current} onOpenChange={(open) => !open && setCurrent(undefined)} onSeen={markSeen} />
    </div>
  );
}

const meta = {
  id: "components-organisms-storyviewer",
  title: "Components/Organisms/StoryViewer",
  component: StoryViewer,
  tags: ["autodocs"],
  args: { users: people, open: false },
  render: () => <Feed />,
} satisfies Meta<typeof StoryViewer>;
export default meta;
type Story = StoryObj<typeof StoryViewer>;

export const Padrao: Story = { name: "Default" };

export const Aberto: Story = { name: "Open", render: () => <Feed startOpen="ana" /> };

export const SoAneis: Story = {
  name: "Ring row",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)", maxWidth: 360 }}>
      <StoryRing users={people} size="sm" label="Friends" />
      <StoryRing users={people} size="lg" label="Close friends" />
    </div>
  ),
};

export const ComVideo: Story = { name: "With video", render: () => <Feed startOpen="bruno" /> };

export const SemFoto: Story = {
  name: "Without photos",
  render: () => (
    <Feed
      users={[
        { id: "eva", name: "Eva Souza", items: [{ id: "eva-1", type: "image", src: photos.shopLamp, alt: "Desk lamp with a wooden base" }] },
        { id: "fabio", name: "Fábio", items: [{ id: "fabio-1", type: "image", src: photos.shopVase, alt: "Clay vase" }] },
      ]}
    />
  ),
};
