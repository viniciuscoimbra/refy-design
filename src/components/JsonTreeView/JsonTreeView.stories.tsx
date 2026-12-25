import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { JsonTreeView, type JsonValue } from "./JsonTreeView";

const payload: JsonValue = {
  id: "evt_2041",
  type: "order.paid",
  createdAt: "2026-12-24T15:30:00-03:00",
  livemode: false,
  order: {
    number: 1187,
    total: 249.9,
    currency: "BRL",
    customer: { name: "Ana Souza", email: "ana@example.com", "tax-id": null },
    items: [
      { sku: "TS-001", name: "Organic cotton T-shirt", quantity: 2, price: 79.9 },
      { sku: "MG-014", name: "Ceramic mug", quantity: 1, price: 90.1 },
    ],
    tags: [],
    notes: "Leave the package with the doorman if nobody answers. The side gate is open from 8 am to 6 pm on weekdays.",
  },
  metadata: {},
};

const meta = {
  id: "components-organisms-jsontreeview",
  title: "Components/Organisms/JsonTreeView",
  component: JsonTreeView,
  tags: ["autodocs"],
  args: { label: "Webhook payload", data: payload, rootName: "event" },
  decorators: [(Story) => <div style={{ maxWidth: 440 }}><Story /></div>],
} satisfies Meta<typeof JsonTreeView>;
export default meta;
type Story = StoryObj<typeof JsonTreeView>;

export const Padrao: Story = { name: "Default" };

export const Pointer: Story = {
  name: "JSON Pointer",
  args: { pathFormat: "pointer", defaultExpandDepth: 2 },
};

export const Escolha: Story = {
  name: "Read the chosen value",
  render: (args) => {
    const [picked, setPicked] = useState<{ path: string; value: JsonValue } | null>(null);
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <JsonTreeView {...args} showPath={false} onSelect={(path, value) => setPicked({ path, value })} />
        <p style={{ margin: 0, fontSize: 13 }}>{picked ? `${picked.path} = ${JSON.stringify(picked.value)}` : "Nothing chosen yet."}</p>
      </div>
    );
  },
};

export const ValorSimples: Story = {
  name: "Single value",
  args: { label: "Response", data: "Accepted", rootName: "response" },
};
