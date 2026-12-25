import { useState } from "react";
import type React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { FloatingPanel, type FloatingPanelPosition } from "./FloatingPanel";
import { Button } from "../Button";
import { Input } from "../Input";
import { Switch } from "../Switch";

const Properties = () => (
  <div style={{ display: "grid", gap: 12 }}>
    <Input label="Name" defaultValue="Hero banner" />
    <Input label="Width" defaultValue="1200" suffix="px" />
    <Switch label="Visible on mobile" defaultChecked />
  </div>
);

const meta = {
  id: "components-organisms-floatingpanel",
  title: "Components/Organisms/FloatingPanel",
  component: FloatingPanel,
  tags: ["autodocs"],
  args: { title: "Properties", children: <Properties /> },
  parameters: { layout: "fullscreen" },
  decorators: [(Story) => <div style={{ minHeight: "100vh", padding: 24 }}><p style={{ margin: 0, maxWidth: 520 }}>The page keeps working under the panel: the panel does not trap focus.</p><Story /></div>],
} satisfies Meta<typeof FloatingPanel>;
export default meta;
type Story = StoryObj<typeof FloatingPanel>;

/**
 * O painel fica sobre a página inteira, como no app. Na documentação cada exemplo abre pelo próprio
 * botão, para que os exemplos não se empilhem por cima da página ao carregar.
 */
function WithOpener({ label, children }: { label: string; children: (open: boolean, setOpen: (open: boolean) => void) => React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} style={{ marginTop: 16 }}>{label}</Button>
      {children(open, setOpen)}
    </>
  );
}

export const Padrao: Story = {
  name: "Default",
  render: (args) => <WithOpener label="Open properties">{(open, setOpen) => <FloatingPanel {...args} open={open} onOpenChange={setOpen} />}</WithOpener>,
};

export const AbrirEFechar: Story = {
  name: "Open and close",
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)} style={{ marginTop: 16 }}>Open properties</Button>
        <FloatingPanel {...args} open={open} onOpenChange={setOpen} placement="top-end" />
      </>
    );
  },
};

export const LembraOLugar: Story = {
  name: "Remembers where it was left",
  render: (args) => {
    const [position, setPosition] = useState<FloatingPanelPosition>({ x: 40, y: 80 });
    return (
      <WithOpener label="Open help">
        {(open, setOpen) => (
          <>
            <p style={{ margin: "12px 0 0", fontSize: 13 }}>Position: {position.x}, {position.y}</p>
            <FloatingPanel {...args} title="Help" open={open} onOpenChange={setOpen} position={position} onPositionChange={setPosition} defaultSize={{ width: 300, height: 220 }}>
              <p style={{ margin: 0 }}>Drag the bar or use the Move and resize menu. The app keeps the position, so the panel opens in the same place next time.</p>
            </FloatingPanel>
          </>
        )}
      </WithOpener>
    );
  },
};

export const Minimizado: Story = {
  name: "Minimized",
  args: { defaultMinimized: true, placement: "bottom-start" },
  render: (args) => <WithOpener label="Open properties">{(open, setOpen) => <FloatingPanel {...args} open={open} onOpenChange={setOpen} />}</WithOpener>,
};
