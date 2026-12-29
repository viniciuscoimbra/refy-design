"use client";
import { useState } from "react";
import { IconButton, MiniPlayer } from "../index";
import { photos } from "./photos";
import styles from "./AlbumBlock.module.css";

// An album, as a music app opens it: the cover is the color of the screen, the play button is the
// one bright thing, and the track that plays is marked in the list and in the player below.
// The tint is part of the album's data, as music apps keep it, so the interface stays gray.
const ALBUM = {
  title: "Night Shift",
  artist: "Lua Serra",
  year: 2026,
  tint: "#1d4f7a",
  cover: photos.coverBeams,
};
const tracks = [
  { id: "t1", title: "Avenue Lights", seconds: 214 },
  { id: "t2", title: "Last Train", seconds: 188 },
  { id: "t3", title: "Neon Rain", seconds: 241, explicit: false },
  { id: "t4", title: "Rooftop", seconds: 199 },
  { id: "t5", title: "Slow Signal", seconds: 263 },
  { id: "t6", title: "Four in the Morning", seconds: 226 },
  { id: "t7", title: "Home by Dawn", seconds: 252 },
];
const more = [
  { id: "m1", title: "Live at the Pier", year: 2025, cover: photos.coverStage },
  { id: "m2", title: "Deck", year: 2024, cover: photos.coverDeck },
  { id: "m3", title: "Sunday Windows", year: 2022, cover: photos.coverSunday },
  { id: "m4", title: "Green Room", year: 2021, cover: photos.coverPlaylist },
];
const total = tracks.reduce((sum, track) => sum + track.seconds, 0);
const time = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const icon = (d: string, fill = false) => (
  <svg
    viewBox="0 0 24 24"
    fill={fill ? "currentColor" : "none"}
    stroke={fill ? "none" : "currentColor"}
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
const PLAY =
  "M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z";
const PAUSE = "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z";
const SHUFFLE =
  "M3 7h3.5c2 0 3 1 4.5 3.5l2 3.5c1.5 2.5 2.5 3.5 4.5 3.5H21M18 14.5l3 3-3 3M3 17h3.5c1.4 0 2.3-.5 3.2-1.6M13.3 8.6c.9-1.1 1.8-1.6 3.2-1.6H21M18 4l3 3-3 3";
const SAVE = "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 8v8M8 12h8";
const SAVED = "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM8 12.3l2.8 2.7L16 9.5";
const DOWNLOAD = "M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14";
const MORE = "M5 12h.01M12 12h.01M19 12h.01";

export function AlbumBlock() {
  const [current, setCurrent] = useState(2);
  const [playing, setPlaying] = useState(true);
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState("");
  const track = tracks[current];

  return (
    <div
      className={styles.page}
      style={{ "--album-tint": ALBUM.tint } as React.CSSProperties}
    >
      <header className={styles.header}>
        <IconButton className={styles.back} aria-label="Back" variant="ghost" icon={icon("M15 5l-7 7 7 7")} onClick={() => setNotice("Back goes to the previous screen in your app.")} />
        <img
          className={styles.cover}
          src={ALBUM.cover}
          alt={`${ALBUM.title} cover`}
        />
        <div className={styles.meta}>
          <p className={styles.kind}>Album</p>
          <h1 className={styles.title}>{ALBUM.title}</h1>
          <p className={styles.byline}>
            <strong>{ALBUM.artist}</strong> · {ALBUM.year} ·{" "}
            {`${tracks.length} songs, ${Math.round(total / 60)} min`}
          </p>
        </div>
      </header>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.play}
          aria-label={playing ? "Pause" : "Play"}
          aria-pressed={playing}
          onClick={() => setPlaying(!playing)}
        >
          {icon(playing ? PAUSE : PLAY, true)}
        </button>
        <IconButton
          aria-label="Shuffle"
          variant="ghost"
          size="lg"
          icon={icon(SHUFFLE)}
          onClick={() => setNotice("Shuffle turns on here in your app.")}
        />
        <IconButton
          aria-label={
            saved ? "Remove from your library" : "Save to your library"
          }
          aria-pressed={saved}
          variant="ghost"
          size="lg"
          icon={icon(saved ? SAVED : SAVE)}
          onClick={() => setSaved(!saved)}
        />
        <IconButton
          aria-label="Download"
          variant="ghost"
          size="lg"
          icon={icon(DOWNLOAD)}
          onClick={() => setNotice("The album downloads here in your app.")}
        />
        <IconButton
          aria-label="More"
          variant="ghost"
          size="lg"
          icon={icon(MORE)}
          onClick={() => setNotice("More options open here in your app.")}
        />
      </div>

      <div className={styles.body}>
        <ol className={styles.tracks} aria-label="Songs">
          {tracks.map((item, index) => {
            const isCurrent = index === current;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={styles.track}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => {
                    setCurrent(index);
                    setPlaying(true);
                  }}
                >
                  <span className={styles.number} aria-hidden="true">
                    {isCurrent && playing ? (
                      <span className={styles.bars}>
                        <span />
                        <span />
                        <span />
                      </span>
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span className={styles.trackText}>
                    <span className={styles.trackTitle}>{item.title}</span>
                    <span className={styles.trackArtist}>
                      {item.explicit ? (
                        <span className={styles.explicit} aria-label="Explicit">
                          E
                        </span>
                      ) : null}
                      {ALBUM.artist}
                    </span>
                  </span>
                  <span className={styles.duration}>{time(item.seconds)}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <section className={styles.more} aria-labelledby="album-more">
          <h2 id="album-more" className={styles.moreTitle}>
            {`More by ${ALBUM.artist}`}
          </h2>
          <ul className={styles.moreList}>
            {more.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={styles.moreItem}
                  onClick={() =>
                    setNotice(`${item.title} opens here in your app.`)
                  }
                >
                  <img src={item.cover} alt="" />
                  <span className={styles.moreName}>{item.title}</span>
                  <span
                    className={styles.moreYear}
                  >{`${item.year} · Album`}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <p className={styles.notice} role="status">
        {notice}
      </p>

      <MiniPlayer
        position="sticky"
        track={{
          id: track.id,
          title: track.title,
          artist: ALBUM.artist,
          artwork: ALBUM.cover,
          duration: track.seconds,
        }}
        playing={playing}
        onPlayingChange={setPlaying}
        currentTime={Math.round(track.seconds * 0.38)}
        onPrevious={() =>
          setCurrent((current + tracks.length - 1) % tracks.length)
        }
        onNext={() => setCurrent((current + 1) % tracks.length)}
      />
    </div>
  );
}
