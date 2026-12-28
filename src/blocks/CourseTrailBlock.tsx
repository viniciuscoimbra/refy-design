"use client";
import { useState } from "react";
import type { LessonUnit } from "../index";
import { Badge, Button, Callout, Card, EmptyState, LessonPath, PageHeader, ProgressBar, Skeleton } from "../index";
import styles from "./EducationBlocks.module.css";

// Course home of a language app. The course, units and skills are invented. The path shows where
// the learner is; the card above sums up the last activity: which skills went up and which went down.
export type CourseTrailState = "course" | "loading" | "empty" | "finished";
const units: LessonUnit[] = [
  {
    id: "u1",
    title: "Unit 1: Order at a café",
    description: "Greet, ask for the menu and pay",
    action: { label: "Guidebook", href: "#guidebook" },
    steps: [
      { id: "s1", label: "Greetings", kind: "lesson", status: "done" },
      { id: "s2", label: "The menu", kind: "lesson", status: "done" },
      { id: "s3", label: "Review", kind: "practice", status: "done" },
      { id: "s4", label: "Paying", kind: "lesson", status: "current" },
      { id: "s5", label: "At the counter", kind: "story", status: "available" },
      { id: "s6", label: "Unit test", kind: "test", status: "locked" },
    ],
  },
  {
    id: "u2",
    title: "Unit 2: Find your way",
    description: "Ask for directions and read signs",
    steps: [
      { id: "s7", label: "Left and right", kind: "lesson", status: "locked" },
      { id: "s8", label: "Street signs", kind: "lesson", status: "locked" },
      { id: "s9", label: "Lost in town", kind: "story", status: "locked" },
      { id: "s10", label: "Unit test", kind: "test", status: "locked" },
    ],
  },
];
const finished: LessonUnit[] = units.map((unit) => ({ ...unit, steps: unit.steps.map((step) => ({ ...step, status: "done" as const })) }));

// The loading, empty and finished states come from the `state` prop; the stories under
// Verificação/Educação show them. The template itself shows the course in progress.
export function CourseTrailBlock({ state: view = "course" }: { state?: CourseTrailState }) {
  const [current, setCurrent] = useState("s4");
  const [review, setReview] = useState<string | null>(null);
  return (
    <div className={`${styles.page} ${styles.coursePage}`}>
      <PageHeader className={styles.header} eyebrow="Spanish for travel" title="Your course" />
      {view === "loading" && (
        <div className={styles.stack} role="status" aria-busy="true" aria-label="Loading the course">
          <Skeleton height={12} />
          <Skeleton height={96} />
          {[0, 1, 2, 3].map((n) => <Skeleton key={n} circle width={64} height={64} />)}
        </div>
      )}
      {view === "empty" && (
        <EmptyState title="No course yet" message="Pick a course to see your path here." action={<Button variant="primary">Browse courses</Button>} />
      )}
      {view === "course" && (
        <div className={styles.course}>
          <div className={styles.courseSide}>
            <ProgressBar label="Course progress" value={30} showValue />
            <Card padding="md">
              <div className={styles.summary}>
                <strong>Last activity: Review</strong>
                <span className={styles.muted}>Practice, 12 of 14 right</span>
                <div className={styles.badges}>
                  <Badge tone="success">2 skills went up</Badge>
                  <Badge tone="warn">1 went down</Badge>
                </div>
              </div>
            </Card>
          </div>
          <LessonPath className={styles.coursePath} units={units} current={current} onStepSelect={(step) => setCurrent(step.id)} />
        </div>
      )}
      {view === "finished" && (
        <div className={styles.course}>
          <div className={styles.courseSide}>
            <ProgressBar label="Course progress" value={100} showValue />
            <Callout tone="success" title="Course complete">Every unit is done. Steps stay open for review.</Callout>
            {review && <p className={styles.muted} role="status">Reviewing: {review}</p>}
          </div>
          <LessonPath className={styles.coursePath} units={finished} onStepSelect={(step) => setReview(step.label)} />
        </div>
      )}
    </div>
  );
}
