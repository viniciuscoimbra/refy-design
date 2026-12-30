"use client";
import { useId, useMemo, useState } from "react";
import type { FilterBarItem } from "../index";
import { Badge, Button, EmptyState, FilterBar, Rating, Select, useLocale } from "../index";
import styles from "./ReviewsBlock.module.css";

// Reviews of one product. The average and the total come from the list itself, so the summary and
// the list always agree. Stars combine with "or"; "Verified purchase" narrows them down. Every name is made up.
interface Review {
  id: string;
  name: string;
  /** ISO date of the review. */
  date: string;
  rating: number;
  title: string;
  text: string;
  verified: boolean;
  /** People who marked it as helpful. */
  helpful: number;
}
const reviews: Review[] = [
  { id: "r1", name: "Marina Teles", date: "2026-12-20", rating: 5, title: "Warm light, easy on the eyes", text: "I read at night and the warm setting is perfect. The arm stays where I leave it.", verified: true, helpful: 4 },
  { id: "r2", name: "Otávio Reis", date: "2026-12-18", rating: 4, title: "Good lamp, short cable", text: "Bright and steady. I needed an extension cord to reach the outlet behind my desk.", verified: true, helpful: 31 },
  { id: "r3", name: "Lívia Campos", date: "2026-12-15", rating: 2, title: "The dimmer clicks", text: "The light is nice, but the dimmer makes a loud click at every step.", verified: false, helpful: 9 },
  { id: "r4", name: "Caio Mendes", date: "2026-12-11", rating: 5, title: "Sturdy and quiet", text: "Heavy base, no wobble when I type. It looks better in person.", verified: true, helpful: 12 },
  { id: "r5", name: "Beatriz Lobo", date: "2026-12-06", rating: 3, title: "Fine for the price", text: "Does the job. The shade gets warm after a couple of hours.", verified: true, helpful: 7 },
  { id: "r6", name: "Henrique Dias", date: "2026-12-02", rating: 1, title: "Arrived broken", text: "The shade came cracked. Support sent a new one, but it took two weeks.", verified: false, helpful: 18 },
  { id: "r7", name: "Sofia Prates", date: "2026-11-28", rating: 4, title: "Great for video calls", text: "Soft light on my face and no glare on the screen.", verified: true, helpful: 15 },
  { id: "r8", name: "Rafael Nunes", date: "2026-11-21", rating: 5, title: "Second one I bought", text: "Got one for the office too. Same quality as the first.", verified: true, helpful: 3 },
  { id: "r9", name: "Paula Viana", date: "2026-11-14", rating: 4, title: "Nice finish", text: "The oak finish matches my shelf. Setup took five minutes.", verified: false, helpful: 2 },
  { id: "r10", name: "Diego Faria", date: "2026-11-09", rating: 2, title: "Too dim at the lowest step", text: "Lowest setting is almost off. Highest is fine.", verified: true, helpful: 6 },
];
const total = reviews.length;
const average = Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / total) * 10) / 10;
const starFilters = [5, 4, 3, 2, 1];

type Sort = "recent" | "helpful";

export function ReviewsBlock() {
  const locale = useLocale();
  const day = useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }), [locale]);
  const decimal = useMemo(() => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }), [locale]);
  const [stars, setStars] = useState<number[]>([]);
  const [verified, setVerified] = useState(false);
  const [sort, setSort] = useState<Sort>("recent");
  const listId = useId();

  const results = reviews
    .filter((review) => (stars.length === 0 || stars.includes(review.rating)) && (!verified || review.verified))
    .sort((a, b) => (sort === "helpful" ? b.helpful - a.helpful : 0) || b.date.localeCompare(a.date));
  const toggle = (id: string) => {
    if (id === "verified") {
      setVerified((on) => !on);
      return;
    }
    const value = Number(id.replace("stars-", ""));
    setStars((list) => (list.includes(value) ? list.filter((row) => row !== value) : [...list, value]));
  };
  const clear = () => {
    setStars([]);
    setVerified(false);
  };
  // The stars filter from the distribution itself; the bar keeps only the filter that is not a star.
  const filters: FilterBarItem[] = [{ id: "verified", label: "Verified purchase", active: verified }];
  const sortText = sort === "helpful" ? "Sorted by most helpful." : "Sorted by most recent.";
  const countText = results.length === total ? (total === 1 ? "1 review" : `${total} reviews`) : `${results.length} of ${total} reviews`;

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <p className={styles.eyebrow}>Lume desk lamp</p>
        <h1>Customer reviews</h1>
        <div className={styles.summary}>
          <span className={styles.average}>{decimal.format(average)}</span>
          <div>
            <Rating label="Average rating" value={average} readOnly showValue={false} />
            <p className={styles.muted}>{`Average of ${total} reviews`}</p>
          </div>
        </div>
        {/* How the reviews split by star, as stores show it before the list: the average alone hid that
            this lamp divides opinions. Each row filters the list by its star. */}
        <ul className={styles.breakdown} aria-label="Reviews by star">
          {starFilters.map((value) => {
            const count = reviews.filter((review) => review.rating === value).length;
            const label = value === 1 ? "1 star" : `${value} stars`;
            return (
              <li key={value}>
                <button
                  type="button"
                  className={styles.breakdownRow}
                  aria-pressed={stars.includes(value)}
                  onClick={() => toggle(`stars-${value}`)}
                >
                  {/* The name is the visible text plus a hidden word, so it starts with what the eye reads. */}
                  <span className={styles.breakdownLabel}>{label}</span>
                  <span className={styles.bar} aria-hidden="true">
                    <span style={{ inlineSize: `${(count / total) * 100}%` }} />
                  </span>
                  <span className={styles.breakdownCount}>
                    {count}
                    <span className={styles.srOnly}>{count === 1 ? " review" : " reviews"}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </header>
      <div className={styles.main}>
      <div className={styles.tools}>
        <FilterBar label="Filter reviews" filters={filters} onToggle={toggle} onClear={clear} resultCount={results.length} />
        <Select label="Sort by" value={sort} onValueChange={(next) => setSort(next as Sort)} block={false}>
          <option value="recent">Most recent</option>
          <option value="helpful">Most helpful</option>
        </Select>
      </div>
      <section className={styles.results} aria-labelledby={listId}>
        <h2 id={listId}>{countText}</h2>
        <p className={styles.srOnly} role="status">{`${countText}. ${sortText}`}</p>
        {results.length ? (
          <ul className={styles.list}>
            {results.map((review) => (
              <li key={review.id} className={styles.review} data-review={review.id}>
                <div className={styles.reviewHead}>
                  <strong>{review.name}</strong>
                  <time className={styles.muted} dateTime={review.date}>
                    {day.format(new Date(`${review.date}T12:00:00Z`))}
                  </time>
                  {review.verified && <Badge tone="success">Verified purchase</Badge>}
                </div>
                <Rating label={`Rating from ${review.name}`} value={review.rating} readOnly size="sm" />
                <h3>{review.title}</h3>
                <p>{review.text}</p>
                <p className={styles.muted}>{review.helpful === 1 ? "1 person found this helpful" : `${review.helpful} people found this helpful`}</p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No reviews match these filters"
            message="Turn off a filter to see more reviews."
            action={
              <Button variant="secondary" onClick={clear}>
                Clear filters
              </Button>
            }
          />
        )}
      </section>
      </div>
    </div>
  );
}
