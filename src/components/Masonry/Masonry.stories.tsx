import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { photos } from "../../blocks/photos";
import { Masonry } from "./Masonry";

interface Pin { id: string; src: string; title: string; ratio: string }
const base: Omit<Pin, "id">[] = [
  { src: photos.homeBalcony, title: "Balconies full of plants", ratio: "3 / 4" },
  { src: photos.shopMug, title: "White mug", ratio: "1 / 1" },
  { src: photos.coverNeon, title: "City at night", ratio: "2 / 3" },
  { src: photos.homeQuiet, title: "Living room facing the trees", ratio: "4 / 3" },
  { src: photos.shopLamp, title: "Desk lamp with a wooden base", ratio: "4 / 5" },
  { src: photos.coverCoast, title: "Dry field under a white sky", ratio: "3 / 4" },
  { src: photos.shopTeapot, title: "Cast iron teapot", ratio: "1 / 1" },
  { src: photos.homePenthouse, title: "Balcony over the sea", ratio: "3 / 2" },
  { src: photos.coverSunday, title: "Open window and plants", ratio: "2 / 3" },
  { src: photos.shopVase, title: "Clay vase", ratio: "4 / 5" },
  { src: photos.homeStudio, title: "Grey sofa and a large plant", ratio: "1 / 1" },
  { src: photos.coverPlateau, title: "Green field", ratio: "3 / 4" },
];
const page = (from: number, count: number): Pin[] =>
  Array.from({ length: count }, (_, i) => ({ ...base[(from + i) % base.length], id: `pin-${from + i}` }));

function PinCard({ pin }: { pin: Pin }) {
  return (
    <a href={`#${pin.id}`} style={{ display: "grid", gap: "var(--space-1)", color: "var(--ink-1)", textDecoration: "none" }}>
      <img src={pin.src} alt="" loading="lazy" style={{ width: "100%", aspectRatio: pin.ratio, objectFit: "cover", borderRadius: "var(--radius-lg, 12px)", display: "block" }} />
      <span style={{ fontSize: "var(--text-sm)", fontWeight: 500 }}>{pin.title}</span>
    </a>
  );
}

const meta = {
  id: "components-organisms-masonry",
  title: "Components/Organisms/Masonry",
  component: Masonry,
  tags: ["autodocs"],
  args: { label: "Inspiration", children: null },
} satisfies Meta<typeof Masonry>;
export default meta;
type Story = StoryObj<typeof Masonry>;

export const Padrao: Story = {
  name: "Default",
  render: (args) => (
    <Masonry {...args} label="Inspiration">
      {page(0, 12).map((pin) => <PinCard key={pin.id} pin={pin} />)}
    </Masonry>
  ),
};

export const CarregarMais: Story = {
  name: "Load more",
  render: () => {
    const [pins, setPins] = useState(page(0, 8));
    const [loading, setLoading] = useState(false);
    return (
      <Masonry
        label="Inspiration"
        minColumnWidth={180}
        hasMore={pins.length < 32}
        loading={loading}
        onLoadMore={() => {
          setLoading(true);
          setTimeout(() => {
            setPins((list) => [...list, ...page(list.length, 8)]);
            setLoading(false);
          }, 600);
        }}
      >
        {pins.map((pin) => <PinCard key={pin.id} pin={pin} />)}
      </Masonry>
    );
  },
};

export const Cartoes: Story = {
  name: "Text cards",
  render: () => (
    <Masonry label="Notes" minColumnWidth={200} maxColumns={4} gap="sm">
      {["Buy film for the trip", "Ideas for the kitchen: open shelves, warm light, a long table for friends on Sunday.", "Call Ana", "Books: The Overstory; Piranesi; A Psalm for the Wild-Built; Tomorrow, and Tomorrow, and Tomorrow.", "Fix the bike", "Plan for the garden in spring: tomatoes, basil, rosemary and a small lemon tree by the wall."].map((text, i) => (
        <div key={i} style={{ padding: "var(--space-3)", border: "1px solid var(--line)", borderRadius: "var(--radius-default)", background: "var(--surface)" }}>{text}</div>
      ))}
    </Masonry>
  ),
};
