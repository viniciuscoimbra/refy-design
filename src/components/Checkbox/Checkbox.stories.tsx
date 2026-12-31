import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "./Checkbox";
import { Badge } from "../Badge";
import { Button } from "../Button";
import { PageHeader } from "../PageHeader";
import { Stack } from "../Stack";

const meta = {
  id: "components-atoms-checkbox",
  title: "Components/Atoms/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: [
          "Checkbox with a custom check over a native input. Also covers the \"checkbox field\" pattern: `description` (supporting text), `tag` (inline label, e.g. a \"destructive\" `Badge` on a dangerous permission), `meta` (mono on the right) and `boxed` (selectable bordered row: available items, choices in a modal).",
          "",
          "**Where to use:** multiple choice in forms, permission lists, selecting properties/items in modals (`boxed`).",
          "",
          "**Where NOT to use:** single choice (use `RadioGroup` or `ChoiceCard`); an immediate on/off preference (use `Switch`); a rich option with preview/price (use `ChoiceCard`).",
        ].join("\n"),
      },
    },
  },
  args: { label: "Auto top-up", defaultChecked: true },
  argTypes: {
    label: { control: "text" },
    description: { control: "text" },
    tag: { control: false, description: "Inline label after the label text (slot, e.g. Badge)." },
    meta: { control: "text", description: "Mono meta on the right of the row."},
    boxed: { control: "boolean", description: "Selectable bordered row."},
    checked: { control: false },
    defaultChecked: { control: "boolean" },
    disabled: { control: "boolean" },
    onChange: { control: false },
  },
} satisfies Meta<typeof Checkbox>;
export default meta;

type Story = StoryObj<typeof Checkbox>;

export const CheckboxPadrao: Story = { name: "Default checkbox",};
export const CheckboxComDescricao: Story = { name: "Checkbox with description",
  args: {
    label: "analyses:create",
    description: "Runs new analyses (uses workspace credits).",
  },
};
export const CheckboxDesabilitado: Story = { name: "Disabled checkbox",
  args: { label: "billing", description: "Views and changes the plan.", disabled: true, defaultChecked: false },
};
export const CheckboxComTagDestrutiva: Story = {
  name: "With destructive tag",
  args: {
    label: "analyses:delete",
    description: "Deletes analyses permanently.",
    tag: <Badge tone="danger">destructive</Badge>,
    defaultChecked: false,
  },
};
export const CheckboxBoxed: Story = {
  name: "Boxed (selectable row)",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 440 }}>
      <Checkbox boxed label="sc-domain:example.com" meta="42 mil cliques / 28d" defaultChecked />
      <Checkbox boxed label="sc-domain:design.example.com" meta="8 mil cliques / 28d" defaultChecked />
      <Checkbox boxed label="sc-domain:colecao.example.com" meta="3 mil cliques / 28d" />
    </div>
  ),
};
export const CheckboxGrupo: Story = { name: "Checkbox group",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 380 }}>
      <Checkbox label="analyses:read" description="Reads workspace analyses." defaultChecked />
      <Checkbox label="analyses:create" description="Runs new analyses." defaultChecked />
      <Checkbox label="analyses:publish" description="Publishes to Viewers." />
      <Checkbox
        label="analyses:delete"
        description="Deletes analyses permanently."
        tag={<Badge tone="danger">destructive</Badge>}
      />
    </div>
  ),
};

const permissions = ["Read", "Create", "Publish"];

export const CheckboxSelecionarTodos: Story = {
  name: "Select all",
  render: function SelectAll() {
    const [chosen, setChosen] = useState<string[]>(["Read"]);
    const all = chosen.length === permissions.length;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 380 }}>
        <Checkbox
          label="Select all"
          checked={all}
          indeterminate={chosen.length > 0 && !all}
          onValueChange={(on) => setChosen(on ? permissions : [])}
        />
        {permissions.map((item) => (
          <Checkbox
            key={item}
            label={item}
            checked={chosen.includes(item)}
            onValueChange={(on) => setChosen((list) => (on ? [...list, item] : list.filter((x) => x !== item)))}
          />
        ))}
      </div>
    );
  },
};

export const CheckboxComErro: Story = {
  name: "Checkbox with error",
  args: { label: "I accept the terms of use", defaultChecked: false, required: true, error: "Accept the terms to continue." },
};

/** Checkbox on a whole screen: the title comes from `PageHeader`, never from a loose `h1` or styled text. On the real page the wrapper is a `Stack` with `as="main"`; inside the docs it is a section, so the page keeps one `main`. */
export const CheckboxNaTela: Story = {
  name: "Checkbox on a whole screen",
  render: () => {
    const topics = ["New messages", "Weekly summary", "Price changes"];
    const [chosen, setChosen] = useState<string[]>(["New messages"]);
    return (
      <Stack as="section" gap="md">
        <PageHeader title="Notifications" lead="Choose what we send to your email." />
        <Stack gap="sm">
          {topics.map((topic) => (
            <Checkbox
              key={topic}
              label={topic}
              checked={chosen.includes(topic)}
              onValueChange={(on) => setChosen((list) => (on ? [...list, topic] : list.filter((x) => x !== topic)))}
            />
          ))}
        </Stack>
        <Stack direction="horizontal">
          <Button>Save</Button>
        </Stack>
      </Stack>
    );
  },
};
