import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { PageHeader } from "../PageHeader/PageHeader";
import { LocaleProvider as PortugueseProvider } from "../../locales/pt";
import { LocaleProvider as SpanishProvider } from "../../locales/es";
import { Button } from "../Button";
import { Drawer } from "../Drawer";
import { AccessibilityPanel } from "./AccessibilityPanel";

const meta = {
  id: "components-organisms-accessibilitypanel",
  title: "Components/Organisms/AccessibilityPanel",
  component: AccessibilityPanel,
  tags: ["autodocs"],
  args: { storageKey: null },
} satisfies Meta<typeof AccessibilityPanel>;
export default meta;
type Story = StoryObj<typeof AccessibilityPanel>;

const article = (
  <main style={{ display: "grid", gap: "var(--space-3)", maxWidth: 640 }}>
    <PageHeader title="Opening hours" />
    <p style={{ margin: 0, textAlign: "justify" }}>
      The library opens from Monday to Friday, 8 am to 8 pm, and on Saturdays until noon. Books can be returned at any
      branch, and the drop box by the main door takes returns after hours.
    </p>
    <p style={{ margin: 0, color: "var(--ink-3)" }}>Last updated in March.</p>
    <a href="#hours" style={{ color: "var(--primary-ink)" }}>
      See the holiday calendar
    </a>
  </main>
);

/** The panel next to content, saving nothing (the story does not touch this browser's settings). */
export const Padrao: Story = {
  name: "Default",
  render: (args) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "var(--space-6)", alignItems: "start" }}>
      {article}
      <AccessibilityPanel {...args} />
    </div>
  ),
};

/** Saves in this browser under its own key: reload the story and the choices come back. */
export const Salvo: Story = { ...Padrao, name: "Saved in the browser", args: { storageKey: "refy-comfort-story" } };

function InDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Accessibility</Button>
      <Drawer open={open} onOpenChange={setOpen} title="Accessibility">
        <AccessibilityPanel storageKey={null} title="Reading comfort" headingLevel={3} />
      </Drawer>
      {article}
    </>
  );
}

/** A button in the header opens the panel in a Drawer. */
export const NaGaveta: Story = { name: "In a drawer", render: () => <InDrawer /> };

/**
 * Libras on demand: the VLibras widget (a Brazilian government service) is downloaded from
 * vlibras.gov.br only when the person picks it. Saves nothing here.
 */
export const ComLibras: Story = { ...Padrao, name: "With Libras (VLibras)", args: { vlibras: true, storageKey: null } };

/** Only what this product needs: no profiles, no saturation, three switches. */
export const Enxuto: Story = {
  name: "Trimmed",
  args: { profiles: false, saturation: false, switches: ["spacing", "readableFont", "highContrast"] },
};

/** Labels in Portuguese and Spanish come from LocaleProvider. */
export const Idiomas: Story = {
  name: "Languages",
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "var(--space-6)" }}>
      <PortugueseProvider><AccessibilityPanel storageKey={null} /></PortugueseProvider>
      <SpanishProvider><AccessibilityPanel storageKey={null} /></SpanishProvider>
    </div>
  ),
};
