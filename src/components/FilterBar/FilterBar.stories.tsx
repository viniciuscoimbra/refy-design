import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "../Checkbox";
import { Range } from "../Range";
import { Segmented } from "../Segmented";
import { FilterBar } from "./FilterBar";
import type { FilterBarItem } from "./FilterBar";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const basic: FilterBarItem[] = [
  { id: "free-cancel", label: "Free cancellation", active: true },
  { id: "price", label: "Price", value: "up to $500", content: <p style={{ margin: 0 }}>Price range goes here.</p> },
  { id: "instant", label: "Instant book" },
  { id: "wifi", label: "Wi-Fi", icon: icon("M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0M12 20h.01") },
  { id: "pool", label: "Pool" },
  { id: "pets", label: "Pets allowed" },
  { id: "parking", label: "Free parking" },
  { id: "kitchen", label: "Kitchen" },
];

const meta = {
  id: "components-organisms-filterbar",
  title: "Components/Organisms/FilterBar",
  component: FilterBar,
  tags: ["autodocs"],
  args: {
    label: "Filter stays",
    filters: basic,
    onToggle: () => {},
    onClear: () => {},
    moreFilters: <p style={{ margin: 0 }}>All filters go here.</p>,
    resultCount: 128,
  },
} satisfies Meta<typeof FilterBar>;
export default meta;
type Story = StoryObj<typeof FilterBar>;

export const Padrao: Story = { name: "Default" };

const money = (n: number) => `$${n}`;

function StaysDemo() {
  const [toggles, setToggles] = useState<string[]>(["free-cancel"]);
  const [price, setPrice] = useState<[number, number]>([0, 1000]);
  const [type, setType] = useState("any");
  const [amenities, setAmenities] = useState<string[]>([]);
  const priced = price[0] > 0 || price[1] < 1000;
  const typeLabels: Record<string, string> = { any: "Any type", room: "Room", home: "Entire home" };
  const toggle = (id: string) => setToggles((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const amenity = (id: string) => setAmenities((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const clear = () => {
    setToggles([]);
    setPrice([0, 1000]);
    setType("any");
    setAmenities([]);
  };
  const active = toggles.length + (priced ? 1 : 0) + (type !== "any" ? 1 : 0) + amenities.length;
  const results = Math.max(0, 312 - active * 41);
  const typeControl = (
    <Segmented
      label="Type of place"
      value={type}
      onChange={setType}
      options={[{ value: "any", label: "Any type" }, { value: "room", label: "Room" }, { value: "home", label: "Entire home" }]}
    />
  );
  const filters: FilterBarItem[] = [
    { id: "free-cancel", label: "Free cancellation", active: toggles.includes("free-cancel") },
    {
      id: "price",
      label: "Price",
      value: priced ? (price[0] > 0 ? `${money(price[0])}–${money(price[1])}` : `up to ${money(price[1])}`) : undefined,
      content: (
        <div style={{ width: 260 }}>
          <Range label="Price per night" min={0} max={1000} step={10} value={price} onChange={setPrice} formatValue={money} showValue />
        </div>
      ),
    },
    { id: "type", label: "Type of place", value: type !== "any" ? typeLabels[type] : undefined, content: typeControl },
    { id: "instant", label: "Instant book", active: toggles.includes("instant") },
    { id: "superhost", label: "Superhost", active: toggles.includes("superhost") },
    { id: "pets", label: "Pets allowed", active: toggles.includes("pets") },
    { id: "parking", label: "Free parking", active: toggles.includes("parking") },
  ];
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <FilterBar
        label="Filter stays"
        filters={filters}
        onToggle={toggle}
        activeCount={active}
        resultCount={results}
        onClear={clear}
        onApply={() => {}}
        moreFilters={
          <div style={{ display: "grid", gap: "var(--space-5)" }}>
            <section style={{ display: "grid", gap: "var(--space-3)" }}>
              <h3 style={{ margin: 0, fontSize: "var(--text-md)" }}>Price per night</h3>
              <Range label="Price per night" min={0} max={1000} step={10} value={price} onChange={setPrice} formatValue={money} showValue />
            </section>
            <section style={{ display: "grid", gap: "var(--space-3)" }}>
              <h3 style={{ margin: 0, fontSize: "var(--text-md)" }}>Type of place</h3>
              {typeControl}
            </section>
            <section style={{ display: "grid", gap: "var(--space-2)" }}>
              <h3 style={{ margin: 0, fontSize: "var(--text-md)" }}>Amenities</h3>
              {["Wi-Fi", "Kitchen", "Washer", "Air conditioning", "Pool"].map((name) => (
                <Checkbox key={name} label={name} checked={amenities.includes(name)} onChange={() => amenity(name)} />
              ))}
            </section>
          </div>
        }
      />
      <p style={{ margin: 0, color: "var(--ink-2)", fontSize: "var(--text-sm)" }} aria-live="polite">{`${results} stays`}</p>
    </div>
  );
}

export const Estadias: Story = { name: "Stays", render: () => <StaysDemo /> };

export const Celular: Story = {
  name: "Phone",
  render: () => <StaysDemo />,
  parameters: { viewport: { defaultViewport: "mobile1" } },
  decorators: [(Story) => <div style={{ maxWidth: 375 }}><Story /></div>],
};

export const SoPilulas: Story = {
  name: "Pills only",
  args: {
    label: "Filter products",
    moreFilters: undefined,
    resultCount: undefined,
    filters: [
      { id: "prime", label: "Free delivery", active: true },
      { id: "rating", label: "4 stars & up" },
      { id: "new", label: "New" },
      { id: "deal", label: "Today's deals" },
    ],
  },
};

export const Fixa: Story = {
  name: "Sticky",
  args: { sticky: true },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div style={{ height: 320, overflow: "auto" }}>
        <Story />
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i} style={{ margin: "var(--space-3) var(--space-4)" }}>{`Result ${i + 1}`}</p>
        ))}
      </div>
    ),
  ],
};
