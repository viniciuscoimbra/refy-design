"use client";
import { useRef, useState } from "react";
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
// Minutes in focus on each day of this week, from the sessions already finished. Today is Tuesday,
// December 29: Monday is closed, and Tuesday adds what was focused today.
const WEEK = [{ label: "Mon", value: 100 }];
const TODAY_LABEL = "Tue";
const DONE_EARLIER = 2;
const hours = (minutes: number) =>
  minutes >= 60 ? `${Math.floor(minutes / 60)}h${minutes % 60 ? String(minutes % 60).padStart(2, "0") : ""}` : `${minutes} min`;

export function FocusBlock() {
  const [phase, setPhase] = useState<"focus" | "break">("focus");
  const [minutes, setMinutes] = useState<number>(25);
  // Two sessions of 25 min were finished earlier today.
  const [done, setDone] = useState(DONE_EARLIER);
  const [todayMinutes, setTodayMinutes] = useState(DONE_EARLIER * 25);
  const [round, setRound] = useState(0);
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState("");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  // Time really run in this session: skipping at 0 min used to count a whole session of 25.
  const elapsed = useRef(0);
  const startedAt = useRef<number | null>(null);
  const runFor = () => elapsed.current + (startedAt.current === null ? 0 : Date.now() - startedAt.current);
  const runningChange = (next: boolean) => {
    if (next) startedAt.current = Date.now();
    else if (startedAt.current !== null) {
      elapsed.current += Date.now() - startedAt.current;
      startedAt.current = null;
    }
    setRunning(next);
  };

  const choose = (next: "focus" | "break", length?: number) => {
    const nextMinutes = length ?? LENGTHS[next][0];
    setPhase(next);
    setMinutes(nextMinutes);
    setRound((r) => r + 1);
    setRunning(false);
    elapsed.current = 0;
    startedAt.current = null;
    return nextMinutes;
  };
  const finish = (complete: boolean) => {
    if (phase === "focus") {
      const ran = complete ? minutes : Math.floor(runFor() / 60000);
      if (ran > 0) {
        setDone((d) => d + 1);
        setTodayMinutes((m) => m + ran);
      }
      const pause = choose("break");
      const counted = ran > 0 ? `${ran} min of focus counted.` : "";
      const ready = `Break of ${pause} min ready.`;
      setNotice([counted, ready].filter(Boolean).join(" "));
    } else {
      const length = choose("focus");
      setNotice(`Focus session of ${length} min ready.`);
    }
  };

  const finished = TASKS.filter((task) => checked[task.id]).length;
  const week = WEEK.reduce((sum, day) => sum + day.value, 0) + todayMinutes;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Tuesday · Deep work</p>
          <h1 className={styles.title}>Focus</h1>
        </div>
        <Badge tone="neutral">{done === 1 ? "1 session today" : `${done} sessions today`}</Badge>
      </header>
      <div className={styles.layout}>
        <Card padding="lg" className={styles.stage}>
          <div className={styles.controls}>
            {/* Locked while the timer runs: switching the length used to wipe the session without a word. */}
            <Segmented
              disabled={running}
              label="Session"
              value={phase}
              onChange={(value) => choose(value as "focus" | "break")}
              options={[
                { value: "focus", label: "Focus" },
                { value: "break", label: "Break" },
              ]}
            />
            <Segmented
              disabled={running}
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
              onRunningChange={runningChange}
              onFinish={() => finish(true)}
            />
          </div>
          {/* Four focus sessions make a round, then a long break. */}
          <ol className={styles.rounds} aria-label={`Session ${(done % ROUNDS) + 1} of ${ROUNDS}`}>
            {Array.from({ length: ROUNDS }, (_, index) => (
              <li key={index} data-state={index < done % ROUNDS ? "done" : index === done % ROUNDS ? "current" : undefined} />
            ))}
          </ol>
          {running && <p className={styles.count}>Pause the timer to change the session.</p>}
          <p className={styles.count} role="status">{notice}</p>
          <Button variant="ghost" onClick={() => finish(false)}>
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
              items={[...WEEK, { label: TODAY_LABEL, value: todayMinutes }]}
              formatValue={(value) => hours(value)}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
