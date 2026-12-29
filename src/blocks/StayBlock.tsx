"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar, Button, Calendar, Callout, Card, GuestPicker, ImageGallery, Rating, StickyFooter, useCurrency, useLocale } from "../index";
import type { DateRange, GuestCounts } from "../index";
import { photos } from "./photos";
import styles from "./StayBlock.module.css";

// A vacation stay with instant booking: the photos, what the place has, the host, the dates on a
// two-month calendar with the nights already taken, the guests and the price of the stay broken
// into nights, cleaning and service, and Reserve that confirms at once. On a wide screen the
// booking sits in a card beside the content; on a phone the price and Reserve stay at the bottom.
// The place, the host, the reviews and the prices are made up.
const PRICE = 980;
const CLEANING = 180;
const SERVICE = 0.1;
const MAX_GUESTS = 6;
const firstDay = new Date(2027, 1, 1);
const lastDay = new Date(2027, 2, 31);
// Nights already booked by someone else: checking out on one of them is allowed, sleeping on it is not.
const taken = ["2027-02-03", "2027-02-04", "2027-02-05", "2027-02-19", "2027-02-20", "2027-02-21", "2027-03-06", "2027-03-07"];
const keyOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const DAY = 86400000;
const nightsBetween = (start: Date, end: Date) => Math.round((Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) - Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) / DAY);
const nightsOf = (range: DateRange) => {
  if (!range.start || !range.end) return [];
  const count = nightsBetween(range.start, range.end);
  return Array.from({ length: Math.max(count, 0) }, (_, index) => new Date(range.start!.getFullYear(), range.start!.getMonth(), range.start!.getDate() + index));
};
const isTaken = (date: Date) => taken.includes(keyOf(date));

const gallery = [
  { src: photos.homePenthouse, alt: "Terrace with a view over the rooftops to the sea", caption: "Sea-view terrace" },
  { src: photos.homeStudio, alt: "Bright living room with a gray sofa, plants and a large window", caption: "Living room" },
  { src: photos.homeBalcony, alt: "Balconies full of plants on the front of the building", caption: "The building" },
];
const highlights = [
  { id: "view", title: "Terrace facing the sea", text: "Private, with a table for six and shade in the afternoon." },
  { id: "checkin", title: "Self check-in", text: "A code for the door arrives the day before." },
  { id: "cancel", title: "Full refund up to 7 days before", text: "After that, the stay is not refunded." },
];
const amenities = ["Wi-Fi 300 Mb", "Full kitchen", "Air conditioning", "Washer", "Free parking", "Workspace", "Beach chairs", "Crib on request"];
const reviews = [
  { id: "r1", name: "Ana", when: "November 2026", photo: photos.personAna, text: "The terrace at sunset is worth the trip. Clara left a map of the bakeries nearby." },
  { id: "r2", name: "Bruno", when: "October 2026", photo: photos.personBruno, text: "Spotless and quiet. The beach is a ten-minute walk downhill." },
];

