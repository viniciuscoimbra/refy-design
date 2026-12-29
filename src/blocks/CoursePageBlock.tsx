"use client";
import { useState } from "react";
import { Accordion, Avatar, Badge, Button, PageHeader, Rating, StickyFooter } from "../index";
import { course, courseMinutes, duration, lessons, modules, teacher, useCount, useMoney } from "./courseData";
import styles from "./ELearningBlocks.module.css";

// Sales page of one course: the cover with the trailer, who teaches, the rating, what you will
// learn and the lessons by module, with the free previews marked. On a wide screen the price and
// the buy button stay in a card beside the content; on a phone they sit in the bottom bar.
const play = <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>;
const check = <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>;

const smallPlay = <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>;

export function CoursePageBlock() {
  const money = useMoney();
  const count = useCount();
  const [bought, setBought] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const off = Math.round((1 - course.price / course.was) * 100);
  const buy = (
    <Button variant="primary" size="lg" onClick={() => setBought(true)} disabled={bought}>
      {bought ? "In your courses" : "Buy course"}
    </Button>
  );
  return (
    <div className={`${styles.page} ${styles.salesPage}`}>
      <div className={styles.salesMain}>
        <PageHeader className={`${styles.header} ${styles.salesHeader}`} eyebrow="Crafts · Ceramics" title={course.title} lead={course.subtitle} />
        <div className={styles.row}>
          <Rating className={styles.salesRating} label="Course rating" value={course.rating} readOnly showValue count={course.reviews} size="md" />
          <span className={styles.salesMeta}>{`${count(course.students)} students · Updated ${course.updated}`}</span>
        </div>
        <button type="button" className={styles.trailer} onClick={() => setPreview("Course trailer")}>
          <img src={course.cover} alt="" />
          <span className={styles.trailerPlay}>{play}</span>
          <span className={styles.trailerLabel}>Watch the trailer · 2 min</span>
        </button>
        {/* On a phone the price, the payments and the refund sit under the trailer, as in the apps;
            the bar at the bottom keeps Buy in reach while the page scrolls. */}
        <div className={styles.buyInline}>
          <div className={styles.priceRow}>
            <span className={styles.price}>{money(course.price)}</span>
            <s className={styles.was} aria-label={`Was ${money(course.was)}`}>{money(course.was)}</s>
            <Badge tone="success">{`${off}% off`}</Badge>
          </div>
          <p className={styles.meta}>Or 6 payments of {money(course.price / 6, true)} with no interest · 7 days to ask for your money back</p>
          <ul className={styles.includes}>
            {course.includes.map((item) => (
              <li key={item}>
                <span className={styles.learnIcon}>{check}</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <section className={styles.section} aria-labelledby="learn-title">
          <h2 id="learn-title" className={styles.sectionTitle}>What you will learn</h2>
          <ul className={styles.learn}>
            {course.learn.map((item) => (
              <li key={item}>
                <span className={styles.learnIcon}>{check}</span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="content-title">
          <div className={styles.sectionHead}>
            <h2 id="content-title" className={styles.sectionTitle}>Course content</h2>
            <span className={styles.meta}>{`${modules.length} modules · ${lessons.length} lessons · ${duration(courseMinutes)}`}</span>
          </div>
          <Accordion
            className={styles.modules}
            type="multiple"
            defaultValue={["m1"]}
            items={modules.map((module, index) => ({
              id: module.id,
              title: (
                <span className={styles.moduleTitle}>
                  <span>{`${index + 1}. ${module.title}`}</span>
                  <span className={styles.meta}>{`${module.lessons.length} lessons · ${duration(module.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0))}`}</span>
                </span>
              ),
              content: (
                <ol className={styles.lessonList}>
                  {module.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      {lesson.preview ? (
                        <button type="button" className={`${styles.lessonRow} ${styles.lessonRowPreview}`} onClick={() => setPreview(lesson.title)}>
                          <span className={styles.lessonName}>{lesson.title}</span>
                          <span className={styles.previewTag}>{smallPlay}Watch free</span>
                          <span className={styles.meta}>{`${lesson.minutes} min`}</span>
                        </button>
                      ) : (
                        <div className={styles.lessonRow}>
                          <span className={styles.lessonName}>{lesson.title}</span>
                          <span />
                          <span className={styles.meta}>{`${lesson.minutes} min`}</span>
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              ),
            }))}
          />
        </section>

        <section className={styles.section} aria-labelledby="teacher-title">
          <h2 id="teacher-title" className={styles.sectionTitle}>Your teacher</h2>
          <div className={styles.teacher}>
            <Avatar src={teacher.photo} alt="" size="xl" />
            <div className={styles.teacherBody}>
              <p className={styles.cardTitle}>{teacher.name}</p>
              <p className={styles.meta}>{teacher.role}</p>
              <p className={styles.meta}>{`${count(teacher.students)} students · ${teacher.courses} courses`}</p>
            </div>
          </div>
          <p className={styles.text}>
            Helena teaches from her studio in Cunha, where she fires twice a month. Every lesson was filmed at her wheel, from above and from the side, so you see both hands.
          </p>
        </section>
      </div>

      <aside className={styles.buyCard} aria-label="Buy the course">
        <div className={styles.priceRow}>
          <span className={styles.price}>{money(course.price)}</span>
          <s className={styles.was} aria-label={`Was ${money(course.was)}`}>{money(course.was)}</s>
          <Badge tone="success">{`${off}% off`}</Badge>
        </div>
        <p className={styles.meta}>Or 6 payments of {money(course.price / 6, true)} with no interest</p>
        {buy}
        <p className={styles.meta}>7 days to ask for your money back</p>
        <ul className={styles.includes}>
          {course.includes.map((item) => (
            <li key={item}>
              <span className={styles.learnIcon}>{check}</span>
              {item}
            </li>
          ))}
        </ul>
      </aside>

      <StickyFooter className={styles.buyBar} start={<span className={styles.buyBarPrice}><strong>{money(course.price)}</strong><span>{`or 6 × ${money(course.price / 6, true)}`}</span></span>}>
        {buy}
      </StickyFooter>
      <p className={styles.srOnly} role="status">
        {bought ? "Course added to My courses" : preview ? `Playing: ${preview}` : ""}
      </p>
    </div>
  );
}
