"use client";
import { PageHeader, Prose, TableOfContents, Video } from "../index";
import { media } from "./media";
import { photos } from "./photos";
import styles from "./EducationBlocks.module.css";

// A video lesson with its chapters and transcript. The lesson and the text are invented. The
// chapters are the transcript headings; the list follows the reading by itself (scrollSpy). On a
// phone the chapters come right under the video; on a wide screen they stay in the side column.
const chapters = [
  { id: "ch-color", label: "What a theme color is", text: "A theme starts from a few colors with names: the surface, the text and the brand. Each component reads the name, never the raw value." },
  { id: "ch-contrast", label: "Checking contrast", text: "Text needs enough contrast with what is behind it. Check every pair in light and dark before you publish." },
  { id: "ch-motion", label: "Motion with care", text: "Short moves help people follow a change. People who ask for less motion get the change without the move." },
];

export function VideoLessonBlock() {
  return (
    <div className={styles.lesson}>
      <PageHeader className={`${styles.header} ${styles.lessonHead}`} eyebrow="Lesson 4 of 9" title="Colors that work in any theme" lead="Six minutes, with transcript." />
      <div className={styles.lessonVideo}>
        <Video src={media.gradient} poster={photos.shopNotebook} title="Colors that work in any theme" />
      </div>
      <aside className={styles.lessonAside}>
        <TableOfContents label="Chapters" items={chapters.map(({ id, label }) => ({ id, label }))} scrollSpy sticky />
      </aside>
      <Prose className={styles.lessonText}>
        <h2>Transcript</h2>
        {chapters.map((chapter) => (
          <section key={chapter.id} id={chapter.id} aria-labelledby={`${chapter.id}-title`}>
            <h3 id={`${chapter.id}-title`}>{chapter.label}</h3>
            <p>{chapter.text}</p>
          </section>
        ))}
      </Prose>
    </div>
  );
}
