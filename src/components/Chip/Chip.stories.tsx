import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Chip, ChipGroup } from "./Chip";
import { ThemeProvider } from "../../lib/ThemeProvider";
import { Card, CardHeader } from "../Card/Card";
import { SectionHeader } from "../SectionHeader/SectionHeader";

function ChipShowcase({ theme }: { theme?: "light" | "dark" }) {
  const [severities, setSeverities] = useState(["critical"]);
  const [period, setPeriod] = useState("7");
  const [active, setActive] = useState([
    "Severity: critical",
    "Priority: high",
    "Language: pt-BR",
  ]);
  const severity = [
    { id: "critical", label: "Critical", count: 8, tone: "critical" as const },
    { id: "warning", label: "Medium", count: 14, tone: "warning" as const },
    { id: "success", label: "Resolved", count: 23, tone: "success" as const },
    { id: "info", label: "In progress", count: 5, tone: "info" as const },
  ];

  return (
    <section style={{ display: "grid", gap: "var(--space-4)", padding: "var(--space-6)" }}>
      <SectionHeader
        title={`Selection and states${theme ? ` · ${theme}` : ""}`}
        sub="Multiple selection, period and active filters."
      />
      <Card>
        <ChipGroup
          label="Filter · severity"
          mode="multiple"
          value={severities}
          onChange={(next) => setSeverities(next as string[])}
        >
          {severity.map((item) => (
            <Chip key={item.id} value={item.id} tone={item.tone} count={item.count} showCheck>
              {item.label}
            </Chip>
          ))}
        </ChipGroup>
      </Card>
      <Card>
        <ChipGroup
          label="Period · single selection"
          mode="single"
          value={period}
          onChange={(next) => setPeriod(next as string)}
        >
          {[
            ["7", "7 days"],
            ["30", "30 days"],
            ["90", "90 days"],
            ["all", "All"],
          ].map(([id, label]) => (
            <Chip key={id} value={id} showCheck>
              {label}
            </Chip>
          ))}
        </ChipGroup>
      </Card>
      <Card>
        <CardHeader title="Filter · active + removable" size="sm" />
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px var(--space-2)" }}>
          {active.map((label) => (
            <Chip
              key={label}
              selected
              removable
              onRemove={() => setActive((items) => items.filter((item) => item !== label))}
            >
              {label}
            </Chip>
          ))}
        </div>
      </Card>
    </section>
  );
}

const meta = {
  id: "components-atoms-chip",
  title: "Components/Atoms/Chip",
  component: Chip,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    variant: { control: "inline-radio", options: ["filter", "selection"] },
    selected: { control: "boolean" },
    removable: { control: "boolean" },
    count: { control: "number" },
    tone: {
      control: "inline-radio",
      options: ["neutral", "critical", "warning", "success", "info"],
    },
    selectionMode: { control: "inline-radio", options: ["toggle", "radio"] },
    showCheck: { control: "boolean" },
    children: { control: "text" },
    onRemove: { control: false },
  },
} satisfies Meta<typeof Chip>;
export default meta;

type Story = StoryObj<typeof Chip>;

export const Semanticos: Story = {
  name: "Interactive semantic filters",
  render: () => <ChipShowcase />,
};

export const FiltrosDeSeveridade: Story = { name: "Severity filters",
  render: () => {
    const [sel, setSel] = useState("critical");
    const filters = [
      { id: "all", label: "All", count: 87 },
      { id: "critical", label: "Critical", count: 12 },
      { id: "medium", label: "Medium", count: 34 },
      { id: "resolved", label: "Resolved", count: 41 },
    ];
    return (
      <div style={{ display: "flex", gap: "14px 8px", flexWrap: "wrap" }}>
        {filters.map((f) => (
          <Chip
            key={f.id}
            selected={sel === f.id}
            count={f.count}
            onClick={() => setSel(f.id)}
          >
            {f.label}
          </Chip>
        ))}
      </div>
    );
  },
};

export const Removivel: Story = { name: "Removable",
  parameters: {
    docs: {
      description: {
        story:
          "The selection variant is the atom used by Multiselect, including the +N counter. Remove a selection or reveal the rest through the counter.",
      },
    },
  },
  render: () => {
    const [items, setItems] = useState(["Document", "Design", "Image"]);
    const [expanded, setExpanded] = useState(false);
    const visible = expanded ? items : items.slice(0, 1);
    return (
      <div style={{ display: "flex", gap: "14px 8px", flexWrap: "wrap" }}>
        {visible.map((label) => (
          <Chip
            key={label}
            variant="selection"
            removable
            aria-label={`Remove ${label}`}
            onRemove={() =>
              setItems((current) => current.filter((item) => item !== label))
            }
          >
            {label}
          </Chip>
        ))}
        {items.length > visible.length && (
          <Chip
            variant="selection"
            aria-pressed={undefined}
            aria-label="Show other selections"
            onClick={() => setExpanded(true)}
          >
            +{items.length - visible.length}
          </Chip>
        )}
        {items.length === 0 && (
          <Chip
            onClick={() => {
              setItems(["Document", "Design", "Image"]);
              setExpanded(false);
            }}
          >
            Restart
          </Chip>
        )}
      </div>
    );
  },
};

