import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { LocaleProvider as PortugueseProvider } from "../../locales/pt";
import { LocaleProvider as SpanishProvider } from "../../locales/es";
import { DateInput } from "./DateInput";

const meta = {
  id: "components-atoms-dateinput",
  title: "Components/Atoms/DateInput",
  component: DateInput,
  tags: ["autodocs"],
} satisfies Meta<typeof DateInput>;
export default meta;
type Story = StoryObj<typeof DateInput>;

/** Último dia em que quem nasceu completa 18 anos hoje, em AAAA-MM-DD local. */
function eighteenYearsAgo() {
  const today = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${today.getFullYear() - 18}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
}

function BirthDemo() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: "var(--space-2)" }}>
      <DateInput label="Date of birth" value={value} onChange={setValue} max={eighteenYearsAgo()} min="1900-01-01" required hint="You must be 18 or older" />
      <output data-testid="valor">{value ?? "—"}</output>
    </div>
  );
}

export const Padrao: Story = {
  name: "Default",
  render: () => <BirthDemo />,
};

function DocumentDemo() {
  const [issued, setIssued] = useState<string | null>("2021-03-15");
  const [expires, setExpires] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <DateInput label="Issue date" value={issued} onChange={setIssued} max={new Date().toISOString().slice(0, 10)} />
      <DateInput label="Expiry date" value={expires} onChange={setExpires} min={issued ?? undefined} hint="After the issue date" />
    </div>
  );
}

export const Documento: Story = {
  name: "Document dates",
  render: () => <DocumentDemo />,
};

export const Estados: Story = {
  name: "States",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <DateInput label="Filled" defaultValue="1990-07-04" />
      <DateInput label="With an app error" defaultValue="2030-01-01" error="This card has expired" />
      <DateInput label="Disabled" defaultValue="1990-07-04" disabled />
    </div>
  ),
};

export const Idiomas: Story = {
  name: "Languages",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <DateInput label="Date of birth" defaultValue="1990-07-04" />
      <PortugueseProvider>
        <DateInput label="Data de nascimento" defaultValue="1990-07-04" />
      </PortugueseProvider>
      <SpanishProvider>
        <DateInput label="Fecha de nacimiento" defaultValue="1990-07-04" />
      </SpanishProvider>
    </div>
  ),
};
