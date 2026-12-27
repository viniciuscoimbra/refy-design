import type { Meta, StoryObj } from "@storybook/react";
import { Money } from "./Money";
import { LocaleProvider } from "../../lib/localeProvider";

const meta = {
  id: "components-atoms-money",
  title: "Components/Atoms/Money",
  component: Money,
  tags: ["autodocs"],
  argTypes: {
    value: { control: { type: "number", step: 0.01 } },
    currency: { control: "text" },
    locale: { control: "text" },
    signed: { control: "boolean" },
  },
} satisfies Meta<typeof Money>;
export default meta;
type Story = StoryObj<typeof Money>;

// Sem currency, a moeda sai do idioma da página.
export const Padrao: Story = { name: "Default", args: { value: 412.8 } };

/** The same amount in three languages: each one with its own currency, order and separators. */
export const TresIdiomas: Story = {
  name: "Three languages",
  render: () => (
    <div style={{ display: "grid", gap: 8 }}>
      {(["en-US", "pt-BR", "es-ES"] as const).map((locale) => (
        <LocaleProvider key={locale} locale={locale}>
          <Money value={12480.5} />
        </LocaleProvider>
      ))}
    </div>
  ),
};

/** Credits and debits in a statement: `signed` writes the plus sign before positive amounts. */
export const ComSinal: Story = {
  name: "Signed",
  render: () => (
    <div style={{ display: "grid", gap: 8, justifyItems: "end", width: 160 }}>
      <Money value={1250} signed />
      <Money value={-89.9} signed />
      <Money value={-1432.15} signed />
    </div>
  ),
};
