"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar, Badge, Button, Card, Chip, ChipGroup, IconButton, Rating, Textarea, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./OrderRatingBlock.module.css";

// After the delivery: stars for the food, a like or a dislike on each item, the courier rated apart
// (the store does not choose who delivers), an optional note and the order beside it. Store, courier,
// items and prices are invented; the app sends the rating to the store and to the delivery service.
const glyph = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);
const thumbUp = glyph("M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.3 20H7");
const thumbDown = glyph("M17 13V4h3v9zM17 13l-4 8a2 2 0 0 1-2-2v-4H5.5a2 2 0 0 1-2-2.3l1.2-7A2 2 0 0 1 6.7 4H17");

type Vote = "up" | "down" | null;
const FEE = 5.9;
const items = [
  { id: "tea", name: "Tea for two", detail: "Green tea", units: 1, price: 42, photo: photos.shopTeapot },
  { id: "coffee", name: "Filter coffee", detail: "240 ml", units: 2, price: 9.5, photo: photos.shopMug },
];
const words = ["", "Terrible", "Bad", "Okay", "Good", "Excellent"];
const foodGood = ["Tasty", "Still warm", "Good portion", "Well packed"];
const foodBad = ["Arrived cold", "Small portion", "Missing item", "Spilled"];
const courierGood = ["On time", "Kind", "Followed the notes"];
const courierBad = ["Late", "Wrong address", "Package opened"];

