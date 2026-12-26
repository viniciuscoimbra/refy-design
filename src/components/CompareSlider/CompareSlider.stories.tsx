import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { photos } from "../../blocks/photos";
import { Button } from "../Button";
import { CompareSlider } from "./CompareSlider";

// One photo, two versions: the "before" layer is the same file without the color edit.
const raw = { filter: "grayscale(0.85) brightness(0.8) contrast(0.9)" };

const meta = {
  id: "components-molecules-compareslider",
  title: "Components/Molecules/CompareSlider",
  component: CompareSlider,
  tags: ["autodocs"],
  args: {
    before: <img loading="lazy" src={photos.homeBalcony} alt="Balcony, photo before the edit" style={raw} />,
    after: <img loading="lazy" src={photos.homeBalcony} alt="Balcony, photo after the edit" />,
    aspectRatio: 4 / 3,
  },
  decorators: [(Story) => <div style={{ maxWidth: 560 }}><Story /></div>],
} satisfies Meta<typeof CompareSlider>;
export default meta;
type Story = StoryObj<typeof CompareSlider>;

export const Padrao: Story = { name: "Default" };

export const Vertical: Story = {
  name: "Vertical",
  args: {
    orientation: "vertical",
    before: <img loading="lazy" src={photos.coverCoast} alt="Coast, photo before the edit" style={raw} />,
    after: <img loading="lazy" src={photos.coverCoast} alt="Coast, photo after the edit" />,
    aspectRatio: 1,
  },
};

function ControlledDemo() {
  const [position, setPosition] = useState(50);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <CompareSlider
        before={<img loading="lazy" src={photos.homeStudio} alt="Studio, photo before the edit" style={raw} />}
        after={<img loading="lazy" src={photos.homeStudio} alt="Studio, photo after the edit" />}
        aspectRatio={4 / 3}
        position={position}
        onPositionChange={setPosition}
      />
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
        <Button size="sm" variant="secondary" onClick={() => setPosition(0)}>Show after</Button>
        <Button size="sm" variant="secondary" onClick={() => setPosition(50)}>Reset</Button>
        <Button size="sm" variant="secondary" onClick={() => setPosition(100)}>Show before</Button>
        <output style={{ marginInlineStart: "auto", fontVariantNumeric: "tabular-nums" }}>{Math.round(position)}%</output>
      </div>
    </div>
  );
}
export const Controlado: Story = { name: "Controlled", render: () => <ControlledDemo /> };

export const RotulosProprios: Story = {
  name: "Custom labels",
  args: {
    beforeLabel: "Original",
    afterLabel: "Edited",
    defaultPosition: 30,
    aspectRatio: 16 / 9,
    before: <img loading="lazy" src={photos.homePenthouse} alt="Penthouse, original photo" style={raw} />,
    after: <img loading="lazy" src={photos.homePenthouse} alt="Penthouse, edited photo" />,
  },
};

export const SemRotulos: Story = {
  name: "Without labels",
  args: {
    showLabels: false,
    aspectRatio: 1,
    before: <img loading="lazy" src={photos.shopVase} alt="Vase, photo before the edit" style={raw} />,
    after: <img loading="lazy" src={photos.shopVase} alt="Vase, photo after the edit" />,
  },
};
