"use client";
import { useEffect, useRef, useState } from "react";
import { Badge, Button, Callout, Card, IconButton, ProgressBar, Timer, useLocale } from "../index";
import styles from "./WorkoutBlock.module.css";

// A run in progress, as a running app shows it at arm's length: a dark panel with the time at
// display size, the three numbers under it and big round buttons for Lap and Pause. Each lap counts
// as one kilometer, as on a track or a treadmill: there is no GPS here. The kilometers fill the
// splits beside the panel, as bars. The week so far is invented.
interface Split {
  km: number;
  ms: number;
}
const WEEK_DONE = 18;
const WEEK_GOAL = 30;
const PLAN_KM = 5;
// An easy run keeps to a band of pace; the band is part of the plan, as a coach writes it.
const ZONE = { fast: 315_000, slow: 335_000 };

// Whole seconds cut down, as the stopwatch shows them, so a kilometer reads the same everywhere.
const clock = (ms: number) => {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={d} />
  </svg>
);
const PLAY = "M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z";
const PAUSE = "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z";
// A flag marks the kilometer: a circular arrow read as "reset".
const LAP = "M5.5 2.5h2v19h-2zM7.5 3.5h11l-2.75 4.25L18.5 12h-11z";
const STOP = "M6.5 6.5h11v11h-11z";

