import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { LocaleProvider as PortugueseProvider } from "../../locales/pt";
import { LocaleProvider as SpanishProvider } from "../../locales/es";
import { Timer } from "./Timer";

const meta = {
  id: "components-molecules-timer",
  title: "Components/Molecules/Timer",
  component: Timer,
  tags: ["autodocs"],
} satisfies Meta<typeof Timer>;
export default meta;
type Story = StoryObj<typeof Timer>;

export const Padrao: Story = {
  name: "Default",
  render: () => <Timer label="Focus" mode="countdown" duration={25 * 60 * 1000} />,
};

export const Cronometro: Story = {
  name: "Stopwatch with laps",
  render: () => <Timer label="Workout" laps />,
};

function OrderDemo() {
  const [since] = useState(() => Date.now() - (6 * 60 + 40) * 1000);
  return (
    <div style={{ display: "grid", gap: "var(--space-2)", maxWidth: 320 }}>
      <strong>Order 42 · 2 burgers, 1 fries</strong>
      <Timer label="Order 42" startedAt={since} controls={false} size="sm" />
    </div>
  );
}

export const DesdeOPedido: Story = {
  name: "Since the order came in",
  render: () => <OrderDemo />,
};

export const AoTerminar: Story = {
  name: "When it finishes",
  render: () => <Timer label="Tea" mode="countdown" duration={5000} defaultRunning />,
};

export const Tamanhos: Story = {
  name: "Sizes",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <Timer label="Small" size="sm" mode="countdown" duration={5 * 60 * 1000} />
      <Timer label="Medium" mode="countdown" duration={5 * 60 * 1000} />
      <Timer label="Large" size="lg" mode="countdown" duration={5 * 60 * 1000} />
    </div>
  ),
};

export const Idiomas: Story = {
  name: "Languages",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <Timer label="Focus" mode="countdown" duration={25 * 60 * 1000} />
      <PortugueseProvider>
        <Timer label="Foco" mode="countdown" duration={25 * 60 * 1000} />
      </PortugueseProvider>
      <SpanishProvider>
        <Timer label="Enfoque" mode="countdown" duration={25 * 60 * 1000} />
      </SpanishProvider>
    </div>
  ),
};
