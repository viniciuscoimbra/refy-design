import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../Button";
import { SetupChecklist } from "./SetupChecklist";
import type { SetupChecklistItem } from "./SetupChecklist";

const meta = {
  id: "components-organisms-setupchecklist",
  title: "Components/Organisms/SetupChecklist",
  component: SetupChecklist,
  tags: ["autodocs"],
  decorators: [(Story) => <div style={{ maxWidth: 560 }}><Story /></div>],
} satisfies Meta<typeof SetupChecklist>;
export default meta;
type Story = StoryObj<typeof SetupChecklist>;

const steps = [
  { id: "email", title: "Verify your email", description: "We sent a link to your inbox. Open it to confirm the address." },
  { id: "business", title: "Add business details", description: "Your legal name and address appear on receipts and invoices." },
  { id: "bank", title: "Add a bank account", description: "Payouts go to this account two days after each payment." },
  { id: "payment", title: "Accept your first payment", description: "Share a payment link or create an invoice to get paid." },
  { id: "team", title: "Invite your team", description: "Teammates can help with refunds, reports and support." },
];
const actions: Record<string, string> = {
  email: "Resend email",
  business: "Add details",
  bank: "Add bank account",
  payment: "Create payment link",
  team: "Invite people",
};

/** A step's main action finishes it: the list moves to the next step and announces the progress. */
function Guide({ initialDone = ["email", "business"], type, collapsed, countMode }: { initialDone?: string[]; type?: "single" | "multiple"; collapsed?: boolean; countMode?: "done" | "remaining" }) {
  const [done, setDone] = useState<string[]>(initialDone);
  const [open, setOpen] = useState<string[]>(() => {
    const next = steps.find((step) => !initialDone.includes(step.id));
    return next ? [next.id] : [];
  });
  const [dismissed, setDismissed] = useState(false);
  const items: SetupChecklistItem[] = steps.map((step) => ({
    ...step,
    done: done.includes(step.id),
    action: {
      label: actions[step.id],
      onSelect: () => {
        setDone((list) => (list.includes(step.id) ? list : [...list, step.id]));
        const next = steps.find((other) => other.id !== step.id && !done.includes(other.id));
        setOpen(type === "multiple" ? open.filter((id) => id !== step.id) : next ? [next.id] : []);
      },
    },
    secondaryAction: step.id === "bank" ? { label: "Learn about payouts", href: "#payouts" } : undefined,
  }));
  if (dismissed) {
    return (
      <div style={{ display: "grid", gap: "var(--space-2)", justifyItems: "start" }}>
        <p style={{ margin: 0, color: "var(--ink-2)", fontSize: "var(--text-sm)" }}>The setup guide is hidden.</p>
        <Button size="sm" variant="secondary" onClick={() => setDismissed(false)}>Show setup guide</Button>
      </div>
    );
  }
  return (
    <SetupChecklist
      countMode={countMode}
      title="Set up your account"
      description="Finish these steps to start accepting payments."
      items={items}
      type={type}
      value={open}
      onChange={setOpen}
      defaultCollapsed={collapsed}
      onDismiss={() => setDismissed(true)}
    />
  );
}

export const Padrao: Story = { name: "Default", render: () => <Guide /> };

export const Varios: Story = { name: "Several open", render: () => <Guide type="multiple" initialDone={["email"]} /> };

export const Recolhido: Story = { name: "Collapsed", render: () => <Guide collapsed /> };

export const Concluido: Story = {
  name: "All done",
  render: () => <Guide initialDone={steps.map((step) => step.id)} />,
};

export const Simples: Story = {
  name: "Without actions",
  args: {
    title: "Get started",
    collapsible: false,
    items: [
      { id: "profile", title: "Complete your profile", done: true },
      { id: "photo", title: "Add a photo", description: "A photo helps teammates recognize you." },
      { id: "notifications", title: "Choose your notifications", description: "Pick which updates reach you by email." },
    ],
  },
};

export const QuantasFaltam: Story = { name: "How many are left", render: () => <Guide countMode="remaining" initialDone={["email"]} /> };