export function WorkoutBlock() {
  const locale = useLocale();
  const number = (value: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
  const [running, setRunning] = useState(false);
  // The block keeps its own count of the time, from the same clock as the stopwatch, to cut the laps.
  const [banked, setBanked] = useState(0);
  const [since, setSince] = useState<number | null>(null);
  const [splits, setSplits] = useState<Split[]>([]);
  const [finished, setFinished] = useState(false);
  const [round, setRound] = useState(0);
  const [savedKm, setSavedKm] = useState(0);

  const km = splits.length;
  const total = splits.reduce((sum, item) => sum + item.ms, 0);
  const average = km ? total / km : 0;
  const last = splits[km - 1];
  const started = banked > 0 || since !== null;
  // Saved runs stay in the week; the run on screen counts until it is saved, and once.
  const week = WEEK_DONE + savedKm + (finished ? 0 : km);
  const elapsed = () => banked + (since === null ? 0 : Date.now() - since);
  const action = running ? "Pause" : started ? "Resume" : "Start";

  const toggle = () => {
    if (running) {
      setBanked(elapsed());
      setSince(null);
    } else setSince(Date.now());
    setRunning(!running);
  };
  const lap = () => {
    const now = elapsed();
    setSplits((list) => [...list, { km: list.length + 1, ms: now - list.reduce((sum, item) => sum + item.ms, 0) }]);
  };
  const finish = () => {
    setBanked(elapsed());
    setSince(null);
    setRunning(false);
    setFinished(true);
    setSavedKm((value) => value + km);
  };
  // The controls leave with the finish, so focus would fall to the top of the page: it goes to the next step.
  const asideRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (finished) asideRef.current?.querySelector<HTMLElement>("[data-again]")?.focus();
    else if (round) asideRef.current?.parentElement?.querySelector<HTMLElement>(`.${styles.main}`)?.focus();
  }, [finished, round]);
  const again = () => {
    setSplits([]);
    setBanked(0);
    setSince(null);
    setFinished(false);
    setRound((value) => value + 1);
  };

  // Whole seconds against the average, so two equal laps read as equal, never as "faster".
  const gap = last && km > 1 ? Math.round((average - last.ms) / 1000) : 0;
  const lastNote = !last || km < 2 ? "" : gap > 0 ? `${gap} s faster` : gap < 0 ? `${-gap} s slower` : "Same as average";
  const zone = !last ? null : last.ms < ZONE.fast ? "fast" : last.ms > ZONE.slow ? "slow" : "in";
  const fastest = km ? Math.min(...splits.map((item) => item.ms)) : 0;
  const slowest = km ? Math.max(...splits.map((item) => item.ms)) : 0;
  // The fastest kilometer fills the track and the slowest two thirds of it, so close paces still read apart.
  const width = (ms: number) => (slowest === fastest ? 100 : Math.round(100 - ((ms - fastest) / (slowest - fastest)) * 34));

  return (
    <div className={styles.page}>
      <section className={styles.panel} aria-labelledby="workout-title">
        <header className={styles.top}>
          <p className={styles.eyebrow}>Outdoor run</p>
          <h1 id="workout-title" className={styles.title}>Easy 5 km</h1>
          {/* One segment per kilometer of the plan, filled as the laps come in. */}
          <div className={styles.plan} role="img" aria-label={`${number(Math.min(km, PLAN_KM))} of ${PLAN_KM} km of the plan`}>
            {Array.from({ length: PLAN_KM }, (_, index) => (
              <span key={index} data-done={index < km ? "" : undefined} />
            ))}
          </div>
        </header>
        <div className={styles.hero}>
          <Timer key={round} className={styles.timer} label="Run" mode="stopwatch" size="lg" running={running} controls={false} />
          <p className={styles.state}>{finished ? (km === 0 ? "Run ended" : "Run saved") : running ? "Running" : started ? "Paused" : "Ready"}</p>
        </div>
        {/* The three numbers a runner glances at, in one row, as on the watch. */}
        <dl className={styles.metrics}>
          <div>
            <dt>Distance</dt>
            <dd>
              <span className={styles.value}>{number(km)}</span>
              <span className={styles.unit}>km</span>
            </dd>
          </div>
          <div>
            <dt>Avg pace</dt>
            <dd>
              <span className={styles.value}>{km ? clock(average) : "–"}</span>
              <span className={styles.unit}>/km</span>
            </dd>
          </div>
          <div>
            <dt>Last km</dt>
            <dd>
              <span className={styles.value}>{last ? clock(last.ms) : "–"}</span>
              <span className={styles.unit}>/km</span>
            </dd>
            <dd className={styles.note} data-slower={gap < 0 && km >= 2 ? "" : undefined}>{lastNote}</dd>
          </div>
        </dl>
        {!finished && (
          <div className={styles.controls}>
            <div className={styles.control}>
              <IconButton className={styles.round} variant="floating" size="lg" icon={icon(LAP)} aria-label="Lap" disabled={!running} onClick={lap} />
              <span aria-hidden="true">Lap</span>
            </div>
            <div className={styles.control}>
              <IconButton className={styles.main} variant="solid" size="lg" icon={icon(running ? PAUSE : PLAY)} aria-label={action} onClick={toggle} />
              <span aria-hidden="true">{action}</span>
            </div>
            <div className={styles.control}>
              <IconButton
                className={styles.round}
                variant="floating"
                size="lg"
                icon={icon(STOP)}
                aria-label="Finish run"
                disabled={!started}
                onClick={finish}
              />
              <span aria-hidden="true">Finish</span>
            </div>
          </div>
        )}
      </section>

      <div className={styles.aside} ref={asideRef}>
        {/* Always on the page, never display:none: a live region that appears with its text is not announced. */}
        <div role="status" className={styles.status}>
          {finished && (
            <Callout tone={km === 0 ? "info" : "success"} title={km === 0 ? "Run ended" : "Run saved"}>
              {km === 0
                ? `Ended at ${clock(banked)}, before the first kilometer, so it does not count toward the week.`
                : `${number(km)} km in ${clock(banked)}, ${clock(average)} per kilometer. ${number(week)} of ${WEEK_GOAL} km this week.`}
            </Callout>
          )}
        </div>
        {finished && (
          <Button block variant="primary" onClick={again} data-again="">
            Start another run
          </Button>
        )}

        <Card className={styles.card}>
          <div className={styles.weekHead}>
            <h2 className={styles.cardTitle}>Target pace</h2>
            {last && <Badge tone={zone === "in" ? "success" : "warn"}>{zone === "in" ? "Last km in zone" : zone === "fast" ? "Last km too fast" : "Last km too slow"}</Badge>}
          </div>
          <p className={styles.zone}>
            <span className={styles.weekValue}>{`${clock(ZONE.fast)}–${clock(ZONE.slow)}`}</span>
            {" /km"}
          </p>
          <p className={styles.muted}>Easy means you can still talk. Hold back on the first kilometers.</p>
        </Card>

        <Card className={styles.card}>
          <h2 className={styles.cardTitle}>Splits</h2>
          {km === 0 ? (
            <p className={styles.muted}>Press Lap at each kilometer marker. Every kilometer shows up here with its pace.</p>
          ) : (
            <ol className={styles.splits} aria-label="Splits">
              {splits.map((item) => {
                const best = km > 1 && item.ms === fastest;
                return (
                  <li key={item.km} data-fastest={best ? "" : undefined}>
                    <span className={styles.splitKm}>{`Km ${item.km}`}</span>
                    <span className={styles.track} aria-hidden="true">
                      <span className={styles.bar} style={{ inlineSize: `${width(item.ms)}%` }} />
                    </span>
                    <span className={styles.splitPace}>{clock(item.ms)}</span>
                    {best && <span className={styles.srOnly}>, fastest</span>}
                  </li>
                );
              })}
            </ol>
          )}
        </Card>

        {/* Progress toward a distance, not a score: a bar, which reads the same in any color. */}
        <Card className={styles.card}>
          <div className={styles.weekHead}>
            <h2 className={styles.cardTitle}>This week</h2>
            <p className={styles.weekKm}>
              <span className={styles.weekValue}>{number(week)}</span>
              {` of ${WEEK_GOAL} km`}
            </p>
          </div>
          <ProgressBar value={Math.min(100, Math.round((week / WEEK_GOAL) * 100))} aria-label={`Weekly goal: ${number(week)} of ${WEEK_GOAL} km`} />
          <p className={styles.muted}>{week >= WEEK_GOAL ? "Goal reached this week." : `To go: ${number(WEEK_GOAL - week)} km`}</p>
        </Card>
      </div>
    </div>
  );
}
