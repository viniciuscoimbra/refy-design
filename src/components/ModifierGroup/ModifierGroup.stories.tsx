import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../Button";
import { LocaleProvider } from "../../lib/localeProvider";
import type { ModifierValue } from "./ModifierGroup";
import { ModifierGroup } from "./ModifierGroup";
import { modifiersPrice, validateModifiers } from "./modifiers";

const meta = {
  id: "components-molecules-modifiergroup",
  title: "Components/Molecules/ModifierGroup",
  component: ModifierGroup,
  tags: ["autodocs"],
  args: {
    label: "Doneness",
    min: 1,
    max: 1,
    options: [
      { id: "rare", label: "Rare" },
      { id: "medium", label: "Medium" },
      { id: "well", label: "Well done" },
    ],
  },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
} satisfies Meta<typeof ModifierGroup>;
export default meta;
type Story = StoryObj<typeof ModifierGroup>;

/** Required, choose 1: a radio. The rule is written under the name. */
export const Padrao: Story = { name: "Required, choose 1" };

/** Optional, up to 2, with a price per option, one that comes checked and one sold out. */
export const AteDois: Story = {
  name: "Up to 2 extras",
  args: {
    label: "Extras",
    min: 0,
    max: 2,
    defaultValue: { cheese: 1 },
    options: [
      { id: "cheese", label: "Extra cheese", price: 3 },
      { id: "bacon", label: "Bacon", price: 4.5 },
      { id: "egg", label: "Fried egg", price: 2.5, soldOut: true },
      { id: "onion", label: "Caramelized onion", price: 3.5, description: "Slow cooked" },
    ],
  },
};

/** Quantity per option (up to 3 of each, 6 in all), and the 2 cheapest units are free. */
export const Quantidade: Story = {
  name: "Quantity, 2 free",
  args: {
    label: "Sauces",
    min: 0,
    max: 6,
    freeCount: 2,
    options: [
      { id: "ketchup", label: "Ketchup", price: 1, max: 3 },
      { id: "mustard", label: "Mustard", price: 1, max: 3 },
      { id: "garlic", label: "Garlic mayo", price: 2, max: 3 },
    ],
  },
};

const comboGroups = [
  {
    id: "side",
    label: "Side",
    min: 1,
    max: 1,
    options: [
      { id: "salad", label: "Salad", price: 0 },
      {
        id: "fries",
        label: "Fries",
        price: 0,
        groups: [{ id: "fries-sauce", label: "Sauce for the fries", min: 1, max: 1, options: [{ id: "fries-ketchup", label: "Ketchup" }, { id: "fries-mayo", label: "Mayo" }] }],
      },
    ],
  },
];

function NestedExample() {
  const [value, setValue] = useState<ModifierValue>({});
  const [tried, setTried] = useState(false);
  const issues = validateModifiers(comboGroups, value);
  const errors = tried ? Object.fromEntries(issues.map((i) => [i.groupId, `Choose an option in "${i.label}".`])) : {};
  const group = comboGroups[0];
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <ModifierGroup {...group} value={value} onChange={setValue} error={errors[group.id]} groupErrors={errors} />
      <Button onClick={() => setTried(true)} style={{ justifySelf: "start" }}>Add</Button>
      <p role="status" style={{ margin: 0 }}>
        {`Extras ${modifiersPrice(comboGroups, value).toFixed(2)} · ${issues.length ? "missing a choice" : "ready"}`}
      </p>
    </div>
  );
}

/** A group inside an option: choosing Fries opens "Sauce for the fries", required. */
export const Aninhado: Story = { name: "Nested group", render: () => <NestedExample /> };

/** With an error from the screen, after "Add" with the required group empty. */
export const ComErro: Story = { name: "Error", args: { error: 'Choose an option in "Doneness".' } };

/** Inside `LocaleProvider` with "pt-BR": rule, "sold out" and prices follow the page locale. */
export const Localizado: Story = {
  name: "Page locale (pt-BR)",
  args: { ...AteDois.args, label: "Adicionais" },
  decorators: [(Story) => <LocaleProvider locale="pt-BR"><Story /></LocaleProvider>],
};

/** Turned off, as while the store is closed. */
export const Desligado: Story = { name: "Disabled", args: { disabled: true, defaultValue: { medium: 1 } } };