export const VariacoesDoHandoff: Story = {
  name: "Variations · toggle, radio and removable",
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
      }}
    >
      <ThemeProvider mode="light" isolate>
        <ChipShowcase theme="light" />
      </ThemeProvider>
      <ThemeProvider mode="dark" isolate>
        <ChipShowcase theme="dark" />
      </ThemeProvider>
    </div>
  ),
  parameters: { layout: "fullscreen" },
};

/** The disabled selection keeps its value and accepts no interaction. */
export const Desabilitado: Story = { name: "Disabled",
  render: () => (
    <div style={{ display: "flex", gap: 12 }}>
      <Chip disabled>Filter unavailable</Chip>
      <Chip disabled selected>
        Selected filter
      </Chip>
    </div>
  ),
};

const roomOptions = [
  { value: "any", label: "Any" },
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+", disabled: true },
  { value: "4", label: "4+" },
];

function RoomsFilter() {
  const [rooms, setRooms] = useState("any");
  const chosen = roomOptions.find((option) => option.value === rooms);
  return (
    <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
      <ChipGroup
        label="Bedrooms"
        mode="single"
        value={rooms}
        onChange={(next) => setRooms(next as string)}
      >
        {roomOptions.map((option) => (
          <Chip key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </Chip>
        ))}
      </ChipGroup>
      <span style={{ color: "var(--ink-3)" }}>Selection: {chosen?.label}</span>
    </div>
  );
}

/**
 * One option in a row: the group is one Tab stop, arrow keys move focus and selection together,
 * Home and End jump to the ends and a disabled chip is skipped.
 */
export const GrupoSelecaoUnica: Story = {
  name: "Group · single selection",
  render: () => <RoomsFilter />,
};

const amenityOptions = [
  { value: "balcony", label: "Balcony", count: 42 },
  { value: "pool", label: "Pool", count: 18 },
  { value: "garage", label: "Garage", count: 65 },
  { value: "pets", label: "Pets allowed", count: 31 },
];

function AmenitiesFilter() {
  const [amenities, setAmenities] = useState<string[]>(["pool"]);
  const chosen = amenityOptions.filter((option) => amenities.includes(option.value)).map((option) => option.label);
  return (
    <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
      <ChipGroup
        label="Amenities"
        mode="multiple"
        value={amenities}
        onChange={(next) => setAmenities(next as string[])}
      >
        {amenityOptions.map((option) => (
          <Chip key={option.value} value={option.value} count={option.count}>
            {option.label}
          </Chip>
        ))}
      </ChipGroup>
      <span style={{ color: "var(--ink-3)" }}>
        Selection: {chosen.join(", ") || "None"}
      </span>
    </div>
  );
}

/** Independent options: Tab visits each chip and Space or Enter turns it on or off. */
export const GrupoSelecaoMultipla: Story = {
  name: "Group · multiple selection",
  render: () => <AmenitiesFilter />,
};

/** One line that scrolls sideways, for filters or categories on the same page: the row keeps room for the touch area and the focus ring. */
export const GrupoRolagem: Story = {
  name: "Group · scrolling row",
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <ChipGroup label="Category" hideLabel mode="single" defaultValue="all" scroll>
        {["All", "Houses", "Apartments", "Land", "Commercial", "Rural", "Rentals"].map((label) => (
          <Chip key={label} value={label === "All" ? "all" : label.toLowerCase()}>
            {label}
          </Chip>
        ))}
      </ChipGroup>
    </div>
  ),
};

/** A long group label wraps above the chips, with the same style as a field label. */
export const GrupoRotuloLongo: Story = {
  name: "Group · long label",
  render: () => (
    <div style={{ maxWidth: 280 }}>
      <ChipGroup
        label="Minimum number of parking spaces included in the price"
        mode="single"
        defaultValue="0"
      >
        <Chip value="0">Any</Chip>
        <Chip value="1">1+</Chip>
        <Chip value="2">2+</Chip>
      </ChipGroup>
    </div>
  ),
};

/** Padding, gap and icon size come from `--chip-padding-inline`, `--chip-gap` and `--chip-icon-size`. */
export const Medidas: Story = { name: "Measures",
  render: () => (
    <ThemeProvider theme={{ name: "Chip measures", tokens: { "--chip-padding-inline": "16px", "--chip-gap": "8px", "--chip-icon-size": "16px" } }}>
      <div style={{ display: "flex", gap: "var(--space-2)" }} data-testid="chip-measures">
        <Chip leadingIcon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 9.5 12 3l9 6.5V21H3z" /></svg>}>Houses</Chip>
        <Chip leadingIcon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 9.5 12 3l9 6.5V21H3z" /></svg>} selected>Apartments</Chip>
      </div>
    </ThemeProvider>
  ),
};
