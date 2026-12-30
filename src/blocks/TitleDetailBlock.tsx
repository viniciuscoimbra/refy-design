"use client";
import { useState } from "react";
import { Badge, Button, IconButton, Select, Tabs, ThemeProvider, ToastRegion } from "../index";
import { photos } from "./photos";
import styles from "./MediaBlocks.module.css";

// Page of one series in a streaming app, dark like the app: the key art, resume where it stopped,
// the seasons and the episodes. The series and the episodes are invented. The episode being watched
// shows how far it went; "Resume" picks up there.
interface Episode {
  id: string;
  name: string;
  minutes: number;
  summary: string;
  watched?: number;
  still: string;
}
const seasons: Record<string, Episode[]> = {
  "1": [
    { id: "s1e1", name: "Two boats", minutes: 52, summary: "Lia comes back to the village the week her father's boat goes up for sale.", watched: 100, still: photos.seriesEp1 },
    { id: "s1e2", name: "Fog", minutes: 48, summary: "The lighthouse goes dark and nobody in town says who turned it off.", watched: 100, still: photos.seriesEp2 },
    { id: "s1e3", name: "The steps", minutes: 55, summary: "Elias climbs to the old town to ask for a loan he knows he will not get.", watched: 40, still: photos.seriesEp3 },
    { id: "s1e4", name: "Nets", minutes: 50, summary: "One night of fishing that pays for the whole month, or for nothing.", still: photos.seriesEp4 },
  ],
  "2": [
    { id: "s2e1", name: "Open sea", minutes: 54, summary: "The first trip out after the storm, with half the crew.", still: photos.seriesEp5 },
    { id: "s2e2", name: "Low tide", minutes: 49, summary: "Lia finds what the sea left on the beach and keeps it to herself.", still: photos.sceneSail },
  ],
};
const play = <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>;
const mark = (d: string) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function TitleDetailBlock() {
  const [season, setSeason] = useState("1");
  const [saved, setSaved] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const episodes = seasons[season];
  const resume = seasons["1"].find((episode) => episode.watched != null && episode.watched < 100);
  return (
    <ThemeProvider mode="dark" className={styles.app}>
      {/* The way back sits over the art, in the floating pill made for controls over a photo. */}
      <header className={styles.appBar}>
        <IconButton variant="floating" size="lg" icon={mark("M15 6l-6 6 6 6")} aria-label="Back to the home" onClick={() => setNotice("Back to the home.")} />
      </header>
      <section className={styles.hero} aria-labelledby="title-name">
        <img className={`${styles.heroImage} ${styles.heroCoast}`} src={photos.seriesCover} alt="" />
        <div className={styles.heroBody}>
          <div className={styles.row}>
            <Badge tone="neutral">14+</Badge>
            <span className={styles.meta}>Series · 2026 · 2 seasons</span>
          </div>
          <h1 id="title-name" className={styles.heroTitle}>The far coast</h1>
          <p className={styles.heroText}>A fisher's daughter comes back to run her father's boat in a village that is selling its boats. Drama, with captions in three languages.</p>
          <div className={styles.actions}>
            <Button variant="primary" size="lg" leadingIcon={play} onClick={() => setPlaying(resume ? `S1:E3, ${resume.name}, from minute 22` : "S1:E1")}>
              {resume ? "Resume S1:E3" : "Play"}
            </Button>
            <Button variant="secondary" size="lg" leadingIcon={mark(saved ? "M5 12l5 5 9-10" : "M12 5v14M5 12h14")} aria-pressed={saved} onClick={() => setSaved((value) => !value)}>
              {saved ? "In my list" : "My list"}
            </Button>
          </div>
          {resume && <span className={styles.meta}>{`33 min left in ${resume.name}`}</span>}
          {playing && (
            <p role="status" className={styles.meta}>
              Playing {playing}
            </p>
          )}
        </div>
      </section>
      <div className={styles.page}>
        <Tabs
          items={[
            {
              id: "episodes",
              label: "Episodes",
              content: (
                <div className={styles.stack}>
                  <div className={styles.season}>
                    <Select label="Season" value={season} onChange={(event) => setSeason(event.target.value)}>
                      <option value="1">Season 1</option>
                      <option value="2">Season 2</option>
                    </Select>
                  </div>
                  <ol className={styles.episodes} aria-label={`Season ${season} episodes`}>
                    {episodes.map((episode, index) => (
                      <li key={episode.id} className={styles.episode}>
                        <button
                          type="button"
                          className={styles.episodeThumb}
                          onClick={() => { setPlaying(`S${season}:E${index + 1}, ${episode.name}`); window.scrollTo({ top: 0 }); }}
                          aria-label={`Play episode ${index + 1}, ${episode.name}`}
                        >
                          <img src={episode.still} alt="" />
                          <span className={styles.playMark}>{play}</span>
                          {/* Progress sits on the still, as in the apps: a full-width bar under the name
                              stretched across the row and said "Watched" on every line. */}
                          {episode.watched != null && episode.watched < 100 && (
                            <span className={styles.thumbProgress} style={{ inlineSize: `${episode.watched}%` }} aria-hidden="true" />
                          )}
                        </button>
                        <div className={styles.episodeHead}>
                          <strong>{`${index + 1}. ${episode.name}`}</strong>
                          <span className={styles.meta}>
                            {episode.watched === 100 && (
                              <svg className={styles.watchedMark} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
                            )}
                            {`${episode.minutes} min`}
                            {episode.watched === 100 ? " · Watched" : episode.watched != null ? ` · ${episode.watched}% watched` : ""}
                          </span>
                        </div>
                        <p className={styles.episodeText}>{episode.summary}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              ),
            },
            {
              id: "details",
              label: "Details",
              content: (
                <dl className={styles.details}>
                  <div>
                    <dt className={styles.meta}>Created by</dt>
                    <dd>Iris Duarte</dd>
                  </div>
                  <div>
                    <dt className={styles.meta}>Audio</dt>
                    <dd>Portuguese, English, Spanish</dd>
                  </div>
                  <div>
                    <dt className={styles.meta}>Captions</dt>
                    <dd>Portuguese, English, Spanish, audio description in English</dd>
                  </div>
                </dl>
              ),
            },
          ]}
        />
      </div>
      <ToastRegion toasts={notice ? [{ id: notice, title: notice }] : []} onDismiss={() => setNotice("")} />
    </ThemeProvider>
  );
}
