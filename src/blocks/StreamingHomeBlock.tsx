"use client";
import { useState } from "react";
import type { MediaRailItem } from "../index";
import { Avatar, Badge, Button, ChipGroup, Chip, EmptyState, IconButton, MediaRail, Skeleton, ThemeProvider, ToastRegion } from "../index";
import { photos } from "./photos";
import styles from "./MediaBlocks.module.css";

// Home of a streaming app, dark like the apps people watch at night: one featured title over its
// key art, the filter by kind and the rails. Titles, people and numbers are invented. Rails filter
// by kind; "My list" keeps its state by title id. The loading and empty states come from `state`.
export type StreamingHomeState = "home" | "loading" | "empty";
type Kind = "all" | "series" | "film" | "documentary";
interface Title {
  id: string;
  name: string;
  kind: Exclude<Kind, "all">;
  year: number;
  cover: string;
  /** Where the subject sits in the art, so a narrow poster keeps it in frame. */
  focus?: string;
  left?: number;
  progress?: number;
}
const titles: Title[] = [
  { id: "far-coast", name: "The far coast", kind: "series", year: 2026, cover: photos.seriesCover, left: 33, progress: 40 },
  { id: "keeper", name: "Keeper", kind: "film", year: 2025, cover: photos.sceneLighthouse, focus: "72% 50%", left: 62, progress: 45 },
  { id: "all-night", name: "Open all night", kind: "film", year: 2024, cover: photos.sceneDiner, left: 21, progress: 80 },
  { id: "thin-air", name: "Thin air", kind: "documentary", year: 2026, cover: photos.sceneClimber },
  { id: "service", name: "Service", kind: "series", year: 2026, cover: photos.sceneChef },
  { id: "wet-neon", name: "Wet neon", kind: "film", year: 2026, cover: photos.sceneRain },
  { id: "below", name: "Below", kind: "documentary", year: 2026, cover: photos.sceneDiver },
  { id: "encore", name: "Encore", kind: "documentary", year: 2025, cover: photos.sceneConcert },
  { id: "the-cabin", name: "The cabin", kind: "film", year: 2025, cover: photos.sceneForest },
  { id: "index", name: "Index", kind: "series", year: 2025, cover: photos.sceneLibrary },
  { id: "last-departure", name: "Last departure", kind: "film", year: 2026, cover: photos.sceneStation },
  { id: "back-alley", name: "Back alley", kind: "series", year: 2024, cover: photos.sceneAlley },
];
const kindLabel = { series: "Series", film: "Film", documentary: "Documentary" } as const;
const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const play = <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>;

