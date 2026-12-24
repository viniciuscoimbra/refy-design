import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../Button";
import { LocaleProvider } from "../../lib/localeProvider";
import { SignaturePad, signatureToSvg } from "./SignaturePad";
import type { SignatureValue } from "./SignaturePad";

const meta = {
  id: "components-molecules-signaturepad",
  title: "Components/Molecules/SignaturePad",
  component: SignaturePad,
  tags: ["autodocs"],
} satisfies Meta<typeof SignaturePad>;
export default meta;
type Story = StoryObj<typeof SignaturePad>;

function ContractDemo() {
  const [value, setValue] = useState<SignatureValue | null>(null);
  const [done, setDone] = useState(false);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", maxWidth: 560 }}>
      <SignaturePad label="Signature" signer="Ana Souza" value={value} onChange={setValue} required />
      <Button variant="primary" disabled={!value} onClick={() => setDone(true)}>
        Sign lease
      </Button>
      <p role="status" data-testid="estado">
        {done ? "Lease signed" : ""}
      </p>
    </div>
  );
}

export const Padrao: Story = {
  name: "Default",
  render: () => <ContractDemo />,
};

const sample: SignatureValue = {
  kind: "drawn",
  strokes: [
    [[80, 140], [110, 90], [140, 135], [170, 80], [200, 130]],
    [[230, 120], [280, 100], [330, 125], [380, 95], [430, 120], [500, 110]],
  ],
};

export const Preenchida: Story = {
  name: "Signed",
  render: () => <SignaturePad label="Signature" signer="Ana Souza" defaultValue={sample} />,
};

export const Digitada: Story = {
  name: "Typed name",
  render: () => <SignaturePad label="Consent signature" defaultValue={{ kind: "typed", text: "Bruno Lima" }} />,
};

export const SemDigitar: Story = {
  name: "Drawing only",
  render: () => <SignaturePad label="Delivery receipt" signer="Customer" allowTyped={false} hint="Ask the customer to sign on the screen" />,
};

function ExportDemo() {
  const [value, setValue] = useState<SignatureValue | null>(sample);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", maxWidth: 560 }}>
      <SignaturePad label="Signature" value={value} onChange={setValue} />
      <pre style={{ whiteSpace: "pre-wrap", fontSize: "var(--text-2xs)", color: "var(--ink-3)" }}>{signatureToSvg(value).slice(0, 200)}…</pre>
    </div>
  );
}

export const Exportar: Story = {
  name: "Export as SVG",
  render: () => <ExportDemo />,
};

export const Desativada: Story = {
  name: "Disabled",
  render: () => <SignaturePad label="Signature" defaultValue={sample} disabled />,
};

export const Idiomas: Story = {
  name: "Languages",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      {["en", "pt-BR", "es"].map((locale) => (
        <LocaleProvider key={locale} locale={locale}>
          <SignaturePad label={locale === "en" ? "Signature" : locale === "es" ? "Firma" : "Assinatura"} signer="Ana Souza" />
        </LocaleProvider>
      ))}
    </div>
  ),
};
