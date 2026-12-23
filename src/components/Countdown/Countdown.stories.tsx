import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { LocaleProvider } from "../../lib/localeProvider";
import { Countdown } from "./Countdown";

const HOUR = 3600 * 1000;
const inFromNow = (ms: number) => new Date(Date.now() + ms);

const meta = {
  id: "components-molecules-countdown",
  title: "Components/Molecules/Countdown",
  component: Countdown,
  tags: ["autodocs"],
} satisfies Meta<typeof Countdown>;
export default meta;
type Story = StoryObj<typeof Countdown>;

export const Padrao: Story = {
  name: "Default",
  render: () => <Countdown to={inFromNow(2 * HOUR + 5 * 60 * 1000 + 9000)} label="Offer ends in" />,
};

export const Caixas: Story = {
  name: "Boxes",
  render: () => <Countdown to={inFromNow(3 * 24 * HOUR + 4 * HOUR + 12 * 60 * 1000)} variant="boxes" format="dhms" label="Launch in" />,
};

export const OfertaRelampago: Story = {
  name: "Flash deal",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-2)", maxWidth: 360 }}>
      <strong>Wireless headphones · 40% off</strong>
      <Countdown to={inFromNow(45 * 60 * 1000 + 30 * 1000)} format="hms" variant="boxes" tone="danger" size="sm" label="Deal ends in" />
    </div>
  ),
};

function EndingDemo() {
  const [to] = useState(() => inFromNow(8000));
  const [open, setOpen] = useState(true);
  return (
    <div style={{ display: "grid", gap: "var(--space-2)" }}>
      <Countdown to={to} format="ms" tone="warn" label="Reserved for" completedLabel="Reservation expired" onComplete={() => setOpen(false)} />
      <span>{open ? "Your seats are held until the timer ends." : "The seats went back on sale."}</span>
    </div>
  );
}
export const AoTerminar: Story = { name: "When it ends", render: () => <EndingDemo /> };

export const Tamanhos: Story = {
  name: "Sizes",
  render: () => {
    const to = inFromNow(26 * HOUR);
    return (
      <div style={{ display: "grid", gap: "var(--space-3)" }}>
        <Countdown to={to} size="sm" />
        <Countdown to={to} />
        <Countdown to={to} size="lg" tone="success" />
      </div>
    );
  },
};

export const Idiomas: Story = {
  name: "Languages",
  render: () => {
    const to = inFromNow(25 * HOUR + 61 * 1000);
    return (
      <div style={{ display: "grid", gap: "var(--space-4)" }}>
        {["en", "pt-BR", "es"].map((locale) => (
          <LocaleProvider key={locale} locale={locale}>
            <Countdown to={to} variant="boxes" data-locale={locale} />
          </LocaleProvider>
        ))}
      </div>
    );
  },
};

export const SemSegundos: Story = {
  name: "Without seconds",
  render: () => <Countdown to={inFromNow(6 * 24 * HOUR + 3 * HOUR + 20 * 60 * 1000)} variant="boxes" format="dhm" label="Free trial ends in" />,
};
