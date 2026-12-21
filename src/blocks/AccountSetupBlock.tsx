"use client";
import { useState } from "react";
import { Button, Card, SetupChecklist } from "../index";
import type { SetupChecklistItem } from "../index";
import styles from "./AccountSetupBlock.module.css";

const steps = [
  { id: "profile", title: "Complete your profile", description: "Add your name and a photo so teammates know who is writing to them.", action: "Edit profile" },
  { id: "team", title: "Create your team", description: "Name the team and pick the time zone used for reports and reminders.", action: "Create team" },
  { id: "payment", title: "Add a payment method", description: "The trial ends in 14 days. Nothing is charged before that, and you can cancel at any time.", action: "Add payment method" },
  { id: "domain", title: "Connect your domain", description: "Use your own address for the help center, such as help.example.com.", action: "Connect domain" },
  { id: "invite", title: "Invite teammates", description: "Teammates can answer customers, see reports and change settings you allow.", action: "Send invites" },
];

const tips = [
  { id: "guide", title: "Getting started guide", text: "A ten-minute read with the first things to try." },
  { id: "call", title: "Book a setup call", text: "A specialist walks through the setup with you." },
];

export function AccountSetupBlock() {
  // The profile is already done when the account is created.
  const [done, setDone] = useState<string[]>(["profile"]);
  const [open, setOpen] = useState<string[]>(["team"]);
  const [dismissed, setDismissed] = useState(false);

  const finish = (id: string) => {
    const nextDone = done.includes(id) ? done : [...done, id];
    setDone(nextDone);
    // Opens the next step still to do, so the person keeps going without looking for it.
    const next = steps.find((step) => !nextDone.includes(step.id));
    setOpen(next ? [next.id] : []);
  };

  const items: SetupChecklistItem[] = steps.map((step) => ({
    id: step.id,
    title: step.title,
    description: step.description,
    done: done.includes(step.id),
    action: done.includes(step.id) ? undefined : { label: step.action, onSelect: () => finish(step.id) },
    secondaryAction: step.id === "domain" ? { label: "Skip for now", onSelect: () => finish(step.id) } : undefined,
  }));
  const allDone = done.length === steps.length;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Ondina Desk · Trial, 14 days left</p>
        <h1 className={styles.title}>Welcome, Clara</h1>
        <p className={styles.lead}>{allDone ? "Your account is ready. Customers can reach your team now." : "A few steps and your team is ready to answer customers."}</p>
      </header>

      <div className={styles.layout}>
        <main className={styles.main}>
          {dismissed ? (
            <div className={styles.hidden}>
              <p className={styles.muted}>The setup guide is hidden.</p>
              <Button size="sm" variant="secondary" onClick={() => setDismissed(false)}>
                Show setup guide
              </Button>
            </div>
          ) : (
            <SetupChecklist
              title="Set up your account"
              description="Finish these steps to start answering customers."
              items={items}
              value={open}
              onChange={setOpen}
              onDismiss={() => setDismissed(true)}
            />
          )}
        </main>

        <aside className={styles.aside} aria-label="Help">
          {tips.map((tip) => (
            <Card key={tip.id} padding="md" className={styles.tip}>
              <h2 className={styles.tipTitle}>{tip.title}</h2>
              <p className={styles.muted}>{tip.text}</p>
            </Card>
          ))}
        </aside>
      </div>
    </div>
  );
}
