"use client";
import { useState } from "react";
import {
  Badge,
  Button,
  Chip,
  ChipGroup,
  EmptyState,
  EntityCard,
  PageHeader,
  ProgressBar,
  Skeleton,
} from "../index";
import {
  course,
  currentAtStart,
  doneAtStart,
  duration,
  lessons,
  otherCourses,
  useMoney,
} from "./courseData";
import { SchoolBar } from "./SchoolBar";
import styles from "./ELearningBlocks.module.css";

// Home of an online school for a student: the lesson to resume up front, the courses in progress
// with how much is left, and the catalog filtered by topic. The loading and empty states come from
// `state`; the template shows a student with three courses under way.
export type MyCoursesState = "courses" | "loading" | "empty";
type Topic = "all" | "crafts" | "cooking" | "art" | "home";
const play = (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M8 5.5v13l11-6.5z" />
  </svg>
);

export function MyCoursesBlock({
  state = "courses",
}: {
  state?: MyCoursesState;
}) {
  const money = useMoney();
  const [topic, setTopic] = useState<Topic>("all");
  const [opened, setOpened] = useState<string | null>(null);
  const current = lessons.find((lesson) => lesson.id === currentAtStart)!;
  const position =
    lessons.findIndex((lesson) => lesson.id === currentAtStart) + 1;
  const percent = Math.round((doneAtStart.length / lessons.length) * 100);
  const enrolled = [
    {
      id: course.id,
      title: course.title,
      teacher: "Helena Duarte",
      cover: course.cover,
      lessons: lessons.length,
      done: doneAtStart.length,
    },
    ...otherCourses.filter((item) => item.done > 0),
  ];
  const catalog = otherCourses.filter(
    (item) => item.done === 0 && (topic === "all" || item.topic === topic),
  );
  return (
    <div className={styles.shell}>
      <SchoolBar current="courses" />
      <div className={styles.page}>
        <PageHeader
          className={styles.header}
          eyebrow="Hi, Lia"
          title="My courses"
        />
        {state === "loading" && (
          <div
            className={styles.stack}
            role="status"
            aria-busy="true"
            aria-label="Loading your courses"
          >
            <Skeleton height={280} />
            <Skeleton height={24} width="30%" />
            <div className={styles.cards}>
              {[0, 1, 2].map((n) => (
                <Skeleton key={n} height={220} />
              ))}
            </div>
          </div>
        )}
        {state === "empty" && (
          <EmptyState
            title="No course yet"
            message="Courses you join show up here, with the lesson where you stopped."
            action={<Button variant="primary">Explore courses</Button>}
          />
        )}
        {state === "courses" && (
          <>
            <section className={styles.resume} aria-labelledby="resume-title">
              <div className={styles.resumeMedia}>
                <img src={current.photo} alt="" />
                <span
                  className={styles.resumeSeen}
                  style={{ inlineSize: "35%" }}
                />
              </div>
              <div className={styles.resumeBody}>
                <Badge tone="info">Continue where you stopped</Badge>
                <p className={styles.eyebrow}>{course.title}</p>
                <h2 id="resume-title" className={styles.resumeTitle}>
                  {current.title}
                </h2>
                <p
                  className={styles.meta}
                >{`Module 2 · Lesson ${position} of ${lessons.length} · ${current.minutes - 8} min left`}</p>
                <ProgressBar
                  label="Course progress"
                  value={percent}
                  showValue
                />
                <div className={styles.row}>
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => setOpened(current.title)}
                  >
                    {play}
                    Resume lesson
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => setOpened(course.title)}
                  >
                    Course page
                  </Button>
                </div>
              </div>
            </section>

            <section
              className={styles.section}
              aria-labelledby="progress-title"
            >
              <h2 id="progress-title" className={styles.sectionTitle}>
                In progress
              </h2>
              <ul className={styles.cards}>
                {enrolled.map((item) => {
                  const value = Math.round((item.done / item.lessons) * 100);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={styles.progressCard}
                        onClick={() => setOpened(item.title)}
                      >
                        <img src={item.cover} alt="" />
                        <span className={styles.progressBody}>
                          <span className={styles.cardTitle}>{item.title}</span>
                          <span className={styles.meta}>{item.teacher}</span>
                          <ProgressBar
                            aria-label={`${item.title} progress`}
                            size="sm"
                            value={value}
                          />
                          <span
                            className={styles.meta}
                          >{`${item.done} of ${item.lessons} lessons · ${value}%`}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className={styles.section} aria-labelledby="explore-title">
              <div className={styles.sectionHead}>
                <h2 id="explore-title" className={styles.sectionTitle}>
                  Explore the school
                </h2>
                <ChipGroup
                  className={styles.topics}
                  label="Topic"
                  hideLabel
                  value={topic}
                  onChange={(next) => setTopic(next as Topic)}
                >
                  <Chip value="all">All</Chip>
                  <Chip value="crafts">Crafts</Chip>
                  <Chip value="cooking">Cooking</Chip>
                  <Chip value="art">Art</Chip>
                  <Chip value="home">Home</Chip>
                </ChipGroup>
              </div>
              {catalog.length === 0 ? (
                <EmptyState
                  title="Nothing new in this topic"
                  message="You already joined every course here."
                  action={
                    <Button onClick={() => setTopic("all")}>
                      See all topics
                    </Button>
                  }
                />
              ) : (
                <ul className={styles.catalog}>
                  {catalog.map((item) => (
                    <li key={item.id}>
                      <EntityCard
                        image={item.cover}
                        title={item.title}
                        subtitle={item.teacher}
                        rating={{ value: item.rating, count: item.reviews }}
                        meta={`${item.lessons} lessons · ${duration(item.lessons * 17)}`}
                        price={money(item.price)}
                        actions={[
                          {
                            label: "See course",
                            onClick: () => setOpened(item.title),
                          },
                        ]}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <p className={styles.srOnly} role="status">
              {opened ? `Opening ${opened}` : ""}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
