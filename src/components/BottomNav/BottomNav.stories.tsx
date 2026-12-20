import { useState } from "react";
import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Icons } from "../../_demo/icons";
import { BottomNav } from "./BottomNav";
import type { BottomNavItem } from "./BottomNav";

const items: BottomNavItem[] = [
  { id: "home", label: "Home", icon: Icons.dashboard, href: "#home" },
  { id: "search", label: "Search", icon: Icons.search, href: "#search" },
  { id: "inbox", label: "Inbox", icon: Icons.bell, href: "#inbox", badge: 3 },
  { id: "profile", label: "Profile", icon: Icons.settings, href: "#profile", badge: true },
];

/** A phone-sized screen: the bar sticks to the bottom of the scroll area. */
function Phone({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div style={{ width: "min(100%, 390px)", height: 560, overflow: "auto", border: "1px solid var(--line)", borderRadius: "var(--radius-lg)", background: "var(--bg)", display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1, padding: "var(--space-5)", display: "grid", gap: "var(--space-3)", alignContent: "start", color: "var(--ink-2)" }}>
        <h2 style={{ margin: 0, color: "var(--ink-1)", fontSize: "var(--text-lg)" }}>{title ?? "Home"}</h2>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ height: 64, borderRadius: "var(--radius-md)", background: "var(--surface-2)" }} />
        ))}
      </div>
      {children}
    </div>
  );
}

const meta = {
  id: "components-organisms-bottomnav",
  title: "Components/Organisms/BottomNav",
  component: BottomNav,
  tags: ["autodocs"],
  args: { items, defaultValue: "home" },
  render: (args) => (
    <Phone>
      <BottomNav {...args} />
    </Phone>
  ),
} satisfies Meta<typeof BottomNav>;
export default meta;
type Story = StoryObj<typeof BottomNav>;

export const Padrao: Story = { name: "Default" };

export const AcaoCentral: Story = {
  name: "Center action",
  args: { action: { label: "New post", icon: Icons.plus, onSelect: () => undefined } },
};

function ButtonsDemo() {
  const [screen, setScreen] = useState("home");
  const tabs: BottomNavItem[] = items.map(({ href: _href, ...item }) => item);
  const current = tabs.find((item) => item.id === screen)!;
  return (
    <Phone title={current.label}>
      <BottomNav items={tabs} value={screen} onSelect={setScreen} />
    </Phone>
  );
}

export const Botoes: Story = { name: "Buttons", render: () => <ButtonsDemo /> };

export const TresDestinos: Story = {
  name: "Three destinations",
  args: { items: items.slice(0, 3).map((item) => ({ ...item, badge: undefined })) },
};

export const CincoDestinos: Story = {
  name: "Five destinations",
  args: {
    items: [
      ...items.slice(0, 2),
      { id: "projects", label: "Projects", icon: Icons.projects, href: "#projects", badge: 120 },
      { id: "inbox", label: "Notifications", icon: Icons.bell, href: "#inbox" },
      { id: "settings", label: "Settings", icon: Icons.settings, href: "#settings", disabled: true },
    ],
  },
};
