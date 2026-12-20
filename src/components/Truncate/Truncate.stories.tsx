import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Truncate } from "./Truncate";

const listing =
  "Bright two-bedroom apartment on a quiet street, five minutes from the metro. The living room opens to a balcony with afternoon sun, the kitchen was renovated last year and both bedrooms fit a double bed. The building has a doorman, a bike room and a small gym. Pets are welcome. Check-in is after 3 pm and check-out before 11 am; early arrival can be arranged when the calendar allows.";

const meta = {
  id: "components-atoms-truncate",
  title: "Components/Atoms/Truncate",
  component: Truncate,
  tags: ["autodocs"],
  args: { children: listing, lines: 3 },
  decorators: [(Story) => <div style={{ maxWidth: "48ch" }}><Story /></div>],
} satisfies Meta<typeof Truncate>;
export default meta;
type Story = StoryObj<typeof Truncate>;

export const Padrao: Story = { name: "Default" };
export const Esmaecido: Story = { name: "Fade", args: { fade: true, lines: 2 } };
export const Curto: Story = {
  name: "Short text",
  args: { children: "Two bedrooms, five minutes from the metro." },
};
export const Controlado: Story = {
  name: "Controlled",
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: "grid", gap: "var(--space-2)" }}>
        <Truncate lines={2} expanded={open} onExpandedChange={setOpen} moreLabel="Read the full review" lessLabel="Collapse review">
          The host answered within minutes and the place matched the photos. The bed was comfortable, the street stayed quiet at night and the bakery on the corner opens at seven. Only the shower took a while to warm up.
        </Truncate>
        <p style={{ margin: 0 }}>Open: {open ? "yes" : "no"}</p>
      </div>
    );
  },
};
export const ComLinks: Story = {
  name: "With links",
  args: {
    as: "div",
    lines: 2,
    children: (
      <>
        <strong>Release notes.</strong> The field now follows the locale, the list keeps focus while it loads and{" "}
        <a href="#changelog">the changelog</a> lists every change since the last version, including the fixes for screen readers and the new keyboard shortcuts in the table.
      </>
    ),
  },
};
