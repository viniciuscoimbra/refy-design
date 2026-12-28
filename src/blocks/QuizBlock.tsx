"use client";
import { useState } from "react";
import {
  Badge,
  Button,
  ChoiceCard,
  ChoiceCardGroup,
  EmptyState,
  ProgressBar,
  StickyFooter,
} from "../index";
import styles from "./EducationBlocks.module.css";
import { photos } from "./photos";

// One exercise at a time: read the situation, choose, check, read whether it was right and continue.
// The questions are invented. Check waits for an answer; after it, the options themselves show the
// right one and the one chosen (the choice is locked, not disabled, so it keeps its color), and the bar at the bottom says right or wrong with the answer.
// A question may bring a photo of the scene; it fills the space between the question and the answers.
// Without one, the question and the answers stay together.
const questions = [
  {
    id: "q1",
    situation: "At a café, you want to pay.",
    photo: { src: photos.shopMug, alt: "A white mug on a café table", credit: "Photo: NordWood Themes, Unsplash" },
    title: "How do you ask for the bill?",
    options: ["The bill, please", "Good morning", "Where is the station?"],
    answer: "The bill, please",
  },
  {
    id: "q2",
    situation: "You read the board behind the counter.",
    title: "Which word means a cup of coffee with milk?",
    options: ["Latte", "Menu", "Receipt"],
    answer: "Latte",
  },
  {
    id: "q3",
    situation: "You walk into a shop in the morning.",
    title: "What do you say when you arrive?",
    options: ["See you later", "Hello", "Thank you"],
    answer: "Hello",
  },
];

export function QuizBlock() {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const [checked, setChecked] = useState(false);
  const [right, setRight] = useState(0);
  const question = questions[index];
  const correct = choice === question?.answer;

  if (!question)
    return (
      <div className={styles.page}>
        <ProgressBar label="Exercise progress" value={100} showValue />
        <EmptyState
          title="Exercise done"
          message={`You got ${right} of ${questions.length} right.`}
          action={
            <Button
              variant="primary"
              onClick={() => {
                setIndex(0);
                setRight(0);
              }}
            >
              Do it again
            </Button>
          }
        />
      </div>
    );

  return (
    <div className={styles.quiz}>
      <div className={styles.quizBody}>
        <ProgressBar
          label={`Question ${index + 1} of ${questions.length}`}
          value={(index / questions.length) * 100}
        />
        <div className={styles.quizMain} data-photo={question.photo ? "" : undefined}>
          <div className={styles.question}>
            <p className={styles.situation}>{question.situation}</p>
            <h2 className={styles.prompt}>{question.title}</h2>
          </div>
          {/* An empty list, not "": the group reads "" as a choice and takes every card out of the Tab order. */}
          {question.photo && (
            <figure className={styles.scene}>
              <img src={question.photo.src} alt={question.photo.alt} />
              <figcaption>{question.photo.credit}</figcaption>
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
                  {correct ? "Well done." : `Answer: ${question.answer}`}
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
            }}
          >
            Check
          </Button>
        )}
      </StickyFooter>
    </div>
  );
}