export function OrderRatingBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);
  const [stars, setStars] = useState(0);
  const [foodTags, setFoodTags] = useState<string[]>([]);
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  const [courier, setCourier] = useState<Vote>(null);
  const [courierTags, setCourierTags] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Sending removes the button that had focus: the focus goes to the new title, which is read out.
  useEffect(() => {
    if (sent) titleRef.current?.focus();
  }, [sent]);
  const happy = stars >= 4;
  const subtotal = items.reduce((sum, item) => sum + item.units * item.price * 100, 0) / 100;

  const rate = (value: number) => {
    // The reasons change side at four stars, so what was picked on the other side goes away.
    if (value >= 4 !== happy) setFoodTags([]);
    setStars(value);
  };
  const vote = (id: string, value: Vote) => setVotes((map) => ({ ...map, [id]: map[id] === value ? null : value }));
  const rateCourier = (value: Vote) => {
    if (value !== courier) setCourierTags([]);
    setCourier((current) => (current === value ? null : value));
  };
  const liked = Object.values(votes).filter((value) => value === "up").length;
  const starsText = stars === 1 ? "1 star" : `${stars} stars`;
  const likedText = liked === 1 ? "1 item liked" : `${liked} items liked`;

  const order = (
    <Card padding="md" className={styles.order}>
      <div className={styles.store}>
        <span className={styles.storeMark} aria-hidden="true">
          CB
        </span>
        <div>
          <p className={styles.storeName}>Casa Bosque</p>
          <p className={styles.muted}>Order 4821 · delivered at 6:42 pm</p>
        </div>
      </div>
      <ul className={styles.lines}>
        {items.map((item) => (
          <li key={item.id}>
            <span className={styles.qty}>{`${item.units}×`}</span>
            <span>{item.name}</span>
            <span className={styles.figure}>{money(item.units * item.price)}</span>
          </li>
        ))}
      </ul>
      <dl className={styles.fare}>
        <div>
          <dt>Items</dt>
          <dd>{money(subtotal)}</dd>
        </div>
        <div>
          <dt>Delivery</dt>
          <dd>{money(FEE)}</dd>
        </div>
        <div className={styles.total}>
          <dt>Total</dt>
          <dd>{money(subtotal + FEE)}</dd>
        </div>
      </dl>
      <p className={styles.muted}>Paid with Pix · 1.8 km · 26 min</p>
    </Card>
  );

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Casa Bosque · today</p>
          <h1 ref={titleRef} tabIndex={-1} className={styles.title}>{sent ? "Thanks for rating your order" : "How was your order?"}</h1>
        </header>

        {sent ? (
          <section className={styles.done} aria-label="Sent">
            <Badge tone="success" dot>
              Sent
            </Badge>
            <p className={styles.lead}>
              {liked ? `${starsText} for Casa Bosque, ${likedText}.` : `${starsText} for Casa Bosque.`} {"The store reads the note; Bruno sees only the thumb you gave him."}
            </p>
            <Button variant="secondary" onClick={() => setSent(false)}>
              Change the rating
            </Button>
          </section>
        ) : (
          <>
            <section className={styles.block} aria-labelledby="order-food">
              <h2 id="order-food" className={styles.sectionTitle}>
                The food
              </h2>
              <div className={styles.stars}>
                <Rating label="Stars for Casa Bosque" value={stars} onChange={rate} size="lg" />
                <p className={styles.word} data-chosen={words[stars] ? "" : undefined} aria-hidden="true">
                  {words[stars] || "Choose from 1 to 5 stars"}
                </p>
              </div>
              {stars > 0 && (
                <ChipGroup label={happy ? "What was good?" : "What went wrong?"} mode="multiple" value={foodTags} onChange={(value) => setFoodTags(value as string[])}>
                  {(happy ? foodGood : foodBad).map((tag) => (
                    <Chip key={tag} value={tag}>
                      {tag}
                    </Chip>
                  ))}
                </ChipGroup>
              )}
              <ul className={styles.items} aria-label="Each item">
                {items.map((item) => (
                  <li key={item.id} className={styles.item}>
                    <img className={styles.photo} src={item.photo} alt="" />
                    <span className={styles.itemText}>
                      <span className={styles.itemName}>{item.name}</span>
                      <span className={styles.muted}>{item.units > 1 ? `${item.units} × ${item.detail}` : item.detail}</span>
                    </span>
                    <span className={styles.thumbs}>
                      <IconButton variant="outline" size="lg" icon={thumbUp} aria-label={`Liked ${item.name}`} aria-pressed={votes[item.id] === "up"} onClick={() => vote(item.id, "up")} />
                      <IconButton variant="outline" size="lg" icon={thumbDown} aria-label={`Did not like ${item.name}`} aria-pressed={votes[item.id] === "down"} onClick={() => vote(item.id, "down")} />
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className={styles.block} aria-labelledby="order-courier">
              <div className={styles.courier}>
                <Avatar size="lg" src={photos.personBruno} alt="" initials="BR" />
                <div className={styles.itemText}>
                  <h2 id="order-courier" className={styles.sectionTitle}>
                    Delivery by Bruno
                  </h2>
                  <p className={styles.muted}>Motorcycle · arrived 4 min early</p>
                </div>
                <span className={styles.thumbs}>
                  <IconButton variant="outline" size="lg" icon={thumbUp} aria-label="Good delivery" aria-pressed={courier === "up"} onClick={() => rateCourier("up")} />
                  <IconButton variant="outline" size="lg" icon={thumbDown} aria-label="Bad delivery" aria-pressed={courier === "down"} onClick={() => rateCourier("down")} />
                </span>
              </div>
              {courier && (
                <ChipGroup label={courier === "up" ? "What did Bruno do well?" : "What went wrong with the delivery?"} mode="multiple" value={courierTags} onChange={(value) => setCourierTags(value as string[])}>
                  {(courier === "up" ? courierGood : courierBad).map((tag) => (
                    <Chip key={tag} value={tag}>
                      {tag}
                    </Chip>
                  ))}
                </ChipGroup>
              )}
            </section>

            <Textarea label="A note for the store" hint="Optional. The store sees it with the order." value={note} onChange={(event) => setNote(event.target.value)} maxLength={280} showCount rows={3} />

            <div className={styles.send}>
              <Button block variant="primary" disabled={stars === 0} onClick={() => setSent(true)}>
                Send rating
              </Button>
              <p className={styles.muted}>{stars === 0 ? "Choose the stars for the food to send." : "You can change it for 7 days."}</p>
            </div>
          </>
        )}
      </main>
      <aside className={styles.aside} aria-label="Order">
        {order}
      </aside>
    </div>
  );
}
