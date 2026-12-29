"use client";
import { useState } from "react";
import { Button, Card, Countdown, Item, ProgressBar, Stat } from "../index";
import { photos } from "./photos";
import styles from "./RaceBlock.module.css";

// Race week, as a running app shows it to someone already signed up: the race at display size,
// the time left, the bib to print and what is left of the plan. Dates are fixed, and `now` is
// passed to the countdown, so the preview and its tests read the same on any machine.
const RACE = "2027-03-14T06:30:00-03:00";
const NOW = "2027-03-02T07:00:00-03:00";

const check = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const plan = [
  { id: "p1", day: "Tue", title: "8 km easy", detail: "Done · 5:41 /km", done: true },
  { id: "p2", day: "Thu", title: "5 × 1 km at race pace", detail: "Done · 5:04 /km", done: true },
  { id: "p3", day: "Sat", title: "3 km shake-out", detail: "Easy, the day before" },
  { id: "p4", day: "Sun", title: "Race day", detail: "Start at 6:40 · Wave B" },
];
const DONE = 10;
const SESSIONS = 12;

export interface RaceBlockProps {
  /** Photo behind the race name. Without one, the name sits on the theme's darkest surface. */
  photo?: string;
}

export function RaceBlock({ photo = photos.runRoad }: RaceBlockProps) {
  const [notice, setNotice] = useState("");
  return (
    <div className={styles.page}>
      <p className={styles.strip}>Race kit pickup: Saturday, 9 am to 6 pm</p>
      <header className={styles.hero} data-photo={photo ? "" : undefined}>
        {photo ? <img className={styles.photo} src={photo} alt="" /> : null}
        <div className={styles.heroText}>
          <p className={styles.when}>Sunday, March 14 · 6:30 am</p>
          <h1 className={styles.title}>Coastal Half</h1>
          <p className={styles.where}>21.1 km · From the pier to the lighthouse</p>
        </div>
        <div className={styles.heroSide}>
          <Countdown to={RACE} now={NOW} format="dhm" variant="boxes" size="lg" label="Race starts in" />
          <div className={styles.heroActions}>
            <Button variant="primary" onClick={() => setNotice("The course map opens here in your app.")}>See the course</Button>
            <Button variant="secondary" onClick={() => setNotice("An invite to run with you opens here in your app.")}>
              Invite a friend
            </Button>
          </div>
        </div>
      </header>

      <div className={styles.body}>
        <section className={styles.bibArea} aria-labelledby="race-bib">
          <h2 id="race-bib" className={styles.sectionTitle}>Your bib</h2>
          <figure className={styles.bib} aria-label="Bib number 2481, Clara Nunes, wave B">
            <span className={styles.pins} aria-hidden="true" />
            <span className={styles.bibRace}>Coastal Half · 21K</span>
            <span className={styles.bibNumber}>2481</span>
            <span className={styles.bibName}>Clara Nunes</span>
            <span className={styles.bibWave}>Wave B</span>
          </figure>
          <Button variant="secondary" onClick={() => setNotice("Your bib goes to your phone's wallet here.")}>
            Add to wallet
          </Button>
        </section>

        <section className={styles.goal} aria-labelledby="race-goal">
          <h2 id="race-goal" className={styles.sectionTitle}>Your goal</h2>
          <div className={styles.stats}>
            <Stat label="Finish" value="1:49:00" />
            <Stat label="Pace" value="5:10" unit="/km" />
          </div>
          <div className={styles.progress}>
            <ProgressBar value={(DONE / SESSIONS) * 100} label={`${DONE} of ${SESSIONS} runs in the plan`} />
          </div>
        </section>

        <Card className={styles.week} padding="md">
          <h2 className={styles.sectionTitle}>This week</h2>
          <ul className={styles.list}>
            {plan.map((item) => (
              <li key={item.id}>
                <Item
                  variant="plain"
                  media={
                    <span className={styles.day} data-done={item.done ? "" : undefined}>
                      {item.done ? check : item.day}
                    </span>
                  }
                  title={item.title}
                  description={item.detail}
                />
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <p className={styles.notice} role="status">
        {notice}
      </p>
    </div>
  );
}
