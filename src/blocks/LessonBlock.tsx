"use client";
import { useRef, useState } from "react";
import { Avatar, Button, IconButton, ProgressBar } from "../index";
import { photos } from "./photos";
import styles from "./LessonBlock.module.css";

// One exercise of a language lesson: the sentence is said by a person, the answer is built by
// tapping words, and the check tells right or wrong in a bar across the bottom. The course is
// Italian, so the sentence stays in Italian in every language of the page; the words are yours.
const SENTENCE = "Un tavolo per due, per favore.";
const ANSWER = ["A", "table", "for", "two", "please"];
const BANK = ["two", "window", "please", "A", "three", "table", "for", "the"];
const HINTS = [
  { word: "tavolo", meaning: "table" },
  { word: "per due", meaning: "for two" },
  { word: "per favore", meaning: "please" },
];

const icon = (d: string, fill = false) => (
  <svg viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const SPEAKER = "M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11";

export function LessonBlock() {
  // Bank positions already placed in the answer, in the order they were tapped.
  const [picked, setPicked] = useState<number[]>([3, 5, 6]);
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  const [notice, setNotice] = useState("");
  const answer = picked.map((index) => BANK[index]);
  const right = answer.join(" ") === ANSWER.join(" ");

  // A word placed or taken back leaves the screen with focus on it, and focus fell to the page: it goes
  // to the next word in the bank, or to the neighbor in the answer.
  const page = useRef<HTMLDivElement>(null);
  const focusLater = (selector: string, fallback = "[data-bank]") =>
    requestAnimationFrame(() => (page.current?.querySelector<HTMLElement>(selector) ?? page.current?.querySelector<HTMLElement>(fallback))?.focus());
  const toggle = (index: number) => {
    setResult(null);
    const position = picked.indexOf(index);
    if (position >= 0) {
      setPicked(picked.filter((item) => item !== index));
      focusLater(`[data-answer="${Math.max(0, position - 1)}"]`);
    } else {
      setPicked([...picked, index]);
      const next = BANK.findIndex((_, i) => i > index && !picked.includes(i));
      focusLater(`[data-bank="${next}"]`);
    }
  };
  // Words in place, from the start: "Try again" keeps them and takes back the rest.
  const goodPrefix = picked.findIndex((index, position) => BANK[index] !== ANSWER[position]);
  const kept = goodPrefix < 0 ? picked : picked.slice(0, goodPrefix);
  const proceed = () => {
    if (!result) {
      setResult(right ? "right" : "wrong");
      return;
    }
    setPicked(result === "wrong" ? kept : []);
    setResult(null);
    focusLater("[data-bank]");
  };

  return (
    <div ref={page} className={styles.page} data-result={result ?? undefined}>
      <header className={styles.top}>
        <IconButton aria-label="Leave the lesson" variant="ghost" icon={icon("M6 6l12 12M18 6L6 18")} onClick={() => setNotice("Leaving the lesson asks first in your app.")} />
        <div className={styles.progress}>
          <ProgressBar value={60} aria-label="Lesson progress" />
        </div>
        <span className={styles.step} aria-label="Exercise 6 of 10">
          6/10
        </span>
      </header>

      <div className={styles.body}>
        <section className={styles.exercise} aria-labelledby="lesson-prompt">
          <h1 id="lesson-prompt" className={styles.prompt}>
            Write this in your language
          </h1>
          <div className={styles.speaker}>
            <Avatar src={photos.personAna} alt="Ana" size="lg" />
            <p className={styles.bubble} lang="it">
              <IconButton aria-label="Listen" variant="ghost" icon={icon(SPEAKER)} onClick={() => setNotice("The sentence plays here in your app.")} />
              {SENTENCE}
            </p>
          </div>

          <div className={styles.answer} aria-label="Your answer" role="group">
            {picked.map((index, position) => {
              const wrong = result === "wrong" && BANK[index] !== ANSWER[position];
              return (
                <Button
                  key={index}
                  variant="secondary"
                  className={styles.tile}
                  data-answer={position}
                  data-wrong={wrong || undefined}
                  aria-label={wrong ? `${BANK[index]}, wrong place` : undefined}
                  onClick={() => toggle(index)}
                >
                  {BANK[index]}
                </Button>
              );
            })}
          </div>
          <div className={styles.bank} aria-label="Words" role="group">
            {BANK.map((word, index) =>
              picked.includes(index) ? (
                <span key={index} className={styles.slot} aria-hidden="true">
                  {word}
                </span>
              ) : (
                <Button key={index} variant="secondary" className={styles.tile} data-bank={index} onClick={() => toggle(index)}>
                  {word}
                </Button>
              ),
            )}
          </div>
        </section>

        <aside className={styles.hints} aria-labelledby="lesson-hints">
          <h2 id="lesson-hints" className={styles.hintsTitle}>
            Words in this sentence
          </h2>
          <dl className={styles.hintList}>
            {HINTS.map((hint) => (
              <div key={hint.word}>
                <dt lang="it">{hint.word}</dt>
                <dd>{hint.meaning}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      <footer className={styles.footer}>
        <p className={styles.verdict} role="status">
          {result === "right" ? "Nicely done!" : result === "wrong" ? `Not quite. Answer: ${ANSWER.join(" ")}` : notice}
        </p>
        <Button variant="primary" size="lg" disabled={!answer.length} onClick={proceed}>
          {result === "wrong" ? "Try again" : result ? "Continue" : "Check"}
        </Button>
      </footer>
    </div>
  );
}
