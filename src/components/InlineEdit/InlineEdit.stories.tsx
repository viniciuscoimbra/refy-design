import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { InlineEdit } from "./InlineEdit";

const meta = {
  id: "components-molecules-inlineedit",
  title: "Components/Molecules/InlineEdit",
  component: InlineEdit,
  tags: ["autodocs"],
  args: { label: "Title", defaultValue: "Launch plan for the spring release" },
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
} satisfies Meta<typeof InlineEdit>;
export default meta;
type Story = StoryObj<typeof InlineEdit>;

export const Padrao: Story = { name: "Default" };

export const Titulo: Story = { name: "Page title", args: { size: "lg", defaultValue: "Quarterly planning" } };

export const Descricao: Story = {
  name: "Description",
  args: {
    label: "Description",
    multiline: true,
    defaultValue: "Collect feedback from the beta group.\nShare the summary in the weekly review.",
  },
};

export const Vazio: Story = { name: "Empty", args: { label: "Due date note", defaultValue: "" } };

export const Validacao: Story = {
  name: "Validation",
  args: {
    label: "Title",
    maxLength: 60,
    validate: (value: string) => (value.trim() ? undefined : "The title cannot be empty."),
  },
};

// The app saves on the server: the Promise shows "Saving…" and a rejection keeps the field open.
function SavingDemo() {
  const [value, setValue] = useState("Weekly sync notes");
  const [fail, setFail] = useState(false);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <InlineEdit
        label="Title"
        value={value}
        onConfirm={(next) =>
          new Promise<void>((resolve, reject) => {
            setTimeout(() => {
              if (fail) reject("The server did not answer. Try again.");
              else {
                setValue(next);
                resolve();
              }
            }, 600);
          })
        }
      />
      <label style={{ display: "flex", gap: "var(--space-2)", alignItems: "center", fontSize: "var(--text-sm)", color: "var(--ink-2)" }}>
        <input type="checkbox" checked={fail} onChange={(event) => setFail(event.currentTarget.checked)} />
        Make the next save fail
      </label>
      <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-2)" }}>Saved value: {value}</p>
    </div>
  );
}
export const Salvando: Story = { name: "Saving", render: () => <SavingDemo /> };

export const Desligado: Story = { name: "Disabled", args: { disabled: true } };

export const DoisCliques: Story = { name: "Double click", args: { size: "sm", activateOn: "doubleClick", defaultValue: "Ana Souza" } };
/** The page title, editable in place and still an h1. */
export const TituloDaPagina: Story = { name: "Page title", args: { size: "lg", headingLevel: 1, defaultValue: "Onboarding procedure" } };
