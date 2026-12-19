import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { NumberInput } from "./NumberInput";

const meta = {
  id: "components-atoms-numberinput",
  title: "Components/Atoms/NumberInput",
  component: NumberInput,
  tags: ["autodocs"],
  args: { label: "Quantity", defaultValue: 1, min: 1, max: 10 },
} satisfies Meta<typeof NumberInput>;
export default meta;
type Story = StoryObj<typeof NumberInput>;

export const Padrao: Story = { name: "Default" };
export const Controlado: Story = {
  name: "Controlled",
  render: () => {
    const [value, setValue] = useState<number | null>(2);
    return (
      <div style={{ display: "grid", gap: "var(--space-2)", justifyItems: "start" }}>
        <NumberInput label="Guests" value={value} onChange={setValue} min={1} max={8} hint="Up to 8 guests" />
        <p>Value: {value ?? "empty"}</p>
      </div>
    );
  },
};
export const Formato: Story = {
  name: "Locale format",
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)", alignItems: "start" }}>
      <NumberInput label="Price" defaultValue={59.9} step={0.5} min={0} formatOptions={{ style: "currency", currency: "BRL" }} />
      <NumberInput label="Weight (kg)" defaultValue={1.5} step={0.1} min={0} max={30} formatOptions={{ maximumFractionDigits: 1 }} />
      <NumberInput label="Discount" defaultValue={0.15} step={0.05} min={0} max={1} formatOptions={{ style: "percent" }} />
    </div>
  ),
};
export const Carrinho: Story = {
  name: "Cart line",
  args: { label: "Quantity of Ceramic mug", hideLabel: true, size: "sm", defaultValue: 2, min: 1, max: 20 },
};
export const Estados: Story = {
  name: "States",
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)", alignItems: "start" }}>
      <NumberInput label="Seats" defaultValue={12} min={1} max={10} error="Only 10 seats left" />
      <NumberInput label="Locked" defaultValue={3} disabled />
      <NumberInput label="Read only" defaultValue={4} readOnly />
    </div>
  ),
};
