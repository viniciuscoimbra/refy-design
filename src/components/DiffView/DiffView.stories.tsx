import type { Meta, StoryObj } from "@storybook/react";
import { DiffView } from "./DiffView";
import type { DiffHunk } from "./DiffView";

const before = `import { formatPrice } from "./money";

export function cartTotal(items) {
  let total = 0;
  for (const item of items) {
    total += item.price * item.qty;
  }
  return total;
}

export function cartCount(items) {
  return items.length;
}

export function isEmpty(items) {
  return items.length === 0;
}

export function firstItem(items) {
  return items[0];
}

export function lastItem(items) {
  return items[items.length - 1];
}

export function label(items) {
  return formatPrice(cartTotal(items));
}
`;

const after = `import { formatPrice } from "./money";
import { taxFor } from "./tax";

export function cartTotal(items, region) {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total + taxFor(total, region);
}

export function cartCount(items) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function isEmpty(items) {
  return items.length === 0;
}

export function firstItem(items) {
  return items[0];
}

export function lastItem(items) {
  return items.at(-1);
}

export function label(items, region) {
  return formatPrice(cartTotal(items, region));
}
`;

const meta = {
  id: "components-organisms-diffview",
  title: "Components/Organisms/DiffView",
  component: DiffView,
  tags: ["autodocs"],
  args: { oldText: before, newText: after, filename: "src/cart.ts" },
} satisfies Meta<typeof DiffView>;
export default meta;
type Story = StoryObj<typeof DiffView>;

export const Padrao: Story = { name: "Default" };

export const LadoALado: Story = { name: "Split", args: { mode: "split" } };

export const SemContexto: Story = { name: "No context", args: { context: 0 } };

export const SemPalavras: Story = { name: "Without word highlight", args: { wordDiff: false, lineNumbers: false } };

const hunks: DiffHunk[] = [
  {
    oldStart: 12,
    oldLines: 3,
    newStart: 12,
    newLines: 4,
    lines: [
      { type: "context", text: "## Install" },
      { type: "remove", text: "npm install refy" },
      { type: "add", text: "npm install @refy-design/web" },
      { type: "add", text: "npx -p @refy-design/web refy init" },
      { type: "context", text: "" },
    ],
  },
  {
    oldStart: 40,
    oldLines: 2,
    newStart: 41,
    newLines: 2,
    lines: [
      { type: "remove", text: "Licensed under MIT." },
      { type: "add", text: "Licensed under the MIT License." },
      { type: "context", text: "Made with care." },
    ],
  },
];
export const TrechosProntos: Story = { name: "Precomputed hunks", args: { hunks, filename: "README.md", oldText: undefined, newText: undefined } };

export const Celular: Story = {
  name: "Phone",
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <DiffView {...args} />
    </div>
  ),
};
