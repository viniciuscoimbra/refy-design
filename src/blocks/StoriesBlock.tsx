"use client";
import { useEffect, useState } from "react";
import { Avatar, Button, IconButton, Input, ThemeProvider } from "../index";
import { photos } from "./photos";
import styles from "./StoriesBlock.module.css";

// Stories viewer of a social app, dark like the apps: one person's stories in a vertical frame, a bar
// per story that fills while it plays, a tap on the left or right side to go back or forward, pause,
// like and reply. Typing a reply pauses the story, as the apps do. After the last story an end card
// offers to watch again. The person and the places are invented.

interface Story {
  id: string;
  photo: string;
  alt: string;
  time: string;
  caption: string;
}
const stories: Story[] = [
  { id: "beach", photo: photos.storyBeach, alt: "People walking into the sea at sunrise", time: "7 h", caption: "First swim of the year" },
  { id: "coffee", photo: photos.storyCoffee, alt: "A cup of coffee steaming on a café table", time: "5 h", caption: "Breakfast by the window" },
  { id: "hike", photo: photos.storyHike, alt: "A hiker with a red backpack facing a snowy peak", time: "3 h", caption: "Made it to the top" },
  { id: "market", photo: photos.storyMarket, alt: "Lights over a night market, out of focus", time: "40 min", caption: "Night market on the way home" },
];
const STORY_MS = 5000;
const TICK_MS = 100;

const glyph = (d: string, fill = "none") => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const heart = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z";

export function StoriesBlock() {
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [typing, setTyping] = useState(false);
  const [liked, setLiked] = useState<string[]>([]);
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState("");
  const [closed, setClosed] = useState(false);
  const done = closed || index >= stories.length;
  const story = stories[Math.min(index, stories.length - 1)];
  const running = !done && !paused && !typing;

  const go = (next: number) => {
    setClosed(false);
    setIndex(Math.max(0, Math.min(next, stories.length)));
    setElapsed(0);
    setSent("");
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setElapsed((value) => value + TICK_MS), TICK_MS);
    return () => window.clearInterval(timer);
  }, [running, index]);
  useEffect(() => {
    if (elapsed >= STORY_MS) go(index + 1);
    // go only reads index; elapsed is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed]);

  const isLiked = liked.includes(story.id);
  const send = () => {
    if (!reply.trim()) return;
    setSent(`Sent to Lia: ${reply.trim()}`);
    setReply("");
  };

  return (
    <ThemeProvider mode="dark" className={styles.app}>
      <div className={styles.stage}>
        <IconButton className={styles.sideButton} variant="outline" size="lg" icon={glyph("M15 6l-6 6 6 6")} aria-hidden="true" tabIndex={-1} aria-label="Previous story" disabled={index === 0} onClick={() => go(index - 1)} />
        {/* The arrows beside the frame are for the mouse on a wide screen; the tap zones inside carry the names. */}
        <section className={styles.frame} aria-label="Lia's stories" aria-roledescription="stories">
          {done ? (
            <div className={styles.end}>
              <Avatar size="xl" src={photos.personLia} alt="" />
              <p className={styles.endTitle}>{closed ? "Stories closed" : "You saw all of Lia's stories"}</p>
              <p className={styles.endText}>{closed ? "The feed opens here, under the stories row." : "New ones show up here for 24 hours."}</p>
              <Button variant="primary" onClick={() => go(closed ? index : 0)}>{closed ? "Open again" : "Watch again"}</Button>
            </div>
          ) : (
            <>
              <img key={story.id} className={styles.photo} src={story.photo} alt={story.alt} />
              <div className={styles.shade} aria-hidden="true" />
              <ol className={styles.bars} aria-label={`Story ${index + 1} of ${stories.length}`}>
                {stories.map((item, position) => (
                  <li key={item.id} className={styles.bar}>
                    <span
                      className={styles.fill}
                      style={{ inlineSize: `${position < index ? 100 : position === index ? Math.min(100, (elapsed / STORY_MS) * 100) : 0}%` }}
                    />
                  </li>
                ))}
              </ol>
              <header className={styles.head}>
                <Avatar size="sm" src={photos.personLia} alt="" />
                <span className={styles.name}>Lia</span>
                <span className={styles.time}>{story.time}</span>
                <span className={styles.spacer} />
                <IconButton
                  className={styles.control}
                  variant="ghost"
                  icon={paused ? glyph("M8 5.5v13l11-6.5z", "currentColor") : glyph("M9 5v14M15 5v14")}
                  aria-label={paused ? "Play" : "Pause"}
                  onClick={() => setPaused((value) => !value)}
                />
                <IconButton className={styles.control} variant="ghost" size="lg" icon={glyph("M6 6l12 12M18 6L6 18")} aria-label="Close stories" onClick={() => { setClosed(true); setSent(""); }} />
              </header>
              {/* Tap zones: the left third goes back, the rest goes forward, as in the apps. */}
              <button type="button" className={styles.zonePrev} aria-label="Previous story" disabled={index === 0} onClick={() => go(index - 1)} />
              <button type="button" className={styles.zoneNext} aria-label="Next story" onClick={() => go(index + 1)} />
              <p className={styles.caption}>{story.caption}</p>
              <footer className={styles.foot}>
                <Input
                  className={styles.reply}
                  aria-label="Reply to Lia"
                  placeholder="Reply to Lia"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  onFocus={() => setTyping(true)}
                  onBlur={() => setTyping(false)}
                  onKeyDown={(event) => event.key === "Enter" && send()}
                  block
                />
                <IconButton
                  className={styles.control}
                  variant="ghost"
                  icon={glyph(heart, isLiked ? "currentColor" : "none")}
                  aria-label="Like"
                  aria-pressed={isLiked}
                  data-liked={isLiked ? "" : undefined}
                  onClick={() => setLiked((list) => (isLiked ? list.filter((id) => id !== story.id) : [...list, story.id]))}
                />
                <IconButton className={styles.control} variant="ghost" icon={glyph("M4 12l16-8-6 16-2-7-8-1z")} aria-label="Send reply" disabled={!reply.trim()} onClick={send} />
              </footer>
            </>
          )}
          <p role="status" className={styles.status}>{sent}</p>
        </section>
        <IconButton className={styles.sideButton} variant="outline" size="lg" icon={glyph("M9 6l6 6-6 6")} aria-hidden="true" tabIndex={-1} aria-label="Next story" disabled={done} onClick={() => go(index + 1)} />
      </div>
    </ThemeProvider>
  );
}