export function StayBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  // "11–16 Feb" in the order and with the dash of each language; the lib types of the project predate formatRange.
  const span = (start: Date, end: Date) => {
    const format = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }) as Intl.DateTimeFormat & { formatRange?: (from: Date, to: Date) => string };
    return format.formatRange ? format.formatRange(start, end) : `${format.format(start)} – ${format.format(end)}`;
  };
  const [range, setRange] = useState<DateRange>({ start: new Date(2027, 1, 11), end: new Date(2027, 1, 16) });
  const [guests, setGuests] = useState<GuestCounts>({ adults: 2, children: 1 });
  const calendarRef = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState(false);
  const [booked, setBooked] = useState<string | null>(null);
  const [months, setMonths] = useState<1 | 2>(2);

  // Two months side by side do not fit a phone: one month there, two from 760 px up.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(max-width: 760px)");
    const update = () => setMonths(query.matches ? 1 : 2);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  const nights = nightsOf(range).length;
  const subtotal = PRICE * nights;
  // Whole currency units, so the parts add up to the total that is shown.
  const service = Math.round(subtotal * SERVICE);
  const total = nights ? subtotal + CLEANING + service : 0;
  const people = (guests.adults ?? 0) + (guests.children ?? 0);
  const dates = range.start && range.end ? span(range.start, range.end) : "";
  const nightsText = nights === 1 ? "1 night" : `${nights} nights`;
  const guestsText = people === 1 ? "1 guest" : `${people} guests`;

  // A checkout day may be a taken night (the other guest arrives that afternoon), but no night in
  // between may be taken: once a start is chosen, days past the next taken night are closed.
  const closed = (date: Date) => {
    if (range.start && !range.end && date > range.start) return nightsOf({ start: range.start, end: date }).some(isTaken);
    return isTaken(date);
  };
  const choose = (value: DateRange) => {
    setBooked(null);
    setRange(value);
  };
  const goToCalendar = () => {
    document.getElementById("stay-dates")?.scrollIntoView({ behavior: "smooth", block: "start" });
    calendarRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true });
  };
  const reserve = () => {
    if (!nights) return;
    setBooked(`${dates}, ${guestsText}`);
  };

  const reserveButton = (block: boolean) => (
    <Button block={block} variant="primary" disabled={!nights || booked !== null} onClick={reserve}>
      {booked ? "Reserved" : "Reserve"}
    </Button>
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>Entire home · Itapoã</p>
          <h1 className={styles.title}>Penthouse with a sea-view terrace</h1>
          <div className={styles.rating}>
            <Rating readOnly value={4.95} count={64} label="Rating" size="sm" />
          </div>
        </div>
        <Button variant="secondary" aria-pressed={saved} onClick={() => setSaved((value) => !value)}>
          {saved ? "Saved" : "Save"}
        </Button>
      </header>

      <ImageGallery images={gallery} layout="featured" label="Photos of the penthouse" className={styles.gallery} />

      <div className={styles.layout}>
        <div className={styles.main}>
          <section className={styles.section} aria-labelledby="stay-place">
            <h2 id="stay-place" className={styles.sectionTitle}>
              6 guests · 3 bedrooms · 2 baths
            </h2>
            <div className={styles.host}>
              <Avatar size="lg" src={photos.personClara} alt="" initials="CM" />
              <div>
                <p className={styles.strong}>Hosted by Clara</p>
                <p className={styles.muted}>Host for 6 years · replies within an hour</p>
              </div>
            </div>
          </section>

          <section className={styles.section} aria-label="Highlights">
            <ul className={styles.highlights}>
              {highlights.map((item) => (
                <li key={item.id}>
                  <p className={styles.strong}>{item.title}</p>
                  <p className={styles.muted}>{item.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.section} aria-labelledby="stay-about">
            <h2 id="stay-about" className={styles.sectionTitle}>
              About the place
            </h2>
            <p className={styles.prose}>
              Top floor of a three-story building from the 1920s, on the hill, with the whole terrace to yourself. The living room and the main bedroom open to the terrace, and the
              two other bedrooms face the trees at the back. The beach is ten minutes on foot.
            </p>
          </section>

          <section className={styles.section} aria-labelledby="stay-amenities">
            <h2 id="stay-amenities" className={styles.sectionTitle}>
              What the place has
            </h2>
            <ul className={styles.amenities}>
              {amenities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className={styles.section} aria-labelledby="stay-reviews">
            <h2 id="stay-reviews" className={styles.sectionTitle}>
              4.95 · 64 reviews
            </h2>
            <ul className={styles.reviews}>
              {reviews.map((review) => (
                <li key={review.id}>
                  <div className={styles.reviewer}>
                    <Avatar size="md" src={review.photo} alt="" initials={review.name.slice(0, 2)} />
                    <div>
                      <p className={styles.strong}>{review.name}</p>
                      <p className={styles.muted}>{review.when}</p>
                    </div>
                  </div>
                  <p className={styles.prose}>{review.text}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className={styles.section} aria-labelledby="stay-dates">
            <h2 id="stay-dates" className={styles.sectionTitle}>
              {nights ? `${nightsText} in Itapoã` : "Choose your dates"}
            </h2>
            <p className={styles.muted}>{nights ? dates : "Pick the check-in day, then the check-out day."}</p>
            <div className={styles.calendar} ref={calendarRef}>
              <Calendar mode="range" value={range} onChange={(value) => choose(value as DateRange)} numberOfMonths={months} defaultMonth={firstDay} min={firstDay} max={lastDay} isDateDisabled={closed} />
            </div>
          </section>

        </div>

        <aside className={styles.aside} aria-label="Booking">
          <Card padding="lg">
            <div className={styles.booking}>
              <p className={styles.price}>
                <strong>{money(PRICE)}</strong> <span className={styles.muted}>night</span>
              </p>
              <div className={styles.summary}>
                {/* The dates read as a field like Guests, and choosing them takes the person to the calendar. */}
                <div className={styles.dateField}>
                  <span id="stay-dates-label" className={styles.label}>
                    Dates
                  </span>
                  <button type="button" className={styles.dateTrigger} aria-labelledby="stay-dates-label stay-dates-value" onClick={goToCalendar}>
                    <span id="stay-dates-value">{dates || "Add dates"}</span>
                  </button>
                </div>
                <GuestPicker
                  value={guests}
                  onChange={(value) => {
                    setBooked(null);
                    setGuests(value);
                  }}
                  categories={["adults", "children", "infants"]}
                  maxTotal={MAX_GUESTS}
                />
              </div>
              {/* On a phone Reserve lives in the bar at the bottom; this one would repeat it. */}
              <div className={styles.cardReserve}>{reserveButton(true)}</div>
              {/* The status region stays on the page, so the booking is announced when it happens. */}
              <div role="status">
                {booked ? (
                  <Callout tone="success" title="Reserved">
                    {`${booked}. Clara sends the door code the day before.`}
                  </Callout>
                ) : (
                  <p className={styles.note}>{nights ? "Confirmed at once. Full refund if you cancel up to 7 days before." : "Choose the dates to see the total."}</p>
                )}
              </div>
              {nights > 0 && (
                <dl className={styles.fare}>
                  <div>
                    <dt>{`${money(PRICE)} × ${nightsText}`}</dt>
                    <dd>{money(subtotal)}</dd>
                  </div>
                  <div>
                    <dt>Cleaning</dt>
                    <dd>{money(CLEANING)}</dd>
                  </div>
                  <div>
                    <dt>Service</dt>
                    <dd>{money(service)}</dd>
                  </div>
                  <div className={styles.total}>
                    <dt>Total</dt>
                    <dd>{money(total)}</dd>
                  </div>
                </dl>
              )}
            </div>
          </Card>
        </aside>
      </div>

      <div className={styles.footer}>
        <StickyFooter
          start={
            <span className={styles.footerPrice}>
              <strong>{nights ? money(total) : `${money(PRICE)} night`}</strong>
              <span className={styles.muted}>{nights ? `${nightsText} · ${dates}` : "Add dates"}</span>
            </span>
          }
        >
          {reserveButton(false)}
        </StickyFooter>
      </div>
    </div>
  );
}
