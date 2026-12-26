import type { Meta, StoryObj } from "@storybook/react";
import { Card } from "../Card";
import { SectionHeader } from "../SectionHeader/SectionHeader";
import { Section } from "./Section";

/** `Section` — bloco de página com texto e prova; `reverse` alterna o lado. */
const meta = {
  id: "components-organisms-section",
  title: "Components/Organisms/Section",
  component: Section,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: [
          "`split` puts text and proof side by side; `reverse` puts the proof first on wide screens (zigzag) and the text comes first again on the phone. `stacked` puts the text on top. `columns` spreads the children over the theme grid (`--section-columns`) and in the theme order (`--section-order-1..4`). `width` sets the page width from the theme: `content` for text, `wide` for grids, `full` edge to edge; with it, no page needs its own max-width.",
          "",
          "**Where to use:** sections of a landing or documentation page. **Where NOT to use:** a grid of application cards with data (use the application layout grid).",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    layout: { control: "inline-radio", options: ["split", "stacked", "columns"] },
    reverse: { control: "boolean" },
    wide: { control: "boolean" },
    width: { control: "inline-radio", options: ["auto", "content", "wide", "full"] },
    aside: { control: false },
  },
} satisfies Meta<typeof Section>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    layout: "split",
    reverse: false,
    children: <SectionHeader title="Build new components from the ones that exist." sub="Combine atoms into a new molecule." />,
    aside: <Card>Proof</Card>,
  },
};
export const Invertida: Story = { name: "Inverted", args: { ...Playground.args, reverse: true } };
export const Colunas: Story = { name: "Columns",
  args: { layout: "columns", children: [<Card key="a">First</Card>, <Card key="b">Second</Card>, <Card key="c">Third</Card>] },
};
export const Larguras: Story = { name: "Widths",
  parameters: { layout: "fullscreen" },
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-6)", paddingBlock: "var(--space-6)" }}>
      <Section layout="stacked" width="content"><Card>content: text, forms and the header line up here</Card></Section>
      <Section layout="columns" width="wide"><Card>wide</Card><Card>for grids</Card><Card>and galleries</Card></Section>
      <Section layout="stacked" width="full"><Card>full: edge to edge</Card></Section>
    </div>
  ),
};
