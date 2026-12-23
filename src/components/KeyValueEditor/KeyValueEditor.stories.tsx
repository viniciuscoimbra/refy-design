import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { KeyValueEditor } from "./KeyValueEditor";
import type { KeyValuePair } from "./KeyValueEditor";

const variables: KeyValuePair[] = [
  { key: "DATABASE_URL", value: "postgres://app:example@db.internal:5432/app" },
  { key: "API_BASE_URL", value: "https://api.example.com", secret: false },
  { key: "SESSION_SECRET", value: "change-me-in-production" },
];

const meta = {
  id: "components-molecules-keyvalueeditor",
  title: "Components/Molecules/KeyValueEditor",
  component: KeyValueEditor,
  tags: ["autodocs"],
  args: { label: "Environment variables", defaultValue: variables, allowExport: true },
} satisfies Meta<typeof KeyValueEditor>;
export default meta;
type Story = StoryObj<typeof KeyValueEditor>;

export const Padrao: Story = { name: "Default" };

export const Vazio: Story = {
  name: "Empty, paste a .env",
  args: { label: "Environment variables", defaultValue: [], allowExport: false },
};

export const ComErros: Story = {
  name: "Key errors",
  args: {
    label: "Environment variables",
    defaultValue: [
      { key: "PORT", value: "8080", secret: false },
      { key: "2FA_ISSUER", value: "Example" },
      { key: "PORT", value: "3000", secret: false },
      { key: "", value: "orphan value", secret: false },
    ],
  },
};

function ControlledDemo() {
  const [pairs, setPairs] = useState<KeyValuePair[]>([
    { key: "NODE_ENV", value: "production" },
    { key: "LOG_LEVEL", value: "info" },
  ]);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <KeyValueEditor label="Build variables" value={pairs} onChange={setPairs} maskValues={false} allowExport />
      <pre style={{ margin: 0, padding: "var(--space-3)", background: "var(--surface-2)", borderRadius: "var(--radius-default)", fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: "var(--ink-1)" }}>
        {pairs.map((p) => `${p.key}=${p.value}`).join("\n")}
      </pre>
    </div>
  );
}
export const Controlado: Story = { name: "Controlled, values shown", render: () => <ControlledDemo /> };

export const SomenteLeitura: Story = {
  name: "Read only",
  args: { label: "Inherited from the team", defaultValue: variables, readOnly: true, allowExport: true },
};

export const Metadados: Story = {
  name: "File metadata",
  args: { label: "Metadata", keyLabel: "Field", valueLabel: "Content", addLabel: "Add field", keyPlaceholder: "field", valuePlaceholder: "content", maskValues: false, allowPaste: false, keyPattern: /^[a-z][a-z0-9-]*$/, defaultValue: [{ key: "content-type", value: "image/png" }, { key: "cache-control", value: "max-age=3600" }] },
};
