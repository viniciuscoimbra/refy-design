"use client";
import { useState } from "react";
import { Badge, BarChart, Button, Card, Checkbox, ProgressBar, Segmented, Timer } from "../index";
import styles from "./FocusBlock.module.css";

// Focus session: pick the length, start the timer and keep the task list beside it. When a session
// ends it counts and suggests a break; a break ends back on focus. The timer survives a reload when
// the app passes `startedAt`; here it lives in memory.
const LENGTHS = { focus: [25, 50], break: [5, 10] } as const;
const TASKS = [
  { id: "t1", label: "Review the onboarding copy" },
  { id: "t2", label: "Answer the design feedback" },
  { id: "t3", label: "Plan tomorrow" },
  { id: "t4", label: "Write the release notes" },
];
const ROUNDS = 4;
// Minutes in focus on each day of this week, from the sessions already finished.
const WEEK = [
  { label: "Mon", value: 100 },
  { label: "Tue", value: 75 },
  { label: "Wed", value: 125 },
  { label: "Thu", value: 50 },
  { label: "Fri", value: 0 },
];
const hours = (minutes: number) =>
  minutes >= 60 ? `${Math.floor(minutes / 60)}h${minutes % 60 ? String(minutes % 60).padStart(2, "0") : ""}` : `${minutes} min`;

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

  const finished = TASKS.filter((task) => checked[task.id]).length;
  const week = WEEK.reduce((sum, day) => sum + day.value, 0) + done * 25;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Friday · Deep work</p>
          <h1 className={styles.title}>Focus</h1>
        </div>
        <Badge tone="neutral">{done === 1 ? "1 session today" : `${done} sessions today`}</Badge>
      </header>
      <div className={styles.layout}>
        <Card padding="lg" className={styles.stage}>
          <div className={styles.controls}>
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
          </div>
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
          {/* Four focus sessions make a round, then a long break. */}
          <ol className={styles.rounds} aria-label={`Session ${(done % ROUNDS) + 1} of ${ROUNDS}`}>
            {Array.from({ length: ROUNDS }, (_, index) => (
              <li key={index} data-state={index < done % ROUNDS ? "done" : index === done % ROUNDS ? "current" : undefined} />
            ))}
          </ol>
          <Button variant="ghost" onClick={finish}>
            {phase === "focus" ? "Skip to break" : "Skip break"}
          </Button>
        </Card>
        <div className={styles.side}>
          <Card padding="lg" className={styles.tasks}>
            <div className={styles.sideHead}>
              <h2 className={styles.subtitle}>Today</h2>
              <span className={styles.count}>{`${finished} of ${TASKS.length}`}</span>
            </div>
            <ProgressBar value={Math.round((finished / TASKS.length) * 100)} aria-label="Tasks done today" size="sm" />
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
          <Card padding="lg" className={styles.tasks}>
            <div className={styles.sideHead}>
              <h2 className={styles.subtitle}>This week</h2>
              <span className={styles.count}>{hours(week)}</span>
            </div>
            <BarChart
              title="Minutes in focus this week"
              showTitle={false}
              label="Minutes in focus on each day of this week"
              items={WEEK.map((day, index) => ({ label: day.label, value: index === WEEK.length - 1 ? day.value + done * 25 : day.value }))}
              formatValue={(value) => hours(value)}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
