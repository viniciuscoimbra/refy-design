"use client";
import { useState } from "react";
import { Badge, Button, ProgressBar, Prose, Tabs, Video } from "../index";
import {
  course,
  currentAtStart,
  doneAtStart,
  lessons,
  modules,
} from "./courseData";
import { media } from "./media";
import { SchoolBar } from "./SchoolBar";
import styles from "./ELearningBlocks.module.css";

// The student area of a course: the lesson video large, the modules and lessons beside it with
// the current one marked, the next lesson, the materials and the progress. Finishing a lesson
// marks it done and opens the next one; any lesson can be opened from the list.
const check = (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m5 12 5 5 9-10" />
  </svg>
);
const file = (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
  </svg>
);
const back = (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m15 18-6-6 6-6" />
  </svg>
);
const materials = [
  { name: "Wall thickness guide", size: "PDF · 1.2 MB" },
  { name: "Clay and water ratios", size: "PDF · 380 KB" },
];

export function ClassroomBlock() {
  const [done, setDone] = useState<string[]>(doneAtStart);
  const [current, setCurrent] = useState(currentAtStart);
  const [tab, setTab] = useState("overview");
  const index = lessons.findIndex((lesson) => lesson.id === current);
  const lesson = lessons[index];
  const next = lessons[index + 1];
  // The lesson the student stopped in keeps the minutes already watched (14 of 22 left, as on My courses).
  const seen =
    lesson.id === currentAtStart && !done.includes(lesson.id) ? 8 : 0;
  const percent = Math.round((done.length / lessons.length) * 100);
  const finish = () => {
    setDone((list) => (list.includes(lesson.id) ? list : [...list, lesson.id]));
    if (next) setCurrent(next.id);
  };
  return (
    <div className={styles.shell}>
      <SchoolBar current="courses" />
      <div className={`${styles.page} ${styles.classroom}`}>
        <div className={styles.classMain}>
          <Button className={styles.back} variant="ghost">
            {back}
            Back to course page
          </Button>
          <div className={styles.classPlayer}>
            <Video
              className={styles.classVideo}
              key={lesson.id}
              src={media.gradient}
              poster={lesson.photo}
              title={`${course.title}: ${lesson.title}`}
            />
            {seen > 0 ? (
              <>
                <span
                  className={styles.classLength}
                >{`Resume from ${seen}:00 · ${lesson.minutes}:00`}</span>
                <span
                  className={styles.classSeen}
                  style={{ inlineSize: `${(seen / lesson.minutes) * 100}%` }}
                  aria-hidden="true"
                />
              </>
            ) : (
              <span
                className={styles.classLength}
                aria-hidden="true"
              >{`${lesson.minutes}:00`}</span>
            )}
          </div>
          <div className={styles.classHead}>
            <div className={styles.stack}>
              <p
                className={styles.eyebrow}
              >{`${lesson.module.title} · Lesson ${index + 1} of ${lessons.length}`}</p>
              <h1 className={styles.classTitle}>{lesson.title}</h1>
            </div>
            <Button
              variant={done.includes(lesson.id) ? "secondary" : "primary"}
              size="lg"
              onClick={finish}
            >
              {next ? "Finish and go to next" : "Finish the course"}
            </Button>
          </div>
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              {
                id: "overview",
                label: "Overview",
                content: (
                  <div className={styles.stack}>
                    <Prose className={styles.text}>
                      <p>
                        {lesson.about}
                      </p>
                    </Prose>
                    {next && (
                      <button
                        type="button"
                        className={styles.nextLesson}
                        onClick={() => setCurrent(next.id)}
                      >
                        <img src={next.photo} alt="" />
                        <span className={styles.stack}>
                          <span className={styles.meta}>Next lesson</span>
                          <span className={styles.cardTitle}>{next.title}</span>
                          <span
                            className={styles.meta}
                          >{`${next.minutes} min`}</span>
                        </span>
                      </button>
                    )}
                  </div>
                ),
              },
              {
                id: "materials",
                label: `Materials (${materials.length})`,
                content: (
                  <ul className={styles.materials}>
                    {materials.map((item) => (
                      <li key={item.name}>
                        <span className={styles.materialIcon}>{file}</span>
                        <span className={styles.stack}>
                          <span className={styles.cardTitle}>{item.name}</span>
                          <span className={styles.meta}>{item.size}</span>
                        </span>
                        <Button variant="secondary" className={styles.download}>
                          Download
                        </Button>
                      </li>
                    ))}
                  </ul>
                ),
              },
            ]}
          />
        </div>

        <aside className={styles.classSide} aria-label="Course content">
          <div className={styles.classProgress}>
            <p className={styles.cardTitle}>{course.title}</p>
            <ProgressBar
              label={`${done.length} of ${lessons.length} lessons`}
              value={percent}
              showValue
            />
          </div>
          {modules.map((module, moduleIndex) => {
            const finished = module.lessons.filter((item) =>
              done.includes(item.id),
            ).length;
            return (
              <section
                key={module.id}
                className={styles.classModule}
                aria-labelledby={`mod-${module.id}`}
              >
                <h2 id={`mod-${module.id}`} className={styles.classModuleTitle}>
                  <span>{`${moduleIndex + 1}. ${module.title}`}</span>
                  <span
                    className={styles.meta}
                  >{`${finished}/${module.lessons.length}`}</span>
                </h2>
                <ol className={styles.classLessons}>
                  {module.lessons.map((item) => {
                    const isDone = done.includes(item.id);
                    const isCurrent = item.id === current;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={styles.classLesson}
                          aria-current={isCurrent ? "step" : undefined}
                          data-done={isDone || undefined}
                          onClick={() => setCurrent(item.id)}
                        >
                          <span className={styles.lessonMark}>
                            {isDone ? check : null}
                          </span>
                          <span className={styles.lessonName}>
                            {item.title}
                            {isDone && (
                              <span className={styles.srOnly}>, done</span>
                            )}
                          </span>
                          {isCurrent ? (
                            <Badge tone="info">Now</Badge>
                          ) : (
                            <span
                              className={styles.meta}
                            >{`${item.minutes} min`}</span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </aside>
      </div>
    </div>
  );
}
