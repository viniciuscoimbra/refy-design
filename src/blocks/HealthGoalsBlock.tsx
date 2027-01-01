"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Card, IconButton, ProgressBar, Slider, useLocale } from "../index";
import styles from "./HealthGoalsBlock.module.css";

// Health goals as in fitness and health tracking apps: today's steps, water, sleep and active
// minutes, each against its goal; water counted with a tap; any goal changed in place with a slider;
// and the steps of the week in bars with the goal line, plus the streak. The goal closest to done
// leads, larger, because it is the one a short effort closes today; the others stay compact. Made-up data; a real app
// reads steps and sleep from the phone's health store. The screen is frozen on Wednesday, December 30.

type GoalId = "steps" | "water" | "sleep" | "active";

interface Goal {
  id: GoalId;
  title: string;
  /** What the person has done today (sleep: last night, in minutes). */
  done: number;
  goal: number;
  min: number;
  max: number;
  step: number;
}

const START: Goal[] = [
  { id: "steps", title: "Steps", done: 7420, goal: 8000, min: 3000, max: 15000, step: 500 },
  { id: "water", title: "Water", done: 5, goal: 8, min: 4, max: 12, step: 1 },
  { id: "sleep", title: "Sleep", done: 400, goal: 450, min: 360, max: 540, step: 15 },
  { id: "active", title: "Active minutes", done: 34, goal: 30, min: 10, max: 90, step: 5 },
];

// Steps from Thursday to Tuesday; Wednesday is today and comes from the goal above.
const WEEK = [
  { day: "Thu", steps: 8420 },
  { day: "Fri", steps: 9105 },
  { day: "Sat", steps: 5230 },
  { day: "Sun", steps: 8890 },
  { day: "Mon", steps: 10240 },
  { day: "Tue", steps: 8015 },
];

const MINUS = "M5 12h14";
const icon = (d: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d={d} />
  </svg>
);

