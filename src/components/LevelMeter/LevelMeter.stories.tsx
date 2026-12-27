import type { Meta, StoryObj } from "@storybook/react";
import { LevelMeter } from "./LevelMeter";

const meta = {
  id: "components-atoms-levelmeter",
  title: "Components/Atoms/LevelMeter",
  component: LevelMeter,
  tags: ["autodocs"],
  argTypes: {
    value: { control: { type: "number", min: 0, max: 3, step: 1 } },
    showLabels: { control: "boolean" },
  },
  decorators: [(Story) => <div style={{ width: "min(100%, 320px)" }}><Story /></div>],
} satisfies Meta<typeof LevelMeter>;
export default meta;
type Story = StoryObj<typeof LevelMeter>;

// Prioridade de um chamado: quatro faixas, duas acesas.
export const Padrao: Story = {
  name: "Default",
  args: { label: "Priority", levels: ["Low", "Medium", "High", "Urgent"], value: 1 },
};

/** Without labels, next to text that already says the level: the bar only reinforces it. */
export const SemRotulos: Story = {
  name: "Without labels",
  render: () => (
    <div style={{ display: "grid", gap: 6 }}>
      <span>Password strength: strong</span>
      <LevelMeter label="Password strength" levels={["Weak", "Fair", "Good", "Strong"]} value={3} showLabels={false} />
    </div>
  ),
};

/** Three meters side by side: the same scale reads at a glance in a comparison. */
export const Comparacao: Story = {
  name: "Comparison",
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      {[["Trail A", 0], ["Trail B", 2], ["Trail C", 1]].map(([name, value]) => (
        <div key={name} style={{ display: "grid", gap: 6 }}>
          <strong>{name}</strong>
          <LevelMeter label={`${name} difficulty`} levels={["Easy", "Moderate", "Hard"]} value={value as number} />
        </div>
      ))}
    </div>
  ),
};
