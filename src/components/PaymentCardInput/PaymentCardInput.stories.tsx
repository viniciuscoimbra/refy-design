import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { PaymentCardInput } from "./PaymentCardInput";
import type { PaymentCardValue } from "./PaymentCardInput";

// Only public test numbers: 4242 4242 4242 4242 (Visa), 5555 5555 5555 4444 (Mastercard), 3782 822463 10005 (Amex).
const meta = {
  id: "components-molecules-paymentcardinput",
  title: "Components/Molecules/PaymentCardInput",
  component: PaymentCardInput,
  tags: ["autodocs"],
  args: { hint: "Test card: 4242 4242 4242 4242, any future date, any 3 digits." },
} satisfies Meta<typeof PaymentCardInput>;
export default meta;
type Story = StoryObj<typeof PaymentCardInput>;

export const Padrao: Story = { name: "Default" };

export const Checkout: Story = {
  name: "Checkout with name",
  render: () => {
    const [card, setCard] = useState<PaymentCardValue | null>(null);
    return (
      <div style={{ display: "grid", gap: "var(--space-3)", maxWidth: 640 }}>
        <PaymentCardInput showName label="Pay by card" onChange={setCard} />
        <p>Brand: {card?.brand ?? "unknown"} · Complete: {card?.complete ? "yes" : "no"}</p>
      </div>
    );
  },
};

export const Estreito: Story = {
  name: "Narrow container",
  render: () => (
    <div style={{ width: 320 }}>
      <PaymentCardInput showName hint="Fields stack when the container is narrow." />
    </div>
  ),
};

export const Recusado: Story = {
  name: "Declined",
  args: { error: "Card declined. Try another card.", hint: undefined },
};

export const Desligado: Story = {
  name: "Disabled",
  args: { disabled: true, hint: undefined },
};
