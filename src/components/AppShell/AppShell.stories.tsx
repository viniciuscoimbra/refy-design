import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { useCommandShortcut } from "../../_demo/shortcuts";
import { AppShell } from "./AppShell";
import { BottomNav } from "../BottomNav";
import { Card, CardHeader } from "../Card";
import { PageHeader } from "../PageHeader/PageHeader";
import { Stat } from "../Stat/Stat";
import { Button } from "../Button";
import { Command, type CommandItem } from "../Command";
import { HelpMenu } from "../HelpMenu";
import { NotificationBell, type NotificationItem } from "../NotificationBell";
import { UserMenu } from "../UserMenu";
import type { Workspace } from "../WorkspaceSwitcher";
import { Icons } from "../../_demo/icons";

const workspaces: Workspace[] = [
  {
    id: "horizonte",
    name: "Horizon team",
    role: "Team · Pro",
    initials: "HI",
  },
  { id: "coimbra", name: "Ana Silva", role: "Professional", initials: "VC" },
  {
    id: "pampulha",
    name: "South team",
    role: "Team · Starter",
    initials: "PL",
  },
];

const notifications: NotificationItem[] = [
  {
    id: "n1",
    title: "New content saved",
    description: "Marina saved an item to the collection.",
    time: "5 min ago",
    unread: true,
  },
  {
    id: "n2",
    title: "Review requested",
    description: "Three time slots were sent for confirmation.",
    time: "2h ago",
    unread: true,
  },
  {
    id: "n3",
    title: "New member",
    description: "Ana Costa joined the team.",
    time: "3d ago",
  },
];

const commands: CommandItem[] = [
  { id: "new", label: "Add person", group: "Actions", shortcut: "⌘N" },
  {
    id: "visit",
    label: "See upcoming activity",
    group: "Actions",
    shortcut: "⌘V",
  },
  {
    id: "property",
    label: "Collection · References",
    group: "Recent content",
    lead: "IT",
  },
];

const user = { name: "João Mendes", email: "joao@example.com", initials: "JM" };

const sidebar = {
  brand: "refy",
  defaultActiveId: "dashboard",
  workspaces,
  account: user,
  cta: { label: "New client", icon: Icons.plus },
  groups: [
    {
      section: "Work",
      items: [
        { id: "dashboard", label: "Overview", icon: Icons.dashboard },
        { id: "projects", label: "Content", icon: Icons.projects },
        { id: "backlog", label: "Clients", icon: Icons.backlog, badge: 12 },
        { id: "monitor", label: "Activity", icon: Icons.monitor },
        { id: "competitors", label: "People", icon: Icons.competitors },
      ],
    },
    {
      section: "System",
      items: [
        {
          id: "notifications",
          label: "Notifications",
          icon: Icons.bell,
          badge: 3,
        },
        { id: "settings", label: "Settings", icon: Icons.settings },
      ],
    },
  ],
};

const meta = {
  id: "components-organisms-appshell",
  title: "Components/Organisms/AppShell",
  component: AppShell,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", refyFullPage: true },
  argTypes: {
    sidebar: { control: false },
    topbar: { control: false },
    contentMaxWidth: { control: "number" },
    children: { control: false },
  },
} satisfies Meta<typeof AppShell>;
export default meta;

type Story = StoryObj<typeof AppShell>;

/**
 * Full layout of the signed-in app, built purely from the real components: Sidebar (WorkspaceSwitcher + UserMenu), Topbar (Breadcrumb + Command trigger), NotificationBell, HelpMenu and a working ⌘K palette.
 */
export const Completo: Story = { name: "Complete",
  render: () => {
    const [activeId, setActiveId] = useState("dashboard");
    const activeLabel =
      sidebar.groups
        .flatMap((group) => group.items)
        .find((item) => item.id === activeId)?.label ?? "Overview";
    const [commandOpen, setCommandOpen] = useState(false);
    const [items, setItems] = useState(notifications);
    useCommandShortcut(() => setCommandOpen(true));
    return (
      <>
        <AppShell
          responsiveSidebar
          sidebar={{
            ...sidebar,
            activeId,
            onNavigate: (item) => setActiveId(item.id),
          }}
          topbar={{
            crumbs: [
              { label: "Horizon team", href: "#" },
              { label: activeLabel },
            ],
            onSearchClick: () => setCommandOpen(true),
            actions: (
              <>
                <NotificationBell
                  items={items}
                  onMarkAllRead={() =>
                    setItems((l) => l.map((n) => ({ ...n, unread: false })))
                  }
                />
                <HelpMenu />
                <UserMenu user={user} compact />
              </>
            ),
          }}
        >
          <PageHeader eyebrow="Organization · Horizon team" title={activeLabel} />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
              gap: "var(--space-4)",
              marginBottom: "var(--space-5)",
            }}
          >
            <Card>
              <Stat label="Active clients" value="128" />
            </Card>
            <Card>
              <Stat label="Activity · week" value="24" />
            </Card>
            <Card>
              <Stat label="Active content" value="386" />
            </Card>
          </div>
          <Card>
            <CardHeader
              title="New client"
              description="Add content and organize your projects."
              action={
                <Button variant="primary" leadingIcon={Icons.plus}>
                  Add person
                </Button>
              }
            />
          </Card>
        </AppShell>
        <Command
          open={commandOpen}
          onOpenChange={setCommandOpen}
          items={commands}
        />
      </>
    );
  },
};

/** `bottomNav`: at 720 px or less the shell shows the bar at the bottom in place of the Sidebar. */
export const BarraInferiorNoCelular: Story = {
  name: "Bottom bar on mobile",
  render: () => {
    const [tab, setTab] = useState("home");
    const tabs = [{ id: "home", label: "Home", icon: Icons.dashboard }, { id: "orders", label: "Orders", icon: Icons.projects }, { id: "profile", label: "Profile", icon: Icons.settings }];
    const current = tabs.find((item) => item.id === tab) ?? tabs[0];
    return (
      <Card padding="none" style={{ width: "min(100%, 390px)", height: 560, overflow: "auto" }}>
        <AppShell
          sidebar={sidebar}
          topbar={{ composition: "plain", crumbs: [{ label: current.label }] }}
          bottomNav={<BottomNav value={tab} onSelect={setTab} items={tabs} />}
        >
          <Card>{`Content of the ${current.label} tab.`}</Card>
        </AppShell>
      </Card>
    );
  },
};
