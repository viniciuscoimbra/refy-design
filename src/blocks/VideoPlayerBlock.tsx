"use client";
import { useState } from "react";
import { Badge, Button, IconButton, PageHeader, ThemeProvider, ToastRegion, Video } from "../index";
import { media } from "./media";
import { photos } from "./photos";
import styles from "./MediaBlocks.module.css";

// Watching one episode, dark like the app: the video in front, what it is about and what comes
// next. The series and the episodes are invented. Picking an episode in "Up next" swaps the video
// and moves the list. Each episode plays a ten-second preview made from its still, and the cover
// says so: a long bar over a short clip would promise the whole episode. Give each episode its
// full file in `src`.
const episodes = [
  { id: "s1e3", src: media.previewS1E3, code: "S1:E3", name: "The steps", minutes: 55, summary: "Elias climbs to the old town to ask for a loan he knows he will not get.", still: photos.seriesEp3 },
  { id: "s1e4", src: media.previewS1E4, code: "S1:E4", name: "Nets", minutes: 50, summary: "One night of fishing that pays for the whole month, or for nothing.", still: photos.seriesEp4 },
  { id: "s2e1", src: media.previewS2E1, code: "S2:E1", name: "Open sea", minutes: 54, summary: "The first trip out after the storm, with half the crew.", still: photos.seriesEp5 },
  { id: "s2e2", src: media.previewS2E2, code: "S2:E2", name: "Low tide", minutes: 49, summary: "Lia finds what the sea left on the beach and keeps it to herself.", still: photos.sceneSail },
];
const back = <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>;
const play = <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>;

export function VideoPlayerBlock() {
  const [currentId, setCurrentId] = useState(episodes[0].id);
  const [ended, setEnded] = useState(false);
  const [notice, setNotice] = useState("");
  const pick = (id: string) => {
    setCurrentId(id);
    setEnded(false);
    window.scrollTo({ top: 0 });
  };
  const index = episodes.findIndex((episode) => episode.id === currentId);
  const current = episodes[index];
  const next = episodes.slice(index + 1);
  return (
    <ThemeProvider mode="dark" className={styles.app}>
      <header className={styles.playerBar}>
        <IconButton variant="ghost" size="lg" icon={back} aria-label="Back to The far coast" onClick={() => setNotice("Back to The far coast.")} />
      </header>
      <div className={styles.player}>
        <div className={styles.playerMain}>
          {/* The end of the clip bubbles up from the video, so the screen can offer what comes next. */}
          <Video className={styles.video} key={current.id} src={current.src} poster={current.still} title={`10-second preview of ${current.code}`} onEnded={() => setEnded(true)} />
          <div role="status">
          {ended && (
            <div className={styles.nextCard}>
              {next[0] ? (
                <>
                  <span className={styles.meta}>{`Preview over. Next: ${next[0].code}, ${next[0].name}`}</span>
                  <Button variant="primary" leadingIcon={play} onClick={() => pick(next[0].id)}>{`Go to ${next[0].code}`}</Button>
                </>
              ) : (
                <span className={styles.meta}>Preview over. This is the last episode for now.</span>
              )}
            </div>
          )}
          </div>
          <div className={styles.stack}>
            <PageHeader className={styles.playerHead} eyebrow="The far coast" title={current.name} />
            <div className={styles.row}>
              <Badge tone="neutral">14+</Badge>
              <span className={styles.meta}>{`${current.code} · ${current.minutes} min · Captions in three languages`}</span>
            </div>
            <p className={styles.heroText}>{current.summary}</p>
          </div>
        </div>
        <aside className={styles.stack} aria-labelledby="up-next">
          <h2 id="up-next" className={styles.rowTitle}>Up next</h2>
          {next.length > 0 ? (
            <ol className={styles.episodes}>
              {next.map((episode) => (
                <li key={episode.id} className={styles.nextItem}>
                  <button type="button" className={styles.episodeThumb} onClick={() => pick(episode.id)} aria-label={`Play ${episode.code}, ${episode.name}`}>
                    <img src={episode.still} alt="" />
                    <span className={styles.playMark}>{play}</span>
                  </button>
                  <div className={styles.episodeHead}>
                    <strong>{episode.name}</strong>
                    <span className={styles.meta}>{`${episode.code} · ${episode.minutes} min`}</span>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className={styles.meta}>This is the last episode for now.</p>
          )}
        </aside>
      </div>
      <ToastRegion toasts={notice ? [{ id: notice, title: notice }] : []} onDismiss={() => setNotice("")} />
    </ThemeProvider>
  );
}
