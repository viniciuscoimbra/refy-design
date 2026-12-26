import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";
import { Card, CardHeader } from "../Card/Card";
import { PageHeader } from "../PageHeader/PageHeader";
import type { ButtonProgressEffect } from "./Button";
import { ThemeProvider } from "../../lib/ThemeProvider";

const PlusIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const meta = {
  id: "components-atoms-button",
  title: "Components/Atoms/Button",
  component: Button,
  tags: ["autodocs"],
  args: {
    children: "Continue",
    variant: "primary",
    size: "md",
  },
  argTypes: {
    onClick: { action: "onClick" },
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost", "danger", "link"] },
    size: { control: "inline-radio", options: ["sm", "md"] },
    loading: { control: "boolean" },
    status: { control: "inline-radio", options: ["idle", "loading", "success", "error"] },
    progressEffect: { control: "select", options: ["spinner", "fill-horizontal", "fill-vertical", "shrink-horizontal", "shrink-vertical", "rotate-angle-bottom", "rotate-angle-top", "rotate-angle-left", "rotate-angle-right", "rotate-side-down", "rotate-side-up", "rotate-side-left", "rotate-side-right", "rotate-back", "flip-open", "slide-down", "move-up", "top-line", "lateral-lines"] },
    block: { control: "boolean" },
  },
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof Button>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary", children: "Cancel" } };
export const Ghost: Story = { args: { variant: "ghost", children: "View details" } };
export const Danger: Story = { args: { variant: "danger", children: "Cancel plan" } };
export const Link: Story = { args: { variant: "link", href: "#plans", children: "See all" } };
export const ComIcone: Story = { name: "With icon", args: { leadingIcon: PlusIcon, children: "New project" } };
export const Carregando: Story = { name: "Loading", args: { loading: true, children: "Analyzing" } };
export const Concluido: Story = { name: "Done", args: { status: "success", children: "Completed" } };
export const Erro: Story = { name: "Error", args: { status: "error", children: "Try again" } };

export const TodasVariantes: Story = { name: "All variants",
  render: () => {
    const [lastAction, setLastAction] = useState('Choose an action.');
    return <div style={{display:'grid',gap:16}}>
      <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
        <Button variant="primary" onClick={() => setLastAction('Primary action done.')}>Primary</Button>
        <Button variant="secondary" onClick={() => setLastAction('Secondary action done.')}>Secondary</Button>
        <Button variant="ghost" onClick={() => setLastAction('Subtle action done.')}>Ghost</Button>
        <Button variant="danger" onClick={() => setLastAction('Warning action done in this example.')}>Danger</Button>
      </div>
      <p role="status" style={{margin:0,color:'var(--ink-2)'}}>{lastAction}</p>
    </div>;
  },
};

const progressEffects: ButtonProgressEffect[] = [
  "fill-horizontal", "fill-vertical", "shrink-horizontal", "shrink-vertical",
  "rotate-angle-bottom", "rotate-angle-top", "rotate-angle-left", "rotate-angle-right",
  "rotate-side-down", "rotate-side-up", "rotate-side-left", "rotate-side-right",
  "rotate-back", "flip-open", "slide-down", "move-up", "top-line", "lateral-lines",
];

function ProgressButtonDemo({ effect, runSignal }: { effect: ButtonProgressEffect; runSignal: number }) {
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  function run() {
    setStatus("loading");
    window.setTimeout(() => setStatus("success"), 3500);
    window.setTimeout(() => setStatus("idle"), 4700);
  }
  useEffect(() => { if (runSignal > 0) run(); }, [runSignal]);
  return <Button variant="primary" status={status} progressEffect={effect} loadingLabel="Processing…" onClick={run} style={{ width: 190, height: 46 }}>{status === "success" ? "Completed" : "Run"}</Button>;
}

export const EfeitosDeProgresso: Story = {
  name: "Loading and compatibility",
  render: () => {
    const [runSignal, setRunSignal] = useState(0);
    return (
      <section style={{ minHeight: "100vh", padding: "var(--space-7)", display: "grid", gap: "var(--space-6)", alignContent: "start", maxWidth: 1280, marginInline: "auto" }}>
        <PageHeader
          title="Processing states"
          lead="Spin and shrink aliases use one line; the button and its text stay stable."
          actions={<Button variant="secondary" onClick={() => setRunSignal((value) => value + 1)}>Run all</Button>}
        />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "var(--space-4)" }}>
          {progressEffects.map((effect, index) => (
            <Card key={effect} style={{ display: "grid", minHeight: 170, alignContent: "space-between", gap: "var(--space-5)" }}>
              <CardHeader title={effect} description={String(index + 1).padStart(2, "0")} size="sm" />
              <div style={{ display: "grid", placeItems: "center", minHeight: 72 }}>
                <ProgressButtonDemo effect={effect} runSignal={runSignal} />
              </div>
            </Card>
          ))}
        </div>
      </section>
    );
  },
  parameters: { layout: "fullscreen" },
};

/** Border width per variant and text wrapping come from `--button-<variant>-border-width` and `--button-white-space`. */
export const BordaEQuebra: Story = { name: "Border and wrap",
  render: () => (
    <ThemeProvider theme={{ name: "Button border", tokens: { "--button-primary-border-width": "0px", "--button-border-width": "1px", "--button-height-md": "36px", "--button-padding-md": "16px", "--button-white-space": "normal" } }}>
      <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center" }} data-testid="button-border">
        <Button variant="primary" leadingIcon={PlusIcon}>Sell item</Button>
        <Button variant="secondary">Log in</Button>
        <div style={{ width: 72 }}><Button variant="primary" data-testid="button-wrap">Sell item</Button></div>
      </div>
    </ThemeProvider>
  ),
};