export function HealthGoalsBlock() {
  const locale = useLocale();
  const number = new Intl.NumberFormat(locale);
  const [goals, setGoals] = useState(START);
  const [editing, setEditing] = useState<GoalId | null>(null);
  const [draft, setDraft] = useState(0);
  const [notice, setNotice] = useState("");
  // The button that opened the editor disappears while it is open, and the card can move after a save:
  // focus goes to the slider on open and back to that card's button on close, wherever the card lands.
  const root = useRef<HTMLDivElement>(null);
  const [returnTo, setReturnTo] = useState<GoalId | null>(null);
  useEffect(() => {
    const card = (id: GoalId) => root.current?.querySelector<HTMLElement>(`[data-goal="${id}"]`);
    if (editing) card(editing)?.querySelector<HTMLElement>('[role="slider"], input')?.focus();
    else if (returnTo) {
      card(returnTo)?.querySelector<HTMLElement>("[data-change-goal]")?.focus();
      setReturnTo(null);
    }
  }, [editing, returnTo]);
  const close = (id: GoalId) => {
    setReturnTo(id);
    setEditing(null);
  };

  const hours = (minutes: number) =>
    minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;
  const amount = (goal: Goal, value: number) =>
    goal.id === "steps"
      ? number.format(value)
      : goal.id === "water"
        ? value === 1
          ? "1 glass"
          : `${value} glasses`
        : goal.id === "sleep"
          ? hours(value)
          : `${value} min`;
  const update = (id: GoalId, change: Partial<Goal>) => setGoals((current) => current.map((goal) => (goal.id === id ? { ...goal, ...change } : goal)));

  const steps = goals[0];
  const open = goals.filter((goal) => goal.done < goal.goal);
  const lead = (open.length ? open : goals).reduce((best, goal) => (goal.done / goal.goal > best.done / best.goal ? goal : best));
  const ordered = [lead, ...goals.filter((goal) => goal !== lead)];
  const week = [...WEEK, { day: "Wed", steps: steps.done }];
  const top = Math.max(steps.goal, ...week.map((day) => day.steps)) * 1.1;
  // Days in a row that reached the step goal, counting back from yesterday, plus today once it is reached.
  let streak = steps.done >= steps.goal ? 1 : 0;
  for (const day of [...WEEK].reverse()) {
    if (day.steps < steps.goal) break;
    streak += 1;
  }

  return (
    <div className={styles.page} ref={root}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Wednesday, December 30</p>
        <h1 className={styles.title}>Your goals</h1>
        <p className={styles.lead}>
          {goals.filter((goal) => goal.done >= goal.goal).length} of {goals.length} reached today
        </p>
      </header>

      <ul className={styles.goals}>
        {ordered.map((goal) => {
          const reached = goal.done >= goal.goal;
          const open = editing === goal.id;
          const featured = goal === lead;
          return (
            <li key={goal.id} data-featured={featured ? "" : undefined}>
              <Card padding="md" className={styles.goal} data-goal={goal.id} data-reached={reached ? "" : undefined}>
                {featured && !reached && <p className={styles.eyebrow}>Closest to done</p>}
                <div className={styles.goalTop}>
                  <h2 className={styles.goalTitle}>{goal.title}</h2>
                  {!open && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditing(goal.id);
                        setDraft(goal.goal);
                      }}
                      aria-label={`Change goal: ${goal.title}`}
                      data-change-goal=""
                    >
                      Change goal
                    </Button>
                  )}
                </div>
                <p className={styles.value}>
                  <strong>{amount(goal, goal.done)}</strong>
                  <span className={styles.muted}> of {amount(goal, goal.goal)}</span>
                </p>
                <ProgressBar
                  value={Math.min(100, (goal.done / goal.goal) * 100)}
                  size={featured ? "md" : "sm"}
                  aria-label={`${goal.title}: ${amount(goal, goal.done)} of ${amount(goal, goal.goal)}`}
                />
                <p className={styles.note} data-reached={reached ? "" : undefined}>
                  {reached
                    ? "Goal reached"
                    : goal.id === "sleep"
                      ? `Last night, ${hours(goal.goal - goal.done)} short`
                      : goal.id === "steps"
                        ? `${number.format(goal.goal - goal.done)} to go, about a ${Math.max(5, Math.round((goal.goal - goal.done) / 500) * 5)}-minute walk`
                        : goal.id === "water"
                          ? `${goal.goal - goal.done} to go`
                          : `${goal.goal - goal.done} min to go`}
                </p>
                {goal.id === "water" && !open && (
                  <div className={styles.counter}>
                    <IconButton
                      icon={icon(MINUS)}
                      aria-label="Take out a glass"
                      variant="outline"
                      size={featured ? "md" : "sm"}
                      disabled={goal.done === 0}
                      onClick={() => update("water", { done: goal.done - 1 })}
                    />
                    <Button
                      variant="primary"
                      size={featured ? "md" : "sm"}
                      onClick={() => {
                        update("water", { done: goal.done + 1 });
                        setNotice(goal.done + 1 === goal.goal ? "Water goal reached" : `${goal.done + 1} glasses today`);
                      }}
                    >
                      Add a glass
                    </Button>
                  </div>
                )}
                {open && (
                  <div className={styles.edit}>
                    <Slider
                      label={`${goal.title} goal`}
                      min={goal.min}
                      max={goal.max}
                      step={goal.step}
                      value={draft}
                      onChange={setDraft}
                      formatValue={(value) => amount(goal, value)}
                      showValue
                    />
                    <div className={styles.editActions}>
                      <Button size="sm" variant="ghost" onClick={() => close(goal.id)}>
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          update(goal.id, { goal: draft });
                          close(goal.id);
                          setNotice(`New ${goal.title.toLowerCase()} goal: ${amount(goal, draft)}`);
                        }}
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
      <p className={styles.notice} role="status">
        {notice}
      </p>

      <Card padding="md" className={styles.week}>
        <div className={styles.weekTop}>
          <h2 className={styles.goalTitle}>Steps this week</h2>
          <p className={styles.muted}>{streak === 1 ? "1 day in a row at the goal" : `${streak} days in a row at the goal`}</p>
        </div>
        <div className={styles.chart}>
          {/* The plot has the height of the bars alone, without the day names under them, so the goal
              line sits exactly where a bar of that many steps ends. */}
          <span className={styles.plot} aria-hidden="true">
            <span className={styles.goalLine} style={{ insetBlockEnd: `${(steps.goal / top) * 100}%` }}>
              <span>Goal {number.format(steps.goal)}</span>
            </span>
          </span>
          <ol className={styles.bars} aria-label="Steps each day">
            {week.map((day, index) => (
              <li key={day.day} data-reached={day.steps >= steps.goal ? "" : undefined} data-today={index === week.length - 1 ? "" : undefined}>
                <span className={styles.barBox} aria-hidden="true">
                  <span className={styles.bar} style={{ blockSize: `${(day.steps / top) * 100}%` }} />
                </span>
                <span className={styles.dayName}>{day.day}</span>
                <span className={styles.srOnly}>{number.format(day.steps)} steps</span>
              </li>
            ))}
          </ol>
        </div>
      </Card>
    </div>
  );
}
