"use client";
import { useState } from "react";
import { Badge, Button, Rating, Segmented, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./TripsBlock.module.css";

// My trips: the next trip up front with what happens on each day (flight, check-in, check-out) and
// the host one tap away, the other upcoming trips below, and the past ones with the cancelled
// refund stated and a rating left for the stay that has none. Places, hosts and prices are made up.
type Tab = "upcoming" | "past";
type Past = { id: string; title: string; place: string; when: [Date, Date] | Date; photo: string; alt: string; cancelled?: string; rated?: number };
const ARRIVE = new Date(2027, 1, 11);
const LEAVE = new Date(2027, 1, 16);
const later = [
  { id: "cipo", title: "Cottage next to the park", place: "Itapoã", when: [new Date(2027, 2, 20), new Date(2027, 2, 23)] as [Date, Date], meta: "2 guests · 3 nights", photo: photos.coverPlateau, alt: "Green field after the rain" },
];
const pastTrips: Past[] = [
  { id: "coast", title: "Beach house with a garden", place: "Campo Alegre", when: [new Date(2026, 10, 20), new Date(2026, 10, 24)], photo: photos.coverCoast, alt: "Coast at the end of the day", rated: undefined },
  { id: "studio", title: "Bright studio near the square", place: "Planalto", when: [new Date(2026, 9, 9), new Date(2026, 9, 12)], photo: photos.homeStudio, alt: "Studio with a bed, a table and a large window", rated: 5 },
  { id: "room", title: "Quiet room facing the trees", place: "Vila Clóris", when: new Date(2026, 7, 1), photo: photos.homeQuiet, alt: "Living room with a window onto trees", cancelled: "420" },
];

export function TripsBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  // Ranges in the order and with the dash of each language; the lib types of the project predate formatRange.
  const when = (value: [Date, Date] | Date) => {
    if (value instanceof Date) return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(value);
    const format = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }) as Intl.DateTimeFormat & { formatRange?: (from: Date, to: Date) => string };
    return format.formatRange ? format.formatRange(value[0], value[1]) : `${format.format(value[0])} – ${format.format(value[1])}`;
  };
  const day = (date: Date) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
  const [tab, setTab] = useState<Tab>("upcoming");
  const [rating, setRating] = useState<string | null>(null);
  const [stars, setStars] = useState<Record<string, number>>({});
  const [draft, setDraft] = useState(0);
  const [notice, setNotice] = useState("");

  const rate = (id: string, title: string, value: number) => {
    setStars((map) => ({ ...map, [id]: value }));
    setRating(null);
    setDraft(0);
    setNotice(value === 1 ? `1 star for ${title}. The host sees it with your review.` : `${value} stars for ${title}. The host sees it with your review.`);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Trips</h1>
        <Segmented
          label="Trips"
          value={tab}
          onChange={(value) => setTab(value as Tab)}
          options={[
            { value: "upcoming", label: "Upcoming (2)" },
            { value: "past", label: "Past (3)" },
          ]}
        />
      </header>

      {/* The status region stays on the page, so a rating is announced when it is sent. */}
      <p role="status" className={styles.notice}>
        {notice}
      </p>

      {tab === "upcoming" ? (
        <div className={styles.upcoming}>
          <article className={styles.next} aria-labelledby="trip-next">
            <img className={styles.cover} src={photos.homePenthouse} alt="Terrace with a view over the rooftops to the sea" />
            <div className={styles.nextBody}>
              <div className={styles.nextHead}>
                <Badge tone="info">In 45 days</Badge>
                <h2 id="trip-next" className={styles.nextTitle}>
                  Itapoã
                </h2>
                <p className={styles.muted}>{`${when([ARRIVE, LEAVE])} · Penthouse with a sea-view terrace · 3 guests`}</p>
              </div>
              <ol className={styles.days}>
                <li>
                  <span className={styles.date}>{day(ARRIVE)}</span>
                  <span>
                    <strong>Flight 4721, São Paulo to Salvador</strong>
                    <span className={styles.muted}>Leaves 7:40 am · seat 14C · boarding pass the day before</span>
                  </span>
                </li>
                <li>
                  <span className={styles.date}>{day(ARRIVE)}</span>
                  <span>
                    <strong>Check-in from 3 pm</strong>
                    <span className={styles.muted}>Self check-in · Clara sends the door code the day before</span>
                  </span>
                </li>
                <li>
                  <span className={styles.date}>{day(LEAVE)}</span>
                  <span>
                    <strong>Check-out by 11 am</strong>
                    <span className={styles.muted}>Leave the keys in the lock box</span>
                  </span>
                </li>
              </ol>
              <div className={styles.actions}>
                <Button variant="primary" onClick={() => setNotice("Your chat with Clara opens in Messages.")}>Message Clara</Button>
                <Button variant="secondary" onClick={() => setNotice("The booking opens with the address, the door code and the receipt.")}>See booking</Button>
              </div>
            </div>
          </article>
          <section className={styles.list} aria-labelledby="trip-later">
            <h2 id="trip-later" className={styles.sectionTitle}>
              Later
            </h2>
            <ul className={styles.rows}>
              {later.map((trip) => (
                <li key={trip.id} className={styles.row}>
                  <img className={styles.thumb} src={trip.photo} alt={trip.alt} />
                  {/* The status stays with the trip it describes, not at the far end of a wide row. */}
                  <div className={styles.rowText}>
                    <p className={styles.rowTitle}>{trip.title}</p>
                    <p className={styles.muted}>{`${trip.place} · ${when(trip.when)}`}</p>
                    <p className={styles.muted}>{trip.meta}</p>
                    <span className={styles.rowBadge}>
                      <Badge tone="success">Confirmed</Badge>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <section className={styles.list} aria-label="Past trips">
          <ul className={styles.rows}>
            {pastTrips.map((trip) => {
              const given = stars[trip.id] ?? trip.rated;
              return (
                <li key={trip.id} className={styles.row}>
                  <img className={styles.thumb} src={trip.photo} alt={trip.alt} />
                  <div className={styles.rowText}>
                    <p className={styles.rowTitle}>{trip.title}</p>
                    <p className={styles.muted}>{`${trip.place} · ${when(trip.when)}`}</p>
                    <p className={styles.muted}>
                      {trip.cancelled ? `Refunded ${money(Number(trip.cancelled))}` : given ? (given === 1 ? "You gave 1 star" : `You gave ${given} stars`) : "Not rated yet"}
                    </p>
                  </div>
                  <div className={styles.rowEnd}>
                    {trip.cancelled ? (
                      <Badge>Cancelled</Badge>
                    ) : (
                      !given && rating !== trip.id && (
                        <Button size="sm" variant="secondary" onClick={() => { setDraft(0); setRating(trip.id); }}>
                          Rate the stay
                        </Button>
                      )
                    )}
                  </div>
                  {rating === trip.id && !given && (
                    <div className={styles.rate}>
                      <Rating label={`Stars for ${trip.title}`} value={draft} onChange={setDraft} size="lg" />
                      <Button size="sm" variant="primary" disabled={draft === 0} onClick={() => rate(trip.id, trip.title, draft)}>
                        Send rating
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setRating(null)}>
                        Not now
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
