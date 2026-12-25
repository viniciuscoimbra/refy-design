"use client";
import { useState } from "react";
import { Badge, Button, Card, Checkbox, Segmented, Timer } from "../index";
import styles from "./FocusBlock.module.css";

// Focus session: pick the length, start the timer and keep the task list beside it. When a session
// ends it counts and suggests a break; a break ends back on focus. The timer survives a reload when
// the app passes `startedAt`; here it lives in memory.
const LENGTHS = { focus: [25, 50], break: [5, 10] } as const;
const TASKS = [
  { id: "t1", label: "Review the onboarding copy" },
  { id: "t2", label: "Answer the design feedback" },
  { id: "t3", label: "Plan tomorrow" },
];

export function FocusBlock() {
  const [phase, setPhase] = useState<"focus" | "break">("focus");
  const [minutes, setMinutes] = useState<number>(25);
  const [done, setDone] = useState(0);
  const [round, setRound] = useState(0);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const choose = (next: "focus" | "break", length?: number) => {
    setPhase(next);
    setMinutes(length ?? LENGTHS[next][0]);
    setRound((r) => r + 1);
  };
  const finish = () => {
    if (phase === "focus") {
      setDone((d) => d + 1);
      choose("break");
    } else choose("focus");
  };

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <Card padding="md" className={styles.timerCard}>
          <header className={styles.header}>
            <h1 className={styles.title}>Focus</h1>
            <Badge tone="neutral">
              {done === 1 ? "1 session today" : `${done} sessions today`}
            </Badge>
          </header>
          <Segmented
            label="Session"
            value={phase}
            onChange={(value) => choose(value as "focus" | "break")}
            options={[
              { value: "focus", label: "Focus" },
              { value: "break", label: "Break" },
            ]}
          />
          <Segmented
            label="Length"
            value={String(minutes)}
            onChange={(value) => choose(phase, Number(value))}
            options={LENGTHS[phase].map((m) => ({
              value: String(m),
              label: `${m} min`,
            }))}
          />
          <div className={styles.timer}>
            <Timer
              key={round}
              label={phase === "focus" ? "Focus" : "Break"}
              mode="countdown"
              duration={minutes * 60000}
              size="lg"
              onFinish={finish}
            />
          </div>
          <Button variant="ghost" onClick={finish}>
            {phase === "focus" ? "Skip to break" : "Skip break"}
          </Button>
        </Card>
        <Card padding="md" className={styles.tasks}>
          <h2 className={styles.subtitle}>Today</h2>
          <ul className={styles.list}>
            {TASKS.map((task) => (
              <li key={task.id}>
                <Checkbox
                  label={task.label}
                  checked={!!checked[task.id]}
                  onValueChange={(value) =>
                    setChecked((c) => ({ ...c, [task.id]: value }))
                  }
                />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
