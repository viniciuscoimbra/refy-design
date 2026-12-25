import type { Meta, StoryObj } from "@storybook/react";
import { Prose } from "../Prose";
import { Table } from "../Table";
import { Figure } from "./Figure";

const meta = {
  id: "components-molecules-figure",
  title: "Components/Molecules/Figure",
  component: Figure,
  tags: ["autodocs"],
} satisfies Meta<typeof Figure>;
export default meta;
type Story = StoryObj<typeof Figure>;

// Dois gráficos de barras lado a lado (2,45 por 1), desenhados em SVG para a história não depender
// de arquivo nem de rede. Com 182% da coluna, cada um ocupa quase a tela do celular.
function chartsImage() {
  const panels = ["North", "South"].map((region, panel) => {
    const x = 20 + panel * 480;
    const bars = [62, 80, 48, 92, 70, 85, 58].map((value, day) =>
      `<rect x="${x + 40 + day * 58}" y="${300 - value * 2.4}" width="40" height="${value * 2.4}" rx="4" fill="#4f6bed"/>`,
    ).join("");
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, index) =>
      `<text x="${x + 60 + index * 58}" y="330" font-size="18" text-anchor="middle" fill="#3b3f4a">${day}</text>`,
    ).join("");
    return `<rect x="${x}" y="10" width="460" height="380" rx="16" fill="#f4f5f8"/><text x="${x + 24}" y="48" font-size="24" font-weight="700" fill="#1d2027">${region}</text>${bars}${days}`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 980 400" font-family="system-ui, sans-serif">${panels}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
const CHARTS = chartsImage();
const ALT = "Bar charts of sales per weekday in the North and South regions. Thursday is the best day in both.";

export const Padrao: Story = {
  name: "Default",
  args: {
    src: CHARTS,
    alt: ALT,
    width: 980,
    height: 400,
    caption: "Weekly sales by region.",
  },
};

const paragraph = "Sales grew in every region this quarter. The charts below compare the days of the week side by side, so the labels stay readable instead of shrinking with the text column.";

/** Inside Prose: `wide` takes the whole column and the text stays on the measure. On a phone, `narrow="scroll"` keeps the charts readable and scrolls them sideways. */
export const NoArtigo: Story = {
  name: "In an article",
  render: () => (
    <div data-refy-prose-column="">
      <Prose>
        <h2>Quarterly sales</h2>
        <p>{paragraph}</p>
        <Figure src={CHARTS} alt={ALT} width={980} height={400} span="text" caption="On the text measure, the labels shrink with the column." />
        <p>{paragraph}</p>
        <Figure src={CHARTS} alt={ALT} width={980} height={400} span="wide" narrow="scroll" caption="Weekly sales by region, on the whole column." />
        <p>{paragraph}</p>
        <section>
          <h2>Regional notes</h2>
          <p>{paragraph}</p>
        </section>
        <section>
          <p>{paragraph}</p>
          <ul>
            <li>North grew 12% on Thursdays.</li>
            <li>South grew 8% on Thursdays.</li>
          </ul>
        </section>
        <p>{paragraph}</p>
      </Prose>
    </div>
  ),
};

/** `span="bleed"` goes to the edges of the screen, for a centered column. */
export const DeBordaABorda: Story = {
  name: "Edge to edge",
  parameters: { layout: "fullscreen" },
  render: () => (
    <div style={{ containerType: "inline-size" }}>
      <Prose>
        <p>{paragraph}</p>
        <Figure src={CHARTS} alt={ALT} width={980} height={400} span="bleed" caption="The same charts from edge to edge." />
        <p>{paragraph}</p>
      </Prose>
    </div>
  ),
};

/** In a narrow column on a wide screen, `narrow="scroll"` scrolls inside the column and does not leave it. */
export const ColunaEstreita: Story = {
  name: "In a narrow column",
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-6)" }}>
      <Figure src={CHARTS} alt={ALT} width={980} height={400} narrow="scroll" caption="Weekly sales by region, in the side column." style={{ flex: "0 1 20rem" }} />
      <p style={{ flex: "1 1 16rem", margin: 0 }}>{paragraph}</p>
    </div>
  ),
};

/** `children` in place of the image: here a table, which keeps the same caption and width. */
export const ComConteudo: Story = {
  name: "With HTML content",
  render: () => (
    <Figure caption="Sales per region, in thousands.">
      <Table
        columns={[
          { key: "region", header: "Region", cell: (row) => row.region },
          { key: "sales", header: "Sales", align: "num", cell: (row) => row.sales },
        ]}
        rowKey={(row) => row.region}
        rows={[
          { region: "North", sales: 495 },
          { region: "Center", sales: 612 },
          { region: "South", sales: 431 },
        ]}
      />
    </Figure>
  ),
};

/** Without a caption, `scrollLabel` names the scroll area. */
export const SemLegenda: Story = {
  name: "Without a caption",
  args: {
    src: CHARTS,
    alt: ALT,
    width: 980,
    height: 400,
    narrow: "scroll",
    scrollLabel: "Sales by region, two charts",
  },
};