export function StreamingHomeBlock({ state = "home" }: { state?: StreamingHomeState }) {
  const [kind, setKind] = useState<Kind>("all");
  const [saved, setSaved] = useState<string[]>(["thin-air", "index", "encore", "below"]);
  const [notice, setNotice] = useState("");
  const say = (text: string) => setNotice(text);
  const shown = titles.filter((title) => kind === "all" || title.kind === kind);
  const watching = shown.filter((title) => title.progress != null);
  const mine = shown.filter((title) => saved.includes(title.id));
  const featured = titles[1];
  const inList = saved.includes(featured.id);
  const open = (item: MediaRailItem) => say(`Opening: ${item.title}`);
  const poster = (title: Title, meta?: string): MediaRailItem => ({
    key: title.id,
    media: <img className={styles.poster} src={title.cover} alt="" style={title.focus ? { objectPosition: title.focus } : undefined} />,
    title: title.name,
    subtitle: `${kindLabel[title.kind]} · ${title.year}`,
    meta,
  });
  // Continue watching: a wide frame with the bar of what was seen, as in the apps.
  const still = (title: Title): MediaRailItem => ({
    key: title.id,
    media: (
      <span className={styles.still}>
        <img className={styles.poster} src={title.cover} alt="" style={title.focus ? { objectPosition: title.focus } : undefined} />
        <span className={styles.seen} style={{ inlineSize: `${title.progress}%` }} />
      </span>
    ),
    title: title.name,
    subtitle: `${title.left} min left`,
  });
  return (
    <ThemeProvider mode="dark" className={styles.app}>
      {state === "loading" && (
        <div className={styles.page} role="status" aria-busy="true" aria-label="Loading the home">
          <Skeleton height={420} />
          <Skeleton height={24} width="40%" />
          <Skeleton height={180} />
        </div>
      )}
      {state === "empty" && (
        <div className={styles.page}>
          <EmptyState title="Nothing to watch yet" message="Pick a few titles you like and the home fills with rows made for you." action={<Button variant="primary">Pick titles</Button>} />
        </div>
      )}
      {state === "home" && (
        <>
          {/* The app frame over the art: the name, search and who is watching, as in the apps. */}
          <header className={styles.appBar}>
            <span className={styles.appName}>Cove</span>
            <div className={styles.appTools}>
              <IconButton variant="ghost" size="lg" icon={icon("M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4")} aria-label="Search" onClick={() => say("Search opens here.")} />
              <button type="button" className={styles.appProfile} aria-label="Profile: Ana. Switch profile" onClick={() => say("Who is watching? opens here.")}>
                <Avatar size="sm" shape="square" src={photos.personAna} alt="" />
              </button>
            </div>
          </header>
          <section className={styles.hero} aria-labelledby="feature-title">
            <img className={`${styles.heroImage} ${styles.heroKeeper}`} src={featured.cover} alt="" />
            <div className={styles.heroBody}>
              <div className={styles.row}>
                <Badge tone="info">Film of the week</Badge>
                <span className={styles.meta}>{`Film · 2025 · ${featured.left} min left of 1 h 52 min`}</span>
              </div>
              <h2 id="feature-title" className={styles.heroTitle}>{featured.name}</h2>
              <p className={styles.heroText}>The keeper of the last lighthouse on the coast stays on through the winter the town was told to leave.</p>
              <div className={styles.actions}>
                <Button variant="primary" size="lg" leadingIcon={play} onClick={() => say(`Opening: ${featured.name}`)}>
                  {featured.progress != null ? "Continue" : "Play"}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  leadingIcon={icon(inList ? "M5 12l5 5 9-10" : "M12 5v14M5 12h14")}
                  aria-pressed={inList}
                  onClick={() => setSaved((list) => (inList ? list.filter((id) => id !== featured.id) : [...list, featured.id]))}
                >
                  {inList ? "In my list" : "My list"}
                </Button>
              </div>
            </div>
          </section>
          <div className={styles.page}>
            <ChipGroup label="Show" hideLabel value={kind} onChange={(next) => setKind(next as Kind)}>
              <Chip value="all">All</Chip>
              <Chip value="series">Series</Chip>
              <Chip value="film">Films</Chip>
              <Chip value="documentary">Documentaries</Chip>
            </ChipGroup>
            {watching.length > 0 && (
              <section className={`${styles.stack} ${styles.wide}`} aria-labelledby="row-continue">
                <h2 id="row-continue" className={styles.rowTitle}>Continue watching</h2>
                <MediaRail label="Continue watching" onItemPress={open} items={watching.map(still)} />
              </section>
            )}
            <section className={`${styles.stack} ${styles.tall}`} aria-labelledby="row-trending">
              <h2 id="row-trending" className={styles.rowTitle}>Trending now</h2>
              {shown.length > 0 ? (
                <MediaRail label="Trending now" onItemPress={open} items={shown.map((title) => poster(title))} />
              ) : (
                <p className={styles.meta}>No titles of this kind yet.</p>
              )}
            </section>
            <section className={`${styles.stack} ${styles.tall}`} aria-labelledby="row-list">
              <h2 id="row-list" className={styles.rowTitle}>My list</h2>
              {mine.length > 0 ? (
                <MediaRail label="My list" onItemPress={open} items={mine.map((title) => poster(title))} />
              ) : (
                <p className={styles.meta}>{saved.length > 0 ? "No saved titles of this kind." : "Titles you save show up here."}</p>
              )}
            </section>
          </div>
        </>
      )}
      {/* The answer to a tap shows at the foot of the screen, where the thumb is: a line under the
          filters went unseen from a rail further down. */}
      <ToastRegion
        toasts={notice ? [{ id: notice, title: notice }] : []}
        onDismiss={() => setNotice("")}
      />
    </ThemeProvider>
  );
}
