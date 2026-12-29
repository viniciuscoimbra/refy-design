"use client";
import { useState } from "react";
import { ToastRegion } from "../index";
import type { ToastData } from "../index";
import { photos } from "./photos";
import styles from "./FrontPageBlock.module.css";

// The front page of a magazine site: a masthead with the date, one lead story at display size,
// a ranked rail of what people read, and a row of stories under hard rules. Every story is
// invented; the photos only illustrate.
const lead = {
  kicker: "Cities",
  title: "The night shift that keeps the city's lights on",
  dek: "Four hundred people repair the grid while everyone sleeps. We spent a week with the crew that answers when the power goes out.",
  author: "Lia Prado",
  minutes: 14,
  photo: photos.coverNeon,
};
const mostRead = [
  {
    id: "r1",
    title: "Why the quiet apartment is the new status symbol",
    kicker: "Design",
  },
  {
    id: "r2",
    title: "A field guide to the grasses that cool a city",
    kicker: "Science",
  },
  {
    id: "r3",
    title: "The coast is moving. The maps are not",
    kicker: "Climate",
  },
  {
    id: "r4",
    title: "Inside the archive of every sound a window makes",
    kicker: "Culture",
  },
];
const stories = [
  {
    id: "s1",
    kicker: "Science",
    title: "The grass that remembers the drought",
    author: "Rui Tavares",
    photo: photos.coverPlateau,
  },
  {
    id: "s2",
    kicker: "Design",
    title: "Rooms that face north, and the people who love them",
    author: "Ana Souza",
    photo: photos.homeQuiet,
  },
  {
    id: "s3",
    kicker: "Climate",
    title: "A summer on the coast that used to be farther away",
    author: "Bruno Lima",
    photo: photos.coverCoast,
  },
];

export function FrontPageBlock() {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const setNotice = (title: string) => setToasts([{ id: title, title }]);
  const open = (title: string) =>
    setNotice(`${title}: the story opens here in your app.`);
  return (
    <div className={styles.root}>
      <div className={styles.page}>
        <header className={styles.masthead}>
          <p className={styles.edition}>
            <span>Monday, December 28</span>
            <span>Issue 412</span>
          </p>
          <p className={styles.name}>Plainsheet</p>
          <nav className={styles.sections} aria-label="Sections">
            {["Science", "Culture", "Climate", "Design", "Cities"].map(
              (section) => (
                <a
                  key={section}
                  href={`#${section.toLowerCase()}`}
                  onClick={(event) => (
                    event.preventDefault(),
                    setNotice(`${section}: the section opens here in your app.`)
                  )}
                >
                  {section}
                </a>
              ),
            )}
          </nav>
        </header>

        <div className={styles.grid}>
          <article className={styles.lead}>
            <img
              className={styles.leadPhoto}
              src={lead.photo}
              alt="City skyline at night with lit towers"
            />
            <p className={styles.kicker}>{lead.kicker}</p>
            <h1 className={styles.leadTitle}>
              <a
                href="#lead"
                onClick={(event) => (event.preventDefault(), open(lead.title))}
              >
                {lead.title}
              </a>
            </h1>
            <p className={styles.dek}>{lead.dek}</p>
            <p className={styles.byline}>
              <span>{`By ${lead.author}`}</span>
              <span>{`${lead.minutes} min read`}</span>
            </p>
          </article>

          <aside className={styles.rail} aria-labelledby="most-read">
            <h2 id="most-read" className={styles.railTitle}>
              Most read
            </h2>
            <ol className={styles.ranked}>
              {mostRead.map((item) => (
                <li key={item.id}>
                  <p className={styles.kicker}>{item.kicker}</p>
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => (
                      event.preventDefault(),
                      open(item.title)
                    )}
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ol>
          </aside>

          <section className={styles.row} aria-labelledby="latest">
            <h2 id="latest" className={styles.railTitle}>
              Latest
            </h2>
            <ul className={styles.stories}>
              {stories.map((story) => (
                <li key={story.id}>
                  <img src={story.photo} alt="" />
                  <p className={styles.kicker}>{story.kicker}</p>
                  <a
                    href={`#${story.id}`}
                    className={styles.storyTitle}
                    onClick={(event) => (
                      event.preventDefault(),
                      open(story.title)
                    )}
                  >
                    {story.title}
                  </a>
                  <p className={styles.storyBy}>{`By ${story.author}`}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <ToastRegion toasts={toasts} onDismiss={(id) => setToasts((list) => list.filter((toast) => toast.id !== id))} />
      </div>
    </div>
  );
}
