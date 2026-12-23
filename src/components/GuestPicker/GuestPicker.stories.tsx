import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { LocaleProvider } from "../../lib/localeProvider";
import type { GuestCounts } from "./GuestPicker";
import { GuestPicker } from "./GuestPicker";

const meta = {
  id: "components-molecules-guestpicker",
  title: "Components/Molecules/GuestPicker",
  component: GuestPicker,
  tags: ["autodocs"],
  args: { label: "Guests", defaultValue: { adults: 2, children: 1, pets: 1 } },
  decorators: [(Story) => <div style={{ maxWidth: 360, minHeight: 420 }}><Story /></div>],
} satisfies Meta<typeof GuestPicker>;
export default meta;
type Story = StoryObj<typeof GuestPicker>;

/** Adults, children, infants and pets, starting at 2 adults, 1 child and 1 pet. */
export const Padrao: Story = { name: "Default" };

/** A cabin for up to 6 guests: adults and children count, infants and pets do not. */
export const MaximoTotal: Story = {
  name: "Up to 6 guests",
  args: { label: "Who's staying", maxTotal: 6, defaultValue: { adults: 4, children: 1 } },
};

/** Only adults and children, with a custom description and no pets. */
export const SoAdultosECriancas: Story = {
  name: "Adults and children only",
  args: {
    label: "Travelers",
    defaultValue: undefined,
    categories: [
      { id: "adults", min: 1, max: 9 },
      { id: "children", description: "Ages 2 to 11", max: 8 },
    ],
  },
};

function ControlledExample() {
  const [guests, setGuests] = useState<GuestCounts>({ adults: 0, children: 0, infants: 0, pets: 0 });
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <GuestPicker label="Guests" categories={[{ id: "adults", min: 0 }, "children", "infants", "pets"]} value={guests} onChange={setGuests} />
      <p role="status" style={{ margin: 0, color: "var(--ink-2)", fontSize: "var(--text-sm)" }}>
        {`Adults ${guests.adults ?? 0} · children ${guests.children ?? 0} · infants ${guests.infants ?? 0} · pets ${guests.pets ?? 0}`}
      </p>
    </div>
  );
}

/** Controlled from zero: adding a child, an infant or a pet adds an adult too. */
export const Controlado: Story = { name: "Controlled", render: () => <ControlledExample /> };

/** Inside `LocaleProvider` with "pt-BR": names, descriptions and plurals follow the page locale. */
export const Localizado: Story = {
  name: "Page locale (pt-BR)",
  args: { label: undefined, defaultValue: { adults: 1, children: 2, infants: 1 } },
  decorators: [(Story) => <LocaleProvider locale="pt-BR"><Story /></LocaleProvider>],
};

/** Turned off, as while the dates are not chosen yet. */
export const Desligado: Story = { name: "Disabled", args: { disabled: true } };

/** A row of the app: any other `id`, with `label` and `unit`. It does not count as a guest nor need an adult. */
export const ComQuartos: Story = {
  name: "With rooms",
  args: { categories: ["adults", "children", { id: "rooms", label: "Rooms", description: "Up to 4 per booking", unit: { one: "room", other: "rooms" }, min: 1, max: 4 }] },
};
