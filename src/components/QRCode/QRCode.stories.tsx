import type { Meta, StoryObj } from "@storybook/react";
import { QRCode } from "./QRCode";

// Fictitious Pix BR Code (EMV): key pix@example.com, R$ 10.00, CRC16 valid. Not a real account.
const PIX = "00020126370014br.gov.bcb.pix0115pix@example.com520400005303986540510.005802BR5912Loja Exemplo6009Sao Paulo62130509PEDIDO12363047004";

const ticketIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" />
    <path d="M9 6v12" strokeDasharray="2 2" />
  </svg>
);

const meta = {
  id: "components-atoms-qrcode",
  title: "Components/Atoms/QRCode",
  component: QRCode,
  tags: ["autodocs"],
  args: { value: "https://refy.design", label: "QR code that opens refy.design" },
} satisfies Meta<typeof QRCode>;
export default meta;
type Story = StoryObj<typeof QRCode>;

export const Padrao: Story = { name: "Default" };

export const Pix: Story = {
  name: "Pix payment",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-3)", justifyItems: "center", maxWidth: 320 }}>
      <QRCode value={PIX} label="Pix QR code to pay R$ 10.00 to Loja Exemplo" size={224} caption="Open your bank app, choose Pix and scan the code" />
      <code style={{ fontSize: "var(--text-xs)", wordBreak: "break-all", color: "var(--ink-2)" }}>{PIX}</code>
    </div>
  ),
};

export const Ingresso: Story = {
  name: "Ticket with icon",
  args: { value: "TICKET · Seat A14 · São Paulo · 2026-12-20 · 7F3K9Q", label: "Ticket QR code for seat A14", icon: ticketIcon, caption: "Seat A14 · Gate 3", size: 200 },
};

export const Login: Story = {
  name: "Sign in on phone",
  args: { value: "https://refy.design/login?code=K7P2-Q9XM", label: "QR code to sign in on your phone", size: 160, caption: "Scan with your phone camera to sign in" },
};

export const Niveis: Story = {
  name: "Error correction levels",
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)", alignItems: "start" }}>
      {(["L", "M", "Q", "H"] as const).map((level) => (
        <QRCode key={level} value="https://refy.design/docs/components/qrcode" label={`QR code at level ${level}`} level={level} size={140} caption={`Level ${level}`} />
      ))}
    </div>
  ),
};
