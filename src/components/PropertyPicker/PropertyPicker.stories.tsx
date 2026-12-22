import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { PropertyPicker } from "./PropertyPicker";
import type { PropertyPickerProperty, PropertyPickerValue } from "./PropertyPicker";

const meta = {
  id: "components-molecules-propertypicker",
  title: "Components/Molecules/PropertyPicker",
  component: PropertyPicker,
  tags: ["autodocs"],
  decorators: [(Story) => <div style={{ maxWidth: 640, minHeight: 420 }}><Story /></div>],
} satisfies Meta<typeof PropertyPicker>;
export default meta;
type Story = StoryObj<typeof PropertyPicker>;

const properties: PropertyPickerProperty[] = [
  {
    id: "status",
    type: "status",
    label: "Status",
    shortcut: "s",
    options: [
      { value: "backlog", label: "Backlog", tone: "neutral", shortcut: "1" },
      { value: "todo", label: "Todo", tone: "info", shortcut: "2" },
      { value: "progress", label: "In progress", tone: "warn", shortcut: "3" },
      { value: "review", label: "In review", tone: "ok", shortcut: "4" },
      { value: "done", label: "Done", tone: "good", shortcut: "5" },
      { value: "canceled", label: "Canceled", tone: "critical", shortcut: "6" },
    ],
  },
  { id: "priority", type: "priority", label: "Priority", shortcut: "p" },
  {
    id: "assignee",
    type: "assignee",
    label: "Assignee",
    shortcut: "a",
    options: [
      { value: "ada", label: "Ada Moreno", keywords: "ada@example.com" },
      { value: "sam", label: "Sam Okafor", keywords: "sam@example.com" },
      { value: "lee", label: "Lee Tanaka", keywords: "lee@example.com" },
      { value: "rui", label: "Rui Costa", keywords: "rui@example.com" },
    ],
  },
  { id: "due", type: "date", label: "Due date", shortcut: "d" },
  {
    id: "labels",
    type: "label",
    label: "Labels",
    shortcut: "l",
    options: [
      { value: "bug", label: "Bug", tone: "critical" },
      { value: "feature", label: "Feature", tone: "info" },
      { value: "design", label: "Design", tone: "ok" },
      { value: "docs", label: "Docs", tone: "neutral" },
    ],
  },
];

/** The value lives in the screen state; each change says which property moved. */
function Issue({ layout, initial }: { layout?: "horizontal" | "vertical"; initial?: Record<string, PropertyPickerValue> }) {
  const [value, setValue] = useState<Record<string, PropertyPickerValue>>(
    initial ?? { status: "progress", priority: "high", assignee: "ada", due: null, labels: ["bug"] },
  );
  const [changed, setChanged] = useState("");
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <PropertyPicker
        label="Issue properties"
        properties={properties}
        value={value}
        layout={layout}
        onChange={(next, id) => {
          setValue(next);
          setChanged(id);
        }}
      />
      <p style={{ margin: 0, color: "var(--ink-3)", fontSize: "var(--text-xs)" }}>{changed ? `Last change: ${changed}` : "Press S, P, A, D or L with focus on a property"}</p>
    </div>
  );
}

/** A row of compact buttons. Each opens a menu with search; S, P, A, D and L open them from the keyboard. */
export const Padrao: Story = {
  name: "Default",
  render: () => <Issue />,
};

/** `layout="vertical"` lists each property name beside its button, as in the side panel of an issue. */
export const Vertical: Story = {
  name: "Vertical",
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Issue layout="vertical" />
    </div>
  ),
};

/** Every property empty: each button shows its placeholder, such as "No priority" and "Unassigned". */
export const Vazio: Story = {
  name: "Empty",
  render: () => <Issue initial={{}} />,
};

/** Only the properties a screen needs, uncontrolled with `defaultValue`. */
export const Poucas: Story = {
  name: "Status and priority",
  args: {
    label: "Task properties",
    properties: properties.slice(0, 2),
    defaultValue: { status: "todo", priority: "medium" },
  },
};

/** `disabled` turns off the whole row; a property can also be turned off alone. */
export const Desativado: Story = {
  name: "Disabled",
  args: {
    label: "Locked issue",
    properties: properties.slice(0, 3),
    defaultValue: { status: "done", priority: "low", assignee: "sam" },
    disabled: true,
  },
};
