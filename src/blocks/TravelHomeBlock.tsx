"use client";
import { useRef, useState } from "react";
import { Button, IconButton, Input, ToastRegion, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./TravelHomeBlock.module.css";

// The home of a booking app: the search on the brand's blue band, the trip you were planning
// one tap away, stays with a star score out of five, the old price struck and free cancellation in
// green, and two destinations as large photos. Places, scores and prices are invented.
const stays = [
  { id: "s1", name: "Brick loft with tall windows", place: "Old Town · 1.2 km from the center", score: 4.8, reviews: 212, price: 473, was: 560, photo: photos.stayLoft, cancel: true },
  { id: "s2", name: "Hotel room by the square", place: "Old Town · 300 m from the center", score: 4.6, reviews: 98, price: 330, was: 0, photo: photos.stayRoom, cancel: true },
  { id: "s3", name: "Porch with a sea view", place: "Seafront · 2.4 km from the center", score: 4.9, reviews: 64, price: 860, was: 990, photo: photos.stayBeach, cancel: false },
  { id: "s4", name: "Cabin in the pines", place: "Hillside · 3.1 km from the center", score: 4.7, reviews: 143, price: 237, was: 0, photo: photos.stayCabin, cancel: true },
];
const places = [
  { id: "d1", name: "Seafront", detail: "418 stays · from", price: 190, photo: photos.tripBeach },
  { id: "d2", name: "Highlands", detail: "126 stays · from", price: 160, photo: photos.tripMountains },
];
const HEART = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z";
const STAR = "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z";
const PIN = "M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z";
const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** The deals are for the dates in the search: Feb 12 to Feb 15. */
const NIGHTS = 3;

export function TravelHomeBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  const score = (value: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(value);
  const [where, setWhere] = useState("Old Town");
  const searchRef = useRef<HTMLFormElement>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [toasts, setToasts] = useState<{ id: string; title: string }[]>([]);
  const say = (title: string) => setToasts([{ id: `${title}-${Date.now()}`, title }]);
  return (
    <div className={styles.root}>
      <div className={styles.page}>
        <section className={styles.band} aria-labelledby="travel-title">
          <div className={styles.bandInner}>
            <p className={styles.brand}>Estadia</p>
            <h1 id="travel-title" className={styles.title}>Find a place to stay</h1>
            <p className={styles.lead}>Homes, rooms and hotels, with the total price before you book.</p>
            <form
              ref={searchRef}
              className={styles.search}
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                say(where.trim() ? `Results for ${where.trim()} open here.` : "Type where you are going.");
              }}
            >
              <div className={styles.where}>
                <Input label="Where to" value={where} onValueChange={setWhere} prefix={icon(PIN)} block />
              </div>
              {[
                { label: "Dates", value: "Feb 12 – Feb 15", opens: "The calendar opens here." },
                { label: "Guests", value: "2 adults · 1 room", opens: "Guests and rooms open here." },
              ].map((pick) => (
                <div key={pick.label} className={styles.pick}>
                  <span className={styles.pickLabel} aria-hidden="true">{pick.label}</span>
                  <button type="button" className={styles.pickBox} aria-label={`${pick.label}, ${pick.value}`} onClick={() => say(pick.opens)}>
                    {pick.value}
                  </button>
                </div>
              ))}
              <Button type="submit" variant="primary" className={styles.go}>Search</Button>
            </form>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="travel-deals">
          <div className={styles.sectionHead}>
            <h2 id="travel-deals" className={styles.sectionTitle}>Weekend deals</h2>
            <p className={styles.sectionNote}>Feb 12 – Feb 15 · 3 nights</p>
          </div>
          <ul className={styles.stays}>
            {stays.map((stay) => {
              const isSaved = saved.includes(stay.id);
              return (
                <li key={stay.id} className={styles.stay}>
                  <div className={styles.stayPhoto}>
                    <img src={stay.photo} alt="" />
                    <span className={styles.save} data-on={isSaved || undefined}>
                      <IconButton
                        aria-label={isSaved ? `Remove ${stay.name} from saved` : `Save ${stay.name}`}
                        variant="ghost"
                        size="sm"
                        icon={icon(HEART)}
                        onClick={() => setSaved((list) => (isSaved ? list.filter((id) => id !== stay.id) : [...list, stay.id]))}
                      />
                    </span>
                  </div>
                  <div className={styles.stayBody}>
                    <h3 className={styles.stayName}>
                      <button type="button" className={styles.stayLink} onClick={() => say(`${stay.name}: the stay opens here.`)}>{stay.name}</button>
                    </h3>
                    <p className={styles.stayPlace}>{stay.place}</p>
                    <p className={styles.rating}>
                      <span className={styles.score}><svg className={styles.star} viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>{score(stay.score)}</span>
                      <span className={styles.reviews}>{stay.reviews} reviews</span>
                    </p>
                    {stay.cancel ? <p className={styles.cancel}>Free cancellation</p> : null}
                    <p className={styles.price}>
                      <strong>{money(stay.price * NIGHTS)}</strong>
                      {stay.was ? (
                        <s className={styles.was}>
                          <span className={styles.hidden}>Before:</span> {money(stay.was * NIGHTS)}
                        </s>
                      ) : null}
                      <span className={styles.per}>for 3 nights</span>
                      <span className={styles.night}>
                        <span>{money(stay.price)}</span>
                        <span>per night</span>
                      </span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="travel-continue">
          <h2 id="travel-continue" className={styles.sectionTitle}>Continue your search</h2>
          <button type="button" className={styles.recent} onClick={() => say("Your search for Old Town opens again here.")}>
            <span className={styles.recentIcon}>{icon(PIN)}</span>
            <span className={styles.recentText}>
              <strong>Stays in Old Town</strong>
              <span>Feb 12 – Feb 15 · 2 adults</span>
            </span>
            <span className={styles.recentGo} aria-hidden="true">{icon("M9 6l6 6-6 6")}</span>
          </button>
        </section>

        <section className={styles.section} aria-labelledby="travel-places">
          <h2 id="travel-places" className={styles.sectionTitle}>Where people are going</h2>
          <ul className={styles.places}>
            {places.map((place) => (
              <li key={place.id}>
                <button type="button" className={styles.place} onClick={() => {
                  setWhere(place.name);
                  const go = searchRef.current?.querySelector<HTMLButtonElement>('button[type="submit"]');
                  go?.scrollIntoView({ block: "center" });
                  go?.focus({ preventScroll: true });
                  say(`${place.name} is in the search. Now just search.`);
                }}>
                  <img src={place.photo} alt="" />
                  <span className={styles.placeText}>
                    <strong>{place.name}</strong>
                    <span>{place.detail} {money(place.price)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <ToastRegion toasts={toasts} onDismiss={() => setToasts([])} />
    </div>
  );
}
