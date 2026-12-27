import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button } from "../Button";
import { Card } from "../Card";
import { Drawer } from "./Drawer";

/**
 * `Drawer` — painel lateral deslizante; `side="bottom"` usa a variação inferior com alça.
 */
const meta = {
  id: "components-organisms-drawer",
  title: "Components/Organisms/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Scrim behind (click closes), Esc closes, × in the header, scrollable body and optional fixed footer. `side`: `left`/`right` (320px) or `bottom` (bottom sheet, 20px corners + handle). Controlled by `open`/`onOpenChange`.",
      },
    },
  },
  argTypes: {
    side: { control: "inline-radio", options: ["left", "right", "bottom"] },
    open: { control: false },
    onOpenChange: { control: false },
    title: { control: "text" },
    footer: { control: false },
    children: { control: false },
    hideClose: { control: "boolean" },
  },
} satisfies Meta<typeof Drawer>;
export default meta;

type Story = StoryObj<typeof Drawer>;

const body = (
  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    <p style={{ margin: 0 }}>
      Domain analysis details: 84 pages crawled, 12 critical issues and 31 warnings.
    </p>
    <p style={{ margin: 0 }}>
      The drawer body scrolls on its own when the content is taller than the available space.
    </p>
    {Array.from({ length: 18 }, (_, i) => (
      <p key={i} style={{ margin: 0, color: "var(--ink-3)" }}>
        Content item {i + 1} — filler text to show the inner scroll.
      </p>
    ))}
  </div>
);

const footer = (close?: () => void) => (
  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", alignItems: "center" }}>
    <span style={{ marginRight: "auto" }}>
      12 items · Esc to cancel
    </span>
    <Button variant="ghost" onClick={close}>Cancel</Button>
    <Button variant="primary" onClick={close}>Apply</Button>
  </div>
);

function DrawerDemo({ side }: { side: "left" | "right" | "bottom" }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ minHeight: 420, padding: 24 }}>
      <Button onClick={() => setOpen(true)}>Open {side === "bottom" ? "bottom panel" : `drawer ${side}`}</Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        side={side}
        title="Analysis details"
        footer={footer(() => setOpen(false))}
      >
        {body}
      </Drawer>
    </div>
  );
}

/** Drawer on the right (default) with an actions footer. */
export const Direita: Story = { name: "Right",
  args: { open: false, onOpenChange: () => {}, children: null },
  render: () => <DrawerDemo side="right" />,
};

/** Drawer on the left. */
export const Esquerda: Story = { name: "Left",
  args: { open: false, onOpenChange: () => {}, children: null },
  render: () => <DrawerDemo side="left" />,
};

/** Bottom sheet with a handle. */
export const PainelInferior: Story = { name: "Bottom panel",
  args: { open: false, onOpenChange: () => {}, children: null },
  render: () => <DrawerDemo side="bottom" />,
};

/** Bottom sheet open to inspect the handle, scrolling and fixed footer in the active theme. */
export const PainelInferiorAberto: Story = { name: "Bottom panel open",
  args: {
    open: true,
    onOpenChange: () => {},
    side: "bottom",
    title: "Move 12 clients",
    footer: footer(),
    children: body,
  },
};

const rides = ["Economy · 4 min · $12", "Comfort · 6 min · $17", "XL · 9 min · $24", "Bike · 2 min · $4", "Moto · 3 min · $6", "Shared · 7 min · $9"];

function DetentsDemo({ dismissible = true }: { dismissible?: boolean }) {
  const [open, setOpen] = useState(true);
  const [detent, setDetent] = useState<"peek" | "medium" | "large" | number>("medium");
  const [taps, setTaps] = useState(0);
  return (
    <div style={{ minHeight: "100dvh", padding: 24 }}>
      <p style={{ margin: "0 0 12px" }} data-testid="detent-now">Height: {String(detent)}</p>
      <Button onClick={() => setTaps(n => n + 1)}>Behind the sheet ({taps})</Button>{" "}
      {!open && <Button onClick={() => setOpen(true)}>Open options</Button>}
      <Drawer
        open={open}
        onOpenChange={setOpen}
        side="bottom"
        modal={false}
        hideClose
        title="Choose a ride"
        detents={["peek", "medium", "large"]}
        detent={detent}
        onDetentChange={setDetent}
        dismissible={dismissible}
        footer={<Button variant="primary" style={{ width: "100%" }} onClick={() => setOpen(false)}>Choose Economy</Button>}
      >
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
          {[...rides, ...rides].map((ride, i) => <li key={i}><Card padding="sm">{ride}</Card></li>)}
        </ul>
      </Drawer>
    </div>
  );
}

/** Sheet with three heights over a screen that keeps working (`modal={false}`): the handle switches height, dragging snaps to the nearest, and dragging below the smallest closes it. */
export const Alturas: Story = { name: "Heights",
  args: { open: true, onOpenChange: () => {}, children: null },
  render: () => <DetentsDemo />,
};

/** The same sheet with `dismissible={false}`: dragging below the smallest height keeps it at the smallest. */
export const AlturasSemFechar: Story = { name: "Heights, not dismissible",
  args: { open: true, onOpenChange: () => {}, children: null },
  render: () => <DetentsDemo dismissible={false} />,
};
