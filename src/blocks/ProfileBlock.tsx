"use client";
import { useState } from "react";
import { Avatar, Button, Stat, StatGroup, Tabs, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./ProfileBlock.module.css";

// A public profile: photo, the three counters, follow and message, a short bio and the posts in a
// grid of portrait tiles, with the photos the person was tagged in on a second tab.
const POSTS = [
  { src: photos.coverCoast, alt: "Wet sand at low tide under a cloudy sky" },
  { src: photos.homeBalcony, alt: "Balconies full of plants" },
  { src: photos.coverNeon, alt: "Neon city at night" },
  { src: photos.shopTeapot, alt: "Cast iron teapot" },
  { src: photos.coverPlateau, alt: "Green field after the rain" },
  { src: photos.homeQuiet, alt: "Living room facing the trees" },
  { src: photos.shopVase, alt: "Terracotta vase" },
  { src: photos.coverSunday, alt: "Open window and plants" },
  { src: photos.homePenthouse, alt: "Balcony over the sea" },
];
const TAGGED = [
  { src: photos.coverPlaylist, alt: "Smoke over a green wall" },
  { src: photos.shopNotebook, alt: "Kraft notebook and pencils" },
];
const FOLLOWERS = 12480;

function Grid({ items, label }: { items: { src: string; alt: string }[]; label: string }) {
  return (
    <ul className={styles.grid} aria-label={label}>
      {items.map((item) => (
        <li key={item.src}>
          <img src={item.src} alt={item.alt} loading="lazy" />
        </li>
      ))}
    </ul>
  );
}

export function ProfileBlock() {
  const locale = useLocale();
  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  const [following, setFollowing] = useState(false);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Avatar className={styles.photo} src={photos.personClara} alt="" size="xl" />
        <div className={styles.info}>
          <div className={styles.nameRow}>
            <h1 className={styles.name}>Clara Nunes</h1>
            <div className={styles.buttons}>
              <Button variant={following ? "secondary" : "primary"} aria-pressed={following} onClick={() => setFollowing((value) => !value)}>
                {following ? "Following" : "Follow"}
              </Button>
              <Button>Message</Button>
            </div>
          </div>
          {/* The counters read as one line under the name, the way the apps show them. */}
          <StatGroup className={styles.counts}>
            <Stat size="sm" label="Posts" value={number(POSTS.length)} />
            <Stat size="sm" label="Followers" value={number(FOLLOWERS + (following ? 1 : 0))} />
            <Stat size="sm" label="Following" value={number(311)} />
          </StatGroup>
          <p className={styles.bio}>
            Photographer in Lisbon. Coasts, quiet rooms and the light in between.
            <br />
            <span className={styles.link}>claranunes.photo</span>
          </p>
        </div>
      </header>
      <Tabs
        className={styles.tabs}
        items={[
          { id: "posts", label: "Posts", content: <Grid items={POSTS} label="Posts by Clara Nunes" /> },
          { id: "tagged", label: "Tagged", content: <Grid items={TAGGED} label="Photos Clara Nunes is tagged in" /> },
        ]}
      />
    </div>
  );
}
