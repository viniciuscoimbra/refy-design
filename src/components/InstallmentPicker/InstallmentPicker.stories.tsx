import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { LocaleProvider } from "../../lib/localeProvider";
import { InstallmentPicker } from "./InstallmentPicker";

const meta = {
  id: "components-molecules-installmentpicker",
  title: "Components/Molecules/InstallmentPicker",
  component: InstallmentPicker,
  tags: ["autodocs"],
  args: { label: "Pay in installments", amount: 499, monthlyRate: 0.0199, interestFreeUpTo: 6, maxInstallments: 12, defaultValue: 1 },
  decorators: [(Story) => <div style={{ maxWidth: 440 }}><Story /></div>],
} satisfies Meta<typeof InstallmentPicker>;
export default meta;
type Story = StoryObj<typeof InstallmentPicker>;

/** R$ 499,00: interest-free up to 6, then 1.99% a month up to 12. */
export const Padrao: Story = { name: "Default" };

/** Ready options from the payment provider, in US dollars. */
export const OpcoesProntas: Story = {
  name: "Ready options",
  args: {
    label: "Monthly payments",
    currency: "USD",
    amount: undefined,
    defaultValue: 3,
    options: [
      { count: 1, amount: 1200 },
      { count: 3, amount: 400 },
      { count: 6, amount: 200 },
      { count: 12, amount: 108.5, total: 1302, rate: 0.0149 },
      { count: 24, amount: 58.2, total: 1396.8, rate: 0.0149, disabled: true },
    ],
  },
};

/** Minimum installment of R$ 50: options below it are left out. */
export const ParcelaMinima: Story = {
  name: "Minimum installment",
  args: { amount: 240, interestFreeUpTo: 10, maxInstallments: 10, minInstallmentAmount: 50, defaultValue: null },
};

/** Compact select for a checkout summary or a narrow column. */
export const Compacto: Story = {
  name: "Compact",
  args: { variant: "compact", defaultValue: 6 },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
};

function ControlledExample() {
  const [count, setCount] = useState<number | null>(10);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <InstallmentPicker label="Installments" amount={1899.9} monthlyRate={0.0249} interestFreeUpTo={10} value={count} onChange={setCount} />
      <p role="status" style={{ margin: 0, color: "var(--ink-2)", fontSize: "var(--text-sm)" }}>
        {count ? `Chosen: ${count} installments` : "Nothing chosen"}
      </p>
    </div>
  );
}

/** Controlled with `value` and `onChange`. */
export const Controlado: Story = { name: "Controlled", render: () => <ControlledExample /> };

/** Inside `LocaleProvider` with "pt-BR": texts and amounts follow the page locale. */
export const Localizado: Story = {
  name: "Page locale (pt-BR)",
  args: { label: undefined },
  decorators: [(Story) => <LocaleProvider locale="pt-BR"><Story /></LocaleProvider>],
};
