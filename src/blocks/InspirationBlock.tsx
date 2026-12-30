"use client";
import { useState } from "react";
import { Avatar, IconButton, Masonry, Segmented } from "../index";
import { photos } from "./photos";
import styles from "./InspirationBlock.module.css";

const heart = (filled: boolean) => (
  <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
);

type Topic = "homes" | "objects" | "places";
interface Pin {
  id: string;
  title: string;
  src: string;
  ratio: string;
  topic: Topic;
  author: string;
  avatar: string;
}
const pool: Omit<Pin, "id">[] = [
  { title: "Balconies full of plants", src: photos.homeBalcony, ratio: "3 / 4", topic: "homes", author: "Ana", avatar: photos.personAna },
  { title: "White porcelain mug", src: photos.shopMug, ratio: "1 / 1", topic: "objects", author: "Bruno", avatar: photos.personBruno },
  { title: "Neon city at night", src: photos.coverNeon, ratio: "2 / 3", topic: "places", author: "Clara", avatar: photos.personClara },
  { title: "Living room facing the trees", src: photos.homeQuiet, ratio: "4 / 3", topic: "homes", author: "Clara", avatar: photos.personClara },
  { title: "Desk lamp with a wooden base", src: photos.shopLamp, ratio: "4 / 5", topic: "objects", author: "Ana", avatar: photos.personAna },
  { title: "Dry field under a white sky", src: photos.coverCoast, ratio: "3 / 4", topic: "places", author: "Bruno", avatar: photos.personBruno },
  { title: "Cast iron teapot", src: photos.shopTeapot, ratio: "1 / 1", topic: "objects", author: "Clara", avatar: photos.personClara },
  { title: "Balcony over the sea", src: photos.homePenthouse, ratio: "3 / 2", topic: "homes", author: "Ana", avatar: photos.personAna },
  { title: "Open window and plants", src: photos.coverSunday, ratio: "2 / 3", topic: "homes", author: "Bruno", avatar: photos.personBruno },
  { title: "Terracotta vase", src: photos.shopVase, ratio: "4 / 5", topic: "objects", author: "Bruno", avatar: photos.personBruno },
  { title: "Grey sofa and a large plant", src: photos.homeStudio, ratio: "1 / 1", topic: "homes", author: "Clara", avatar: photos.personClara },
  { title: "Green field after the rain", src: photos.coverPlateau, ratio: "3 / 4", topic: "places", author: "Ana", avatar: photos.personAna },
  { title: "Knit throw in raw cotton", src: photos.shopBlanket, ratio: "4 / 3", topic: "objects", author: "Ana", avatar: photos.personAna },
  { title: "Kraft notebook and pencils", src: photos.shopNotebook, ratio: "3 / 4", topic: "objects", author: "Clara", avatar: photos.personClara },
  { title: "Smoke over a green wall", src: photos.coverPlaylist, ratio: "2 / 3", topic: "places", author: "Bruno", avatar: photos.personBruno },
];
const PAGE = 10;
// Load more stops at the end of the pool: before, it went around and showed the same photos again,
// each copy with its own saved state.
const batch = (from: number, count: number): Pin[] =>
  pool.slice(from, from + count).map((pin, i) => ({ ...pin, id: `pin-${from + i}` }));

export function InspirationBlock() {
  const [pins, setPins] = useState(() => batch(0, PAGE));
  const [topic, setTopic] = useState<"all" | Topic>("all");
  const [saved, setSaved] = useState<string[]>(["pin-2"]);
  const [loading, setLoading] = useState(false);
  const visible = pins.filter((pin) => topic === "all" || pin.topic === topic);
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <div>
          <h1>Inspiration</h1>
          <p>{saved.length === 1 ? "Homes, objects and places saved by the community. 1 saved by you." : `Homes, objects and places saved by the community. ${saved.length} saved by you.`}</p>
        </div>
        <Segmented
          label="Topic"
          value={topic}
          onChange={(value) => setTopic(value as "all" | Topic)}
          options={[
            { value: "all", label: "All" },
            { value: "homes", label: "Homes" },
            { value: "objects", label: "Objects" },
            { value: "places", label: "Places" },
          ]}
        />
      </header>
      <Masonry
        label="Inspiration"
        // Two columns from 300 px: with 200 a phone showed one photo per row, 6,000 px for the page.
        minColumnWidth={132}
        maxColumns={5}
        hasMore={pins.length < pool.length}
        loading={loading}
        onLoadMore={() => {
          setLoading(true);
          setTimeout(() => {
            setPins((list) => [...list, ...batch(list.length, PAGE)]);
            setLoading(false);
          }, 500);
        }}
      >
        {visible.map((pin) => {
          const isSaved = saved.includes(pin.id);
          return (
            <article key={pin.id} className={styles.pin}>
              <div className={styles.media}>
                <img src={pin.src} alt={pin.title} loading="lazy" style={{ aspectRatio: pin.ratio }} />
                <IconButton
                  className={styles.save}
                  variant="solid"
                  size="lg"
                  aria-label={isSaved ? `Remove from saved: ${pin.title}` : `Save: ${pin.title}`}
                  aria-pressed={isSaved}
                  icon={heart(isSaved)}
                  onClick={() => setSaved((ids) => (isSaved ? ids.filter((id) => id !== pin.id) : [...ids, pin.id]))}
                />
              </div>
              <h2 className={styles.title}>{pin.title}</h2>
              <p className={styles.author}>
                <Avatar src={pin.avatar} alt="" size="xs" />
                <span>{pin.author}</span>
              </p>
            </article>
          );
        })}
      </Masonry>
    </div>
  );
}
