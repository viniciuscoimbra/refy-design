"use client";
import { useEffect, useRef, useState } from "react";
import {
  Badge,
  Button,
  ChoiceCard,
  ChoiceCardGroup,
  ProgressBar,
  StickyFooter,
} from "../index";
import styles from "./EducationBlocks.module.css";
import { photos } from "./photos";

// The quiz at the end of a module of the ceramics course: one question at a time, with the photo
// of the step it asks about. Check waits for an answer; after it, the options themselves show the
// right one and the one chosen (the choice is locked, not disabled, so it keeps its color), and the
// bar at the bottom says right or wrong with the reason. The questions follow the course lessons.
const questions = [
  {
    id: "q1",
    situation: "The clay wobbles under your hands as the wheel turns.",
    photo: { src: photos.lessonCenter, alt: "A hand pressing clay flat on a turning wheel", focus: "50% 15%" },
    title: "What is missing?",
    options: ["Centering the clay", "More water on the wheel", "A faster wheel"],
    answer: "Centering the clay",
    lesson: "Centering",
    why: "Off-center clay wobbles at any speed. Press it into a cone and down again until it runs still under your hands.",
  },
  {
    id: "q2",
    situation: "You open the clay and start pulling the walls.",
    photo: { src: photos.lessonWalls, alt: "Clay-covered fingers pulling up a tall wall on the wheel" },
    title: "How thick should the base of the wall be?",
    options: ["About a little finger", "As thin as a coin", "As thick as your hand"],
    answer: "About a little finger",
    lesson: "Opening and pulling the walls",
    why: "The base carries the weight of the wall. Thinner than a finger, it sags when you pull the rim.",
  },
  {
    id: "q3",
    situation: "The bowl dried overnight and feels like cheese when you press it.",
    photo: { src: photos.lessonTrim, alt: "A trimming tool shaving the base of a clay bowl" },
    title: "What is the next step?",
    options: ["Trim the foot ring", "Glaze it", "Put it in the kiln"],
    answer: "Trim the foot ring",
    lesson: "Leather hard: when to trim",
    why: "Leather hard is the moment to trim: soft enough to cut, firm enough to hold its shape.",
  },
];

export function QuizBlock() {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const [checked, setChecked] = useState(false);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const doneTitle = useRef<HTMLHeadingElement>(null);
  const question = questions[index];
  const correct = choice === question?.answer;
  // At the end the focus goes to the result, so a screen reader reads it instead of losing the place.
  useEffect(() => {
    if (!question) doneTitle.current?.focus();
  }, [question]);

  const top = (
    <div className={styles.quizTopRow}>
      <p className={styles.quizCourse}>Ceramics from scratch · Module 2 quiz</p>
      <Button variant="ghost" className={styles.leave}>Leave quiz</Button>
    </div>
  );

  // The end says what was missed and where to review it, then moves on to the next module: a lone
  // "do it again" in an empty-state frame left the person with nowhere to go.
  if (!question)
    return (
      <div className={styles.quiz}>
        <div className={styles.quizBody}>
          <div className={styles.quizTop}>
            {top}
            <ProgressBar label={`${questions.length} of ${questions.length} questions`} value={100} />
          </div>
          <section className={styles.quizDone} aria-labelledby="quiz-done-title">
            <h2 id="quiz-done-title" ref={doneTitle} tabIndex={-1} className={styles.prompt}>Module 2 quiz done</h2>
            <p className={styles.situation}>{`You got ${right} of ${questions.length} right.`}</p>
            {missed.length > 0 && (
              <ul className={styles.review}>
                {questions
                  .filter((q) => missed.includes(q.id))
                  .map((q) => (
                    <li key={q.id}>
                      <span className={styles.reviewQuestion}>{q.title}</span>
                      <span className={styles.reviewAnswer}>{`Answer: ${q.answer}`}</span>
                      <Button variant="link" className={styles.reviewLink}>{`Review the lesson “${q.lesson}”`}</Button>
                    </li>
                  ))}
              </ul>
            )}
            <div className={styles.doneActions}>
              <Button variant="primary" size="lg" className={styles.doneAction}>Go to module 3</Button>
              <Button
                variant="secondary"
                size="lg"
                className={styles.doneAction}
                onClick={() => {
                  setIndex(0);
                  setRight(0);
                  setMissed([]);
                }}
              >
                Do it again
              </Button>
            </div>
          </section>
        </div>
      </div>
    );

  return (
    <div className={styles.quiz}>
      <div className={styles.quizBody}>
        <div className={styles.quizTop}>
          {top}
          <ProgressBar
            label={`Question ${index + 1} of ${questions.length}`}
            value={((index + 1) / questions.length) * 100}
          />
        </div>
        <div className={styles.quizMain} data-photo={question.photo ? "" : undefined}>
          <div className={styles.question}>
            <p className={styles.situation}>{question.situation}</p>
            <h2 className={styles.prompt}>{question.title}</h2>
          </div>
          {/* An empty list, not "": the group reads "" as a choice and takes every card out of the Tab order. */}
          {question.photo && (
            <figure className={styles.scene}>
              <img src={question.photo.src} alt={question.photo.alt} style={{ objectPosition: question.photo.focus }} />
            </figure>
          )}
          <ChoiceCardGroup
            key={question.id}
            label="Choose an answer"
            value={choice || []}
            onChange={(value) => {
              if (!checked) setChoice(String(value));
            }}
            columns={1}
          >
            {question.options.map((option) => {
              const isAnswer = checked && option === question.answer;
              const isWrong = checked && option === choice && !correct;
              return (
                <ChoiceCard
                  key={option}
                  value={option}
                  className={
                    isAnswer
                      ? `${styles.option} ${styles.optionRight}`
                      : isWrong
                        ? `${styles.option} ${styles.optionWrong}`
                        : styles.option
                  }
                  title={<span className={styles.optionText}>{option}</span>}
                  meta={
                    isAnswer ? (
                      <Badge tone="success">Right answer</Badge>
                    ) : isWrong ? (
                      <Badge tone="danger">Your answer</Badge>
                    ) : undefined
                  }
                />
              );
            })}
          </ChoiceCardGroup>
        </div>
      </div>
      <StickyFooter
        className={styles.quizFooter}
        data-result={checked ? (correct ? "right" : "wrong") : undefined}
        start={
          <div role="status" className={styles.result}>
            {checked && (
              <>
                <strong>{correct ? "Right" : "Not quite"}</strong>
                <span>
                  {question.why}
                </span>
              </>
            )}
          </div>
        }
      >
        {checked ? (
          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              setIndex(index + 1);
              setChoice("");
              setChecked(false);
            }}
          >
            Continue
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            disabled={!choice}
            onClick={() => {
              setChecked(true);
              if (correct) setRight(right + 1);
              else setMissed([...missed, question.id]);
            }}
          >
            Check
          </Button>
        )}
      </StickyFooter>
    </div>
  );
}
