import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Icons } from "../../_demo/icons";
import { OverflowList } from "./OverflowList";
import type { OverflowListItem } from "./OverflowList";

const actions: OverflowListItem[] = [
  { id: "new", label: "New", icon: Icons.plus },
  { id: "search", label: "Search", icon: Icons.search },
  { id: "download", label: "Download", icon: Icons.download },
  { id: "share", label: "Share", icon: Icons.projects },
  { id: "alerts", label: "Alerts", icon: Icons.bell },
  { id: "settings", label: "Settings", icon: Icons.settings },
  { id: "help", label: "Help", icon: Icons.help },
];

const meta = {
  id: "components-molecules-overflowlist",
  title: "Components/Molecules/OverflowList",
  component: OverflowList,
  tags: ["autodocs"],
  args: { items: actions, label: "Actions" },
  decorators: [(Story) => <div style={{ width: "100%", maxWidth: 960 }}><Story /></div>],
} satisfies Meta<typeof OverflowList>;
export default meta;
type Story = StoryObj<typeof OverflowList>;

export const Padrao: Story = { name: "Default" };

function ChosenDemo() {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <OverflowList items={actions} label="Actions" onSelect={setLast} />
      <p role="status" style={{ margin: 0, color: "var(--ink-2)", fontSize: "var(--text-sm)" }}>
        {last ? `Chosen: ${last}` : "Nothing chosen yet"}
      </p>
    </div>
  );
}

export const Escolha: Story = { name: "With selection", render: () => <ChosenDemo /> };

const trail: OverflowListItem[] = [
  { id: "home", label: "Home", href: "#home" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "design", label: "Design system", href: "#design" },
  { id: "components", label: "Components", href: "#components" },
  { id: "navigation", label: "Navigation", href: "#navigation" },
  { id: "overflow", label: "Overflow list", href: "#overflow" },
];

export const Trilha: Story = {
  name: "Breadcrumb trail",
  args: {
    items: trail,
    label: "Breadcrumb",
    collapseFrom: "start",
    minVisible: 1,
    renderItem: (item, index) => (
      <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-1)" }}>
        <a href={item.href} aria-current={index === trail.length - 1 ? "page" : undefined} style={{ color: index === trail.length - 1 ? "var(--ink-1)" : "var(--primary-ink)", fontSize: "var(--text-sm)", whiteSpace: "nowrap", padding: "var(--space-1)" }}>
          {item.label}
        </a>
        {index < trail.length - 1 && <span aria-hidden="true" style={{ color: "var(--ink-3)" }}>/</span>}
      </span>
    ),
  },
};

const tags = ["Design", "Accessibility", "Mobile", "Research", "Prototype", "Usability", "Typography", "Color", "Motion"].map(
  (label): OverflowListItem => ({ id: label.toLowerCase(), label }),
);

export const Etiquetas: Story = {
  name: "Tags",
  args: {
    items: tags,
    label: "Tags",
    renderItem: (item) => (
      <span style={{ display: "inline-flex", alignItems: "center", minHeight: 24, padding: "0 var(--space-2)", borderRadius: "var(--radius-pill)", background: "var(--surface-2)", color: "var(--ink-1)", fontSize: "var(--text-xs)", whiteSpace: "nowrap" }}>
        {item.label}
      </span>
    ),
  },
};

export const LimiteFixo: Story = { name: "Max visible", args: { maxVisible: 3 } };

export const ContadorProprio: Story = {
  name: "Custom overflow",
  args: {
    items: tags,
    label: "Tags",
    renderOverflow: (hidden) => (
      <span title={hidden.map((item) => item.label).join(", ")} style={{ color: "var(--ink-2)", fontSize: "var(--text-sm)", whiteSpace: "nowrap", padding: "0 var(--space-2)" }}>
        {`and ${hidden.length} more`}
      </span>
    ),
  },
};

/** Tags to read: plain text, and "+N" lists the rest without actions. */
export const SoLeitura: Story = { name: "Read only", args: { items: tags, label: "Tags", readOnly: true, maxVisible: 3 } };
