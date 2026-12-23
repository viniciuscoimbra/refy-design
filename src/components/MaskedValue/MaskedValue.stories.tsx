import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { LocaleProvider } from "../../lib/localeProvider";
import { MaskedValue, MaskedValueGroup } from "./MaskedValue";

const meta = {
  id: "components-molecules-maskedvalue",
  title: "Components/Molecules/MaskedValue",
  component: MaskedValue,
  tags: ["autodocs"],
  args: { value: 12480.5, currency: "USD", label: "balance" },
} satisfies Meta<typeof MaskedValue>;
export default meta;
type Story = StoryObj<typeof MaskedValue>;

const caption = { margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-2)" } as const;

export const Padrao: Story = { name: "Default" };

export const SaldoPrincipal: Story = {
  name: "Main balance",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-1)" }}>
      <p style={caption}>Available balance</p>
      <MaskedValue value={84213.07} currency="USD" label="balance" size="lg" defaultVisible />
    </div>
  ),
};

export const Cartao: Story = {
  name: "Card number",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-1)" }}>
      <p style={caption}>Corporate card</p>
      <MaskedValue value="4242 4242 4242 4242" mask="•••• 4242" label="card number" />
    </div>
  ),
};

function GroupDemo() {
  const rows = [
    { name: "Checking", value: 12480.5 },
    { name: "Savings", value: 40210 },
    { name: "Credit card bill", value: -1320.75 },
  ];
  return (
    <MaskedValueGroup label="balances">
      <dl style={{ display: "grid", gridTemplateColumns: "auto auto", gap: "var(--space-2) var(--space-6)", margin: 0 }}>
        {rows.map((row) => (
          <div key={row.name} style={{ display: "contents" }}>
            <dt style={{ color: "var(--ink-2)", fontSize: "var(--text-sm)" }}>{row.name}</dt>
            <dd style={{ margin: 0, textAlign: "end" }}>
              <MaskedValue value={row.value} currency="USD" label={row.name} />
            </dd>
          </div>
        ))}
      </dl>
    </MaskedValueGroup>
  );
}
export const Grupo: Story = { name: "Group", render: () => <GroupDemo /> };

function ControlledDemo() {
  const [visible, setVisible] = useState(false);
  return (
    <div style={{ display: "grid", gap: "var(--space-2)" }}>
      <MaskedValue value={2750} currency="USD" label="monthly income" visible={visible} onVisibleChange={setVisible} />
      <p style={caption}>{visible ? "The value is showing." : "The value is hidden."}</p>
    </div>
  );
}
export const Controlado: Story = { name: "Controlled", render: () => <ControlledDemo /> };

export const Idiomas: Story = {
  name: "Locales",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      {[
        { locale: "en-US", currency: "USD", label: "balance" },
        { locale: "pt-BR", currency: "BRL", label: "saldo" },
        { locale: "es-ES", currency: "EUR", label: "saldo" },
      ].map(({ locale, currency, label }) => (
        <div key={locale} lang={locale} style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <span style={{ ...caption, minWidth: 48 }}>{locale}</span>
          <LocaleProvider locale={locale}>
            <MaskedValue value={1234.56} currency={currency} label={label} />
          </LocaleProvider>
        </div>
      ))}
    </div>
  ),
};

/** `copyable` copies the real value even while hidden, as for an API key. */
export const Copiavel: Story = { name: "Copyable", args: { value: "sk_test_51H8xY2", label: "API key", mask: "sk_test_••••", copyable: true } };
