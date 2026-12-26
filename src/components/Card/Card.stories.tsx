import type { Meta, StoryObj } from "@storybook/react";
import { Card, CardHeader } from "./Card";
import { Button } from "../Button";
import { Badge } from "../Badge";
import { ThemeProvider } from "../../lib/ThemeProvider";
import { SectionHeader } from "../SectionHeader/SectionHeader";

const meta = {
  id: "components-molecules-card",
  title: "Components/Molecules/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Base surface of the app. `tone=\"inverted\"` becomes the dark highlight surface (ink + brand radial) used in billing/usage heroes; ink tokens are re-scoped inside the card, so child atoms stay readable without an extra prop.",
          "",
          "**Where to use:** grouping related content on one surface; `inverted` only for ONE highlight per screen (plan summary, usage hero, upsell).",
          "",
          "**Where NOT to use:** a whole clickable card that navigates (use `NavCard`); a selectable option (use `ChoiceCard`); `inverted` on ordinary form/list cards, where it loses its highlight role.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    elevation: { control: "inline-radio", options: [0, 1, 2, 3, 4] },
    padding: { control: "inline-radio", options: ["none", "sm", "md"] },
    tone: { control: "inline-radio", options: ["default", "inverted"] },
  },
} satisfies Meta<typeof Card>;
export default meta;

type Story = StoryObj<typeof Card>;

export const Simples: Story = { name: "Simple",
  args: { elevation: 0, children: "Card content." },
  render: (args) => <Card {...args} style={{ maxWidth: 360 }} />,
};

export const ComHeader: Story = { name: "With header",
  render: () => (
    <Card style={{ maxWidth: 360 }}>
      <CardHeader
        title="Usage this month"
        count="12 / 50"
        action={
          <Button variant="ghost" size="sm">
            Details
          </Button>
        }
      />
      <p style={{ margin: 0 }}>Credit usage in the current cycle.</p>
    </Card>
  ),
};

export const NiveisDeElevacao: Story = {
  name: "Elevation · e0–e4",
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        minHeight: 520,
      }}
    >
      {(["light", "dark"] as const).map((theme) => (
        <ThemeProvider key={theme} mode={theme} isolate style={{ display: "grid", gap: "var(--space-5)", alignContent: "start", padding: "var(--space-7)" }}>
          <SectionHeader
            title={`Cards · 5 elevation levels · ${theme}`}
            sub="e0 for dense lists, e2 for highlights and e4 for overlays."
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "var(--space-4)",
            }}
          >
            {(["Flat", "Resting", "Hover", "Lifted", "Overlay"] as const).map(
              (label, elevation) => (
                <Card
                  key={label}
                  elevation={elevation as 0 | 1 | 2 | 3 | 4}
                  style={{ minHeight: 112 }}
                >
                  <CardHeader title={label} description={`e${elevation}`} size="sm" />
                </Card>
              ),
            )}
          </div>
        </ThemeProvider>
      ))}
    </div>
  ),
  parameters: { layout: "fullscreen" },
};

export const Invertido: Story = {
  name: "Inverted (tone=inverted)",
  render: () => (
    <Card tone="inverted" style={{ maxWidth: 480 }}>
      <CardHeader title="Growth" description="Current plan · renews on August 12 · billed yearly" />
      <div style={{ display: "flex", gap: "var(--space-2)" }}>
        <Badge tone="success">Active</Badge>
        <Button variant="secondary" size="sm">
          Manage plan
        </Button>
      </div>
    </Card>
  ),
};

export const ComDescricao: Story = { name: "With description",
  render: () => (
    <Card>
      <CardHeader
        title="Aurora project"
        description="A layout to organize the team's work."
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M3 7h6l2 2h10v12H3z" />
          </svg>
        }
        action={<Button size="sm">View project</Button>}
      />
    </Card>
  ),
};

export const HeaderCompacto: Story = { name: "Compact header",
  render: () => (
    <div style={{ display: "grid", gap: 24, maxWidth: 480 }}>
      <Card>
        <CardHeader title="Aurora project" description="Main header." />
      </Card>
      <Card>
        <CardHeader
          size="sm"
          title="Team deliveries"
          description="Secondary header, with the same API."
        />
      </Card>
      <ThemeProvider
        theme={{
          name: "Custom headers",
          tokens: {
            "--card-sm-title-size": "20px",
            "--card-sm-description-size": "15px",
            "--card-sm-icon-size": "42px",
            "--card-sm-icon-glyph-size": "22px",
          },
        }}
      >
        <Card>
          <CardHeader
            size="sm"
            title="Custom header"
            description="Metrics provided by the public configuration."
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M3 7h6l2 2h10v12H3z" />
              </svg>
            }
          />
        </Card>
      </ThemeProvider>
    </div>
  ),
};
