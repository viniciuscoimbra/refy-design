"use client";
import { useState } from "react";
import { Avatar, Badge, IconButton, PageHeader, ProgressBar, Segmented, ToastRegion, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./ChallengeBlock.module.css";

// Ranking of a group challenge in a fitness app: six people, 100 km in December. The top three stand
// on a podium, the rest follow in a list, and your row is marked wherever it falls. Distance and
// active days rank the same people differently. Cheering someone is a toggle with a confirmation next
// to the list. People and numbers are invented; "today" is 28 December, so three days are left.

type Metric = "distance" | "days";
interface Person {
  id: string;
  name: string;
  photo: string;
  km: number;
  days: number;
  you?: boolean;
}
const people: Person[] = [
  { id: "dora", name: "Dora", photo: photos.personDora, km: 118.2, days: 20 },
  { id: "rafael", name: "Rafael", photo: photos.personRafael, km: 96.5, days: 18 },
  { id: "ana", name: "Ana", photo: photos.personAna, km: 82.4, days: 21, you: true },
  { id: "elias", name: "Elias", photo: photos.personElias, km: 71, days: 15 },
  { id: "iris", name: "Iris", photo: photos.personIris, km: 64.3, days: 23 },
  { id: "lia", name: "Lia", photo: photos.personLia, km: 40.8, days: 9 },
];
const GOAL_KM = 100;
const DAYS_LEFT = 3;
const thumb = "M7 10v10H4V10h3zM9 20h8.5a2 2 0 0 0 2-1.6l1.2-6A2 2 0 0 0 18.7 10H14l.8-4a1.8 1.8 0 0 0-3.4-1L9 10v10z";

export function ChallengeBlock() {
  const locale = useLocale();
  const km = (value: number) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)} km`;
  const [metric, setMetric] = useState<Metric>("distance");
  const [cheered, setCheered] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const ranked = [...people].sort((a, b) => (metric === "distance" ? b.km - a.km : b.days - a.days));
  const value = (person: Person) => (metric === "distance" ? km(person.km) : person.days === 1 ? "1 active day" : `${person.days} active days`);
  const you = people.find((person) => person.you)!;
  const yourRank = ranked.indexOf(you) + 1;
  const left = Math.max(0, GOAL_KM - you.km);
  const ordinal = (rank: number) => ["1st", "2nd", "3rd", "4th", "5th", "6th"][rank - 1];

  const cheer = (person: Person) => {
    const on = cheered.includes(person.id);
    setCheered((list) => (on ? list.filter((id) => id !== person.id) : [...list, person.id]));
    setNotice(on ? `Cheer for ${person.name} taken back` : `You cheered ${person.name}`);
  };
  const cheerButton = (person: Person) =>
    person.you ? null : (
      <IconButton
        className={styles.cheer}
        variant="ghost"
        icon={
          <svg viewBox="0 0 24 24" width="20" height="20" fill={cheered.includes(person.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d={thumb} />
          </svg>
        }
        aria-label={`Cheer ${person.name}`}
        aria-pressed={cheered.includes(person.id)}
        onClick={() => cheer(person)}
      />
    );
  const podium = [ranked[1], ranked[0], ranked[2]];

  return (
    <div className={styles.page}>
      <PageHeader className={styles.header} eyebrow="December challenge" title="100 km in December" lead={`${DAYS_LEFT} days left · 6 people`} />

      <section className={styles.mine} aria-labelledby="mine-title">
        <div className={styles.mineHead}>
          <Avatar size="md" src={you.photo} alt="" />
          <div>
            <h2 id="mine-title" className={styles.mineTitle}>{metric === "distance" ? `You are ${ordinal(yourRank)} in distance` : `You are ${ordinal(yourRank)} in active days`}</h2>
            <p className={styles.mineMeta}>{`${you.days} active days so far`}</p>
          </div>
        </div>
        <ProgressBar value={Math.round((you.km / GOAL_KM) * 100)} label={`${km(you.km)} of ${GOAL_KM} km`} />
        <p className={styles.mineMeta}>
          {left > 0 ? `${km(left)} to go, about ${km(left / DAYS_LEFT)} a day until the 31st.` : "Goal reached."}
        </p>
      </section>

      <section className={styles.board} aria-labelledby="board-title">
        <div className={styles.boardHead}>
          <h2 id="board-title" className={styles.boardTitle}>Ranking</h2>
          <Segmented
            label="Rank by"
            value={metric}
            onChange={(next) => setMetric(next as Metric)}
            options={[
              { value: "distance", label: "Distance" },
              { value: "days", label: "Active days" },
            ]}
          />
        </div>

        <ol className={styles.podium} aria-label="Top three">
          {podium.map((person) => {
            const rank = ranked.indexOf(person) + 1;
            return (
              <li key={person.id} className={styles.step} data-rank={rank} data-you={person.you ? "" : undefined}>
                <span className={styles.face}>
                  <Avatar size="xl" src={person.photo} alt="" />
                </span>
                <span className={styles.stepName}>
                  <span className={styles.srOnly}>{`${ordinal(rank)}, `}</span>
                  {person.you ? "You" : person.name}
                </span>
                <span className={styles.stepValue}>{value(person)}</span>
                {metric === "distance" && person.km >= GOAL_KM && <Badge tone="success">Goal reached</Badge>}
                {cheerButton(person)}
                <span className={styles.block} aria-hidden="true">{rank}</span>
              </li>
            );
          })}
        </ol>

        <ol className={styles.list} start={4} aria-label="Everyone else">
          {ranked.slice(3).map((person, position) => (
            <li key={person.id} className={styles.row} data-you={person.you ? "" : undefined}>
              <span className={styles.rank}>{position + 4}</span>
              <Avatar size="md" src={person.photo} alt="" />
              <span className={styles.rowName}>
                {person.you ? "You" : person.name}
              </span>
              <span className={styles.rowValue}>{value(person)}</span>
              {cheerButton(person) ?? <span className={styles.cheerSpace} />}
            </li>
          ))}
        </ol>
        <ToastRegion toasts={notice ? [{ id: notice, title: notice }] : []} onDismiss={() => setNotice("")} />
      </section>
    </div>
  );
}
