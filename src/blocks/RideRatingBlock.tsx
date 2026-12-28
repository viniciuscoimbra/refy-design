"use client";
import { useState } from "react";
import { Avatar, Badge, Button, Card, Chip, ChipGroup, NumberInput, Rating, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./RideRatingBlock.module.css";

// After the ride: stars for the driver, what went well or wrong, a tip and the receipt beside it.
// Driver, places, times and prices are invented. The tip goes to the driver whole, as the big apps
// promise; the app sends the rating and the tip to the ride service.
type TipChoice = "none" | "2" | "4" | "6" | "other";
const FARE = 16.4;
const FEE = 2.5;
const words = ["", "Terrible", "Bad", "Okay", "Good", "Excellent"];
const good = ["Smooth driving", "Clean car", "Knew the way", "Great conversation", "Quiet ride"];
const bad = ["Late pickup", "Unsafe driving", "Car not clean", "Longer route", "Rude"];

function RouteThumb() {
  return (
    <svg className={styles.thumb} viewBox="200 80 420 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Route from 120 Acacia Street to 410 Linden Avenue">
      <rect x="200" y="80" width="420" height="300" className={styles.ground} />
      <path className={styles.blocks} d="M220 120h160v110H220zM420 130h100v70H420zM340 250h90v50H340zM520 270h120v70H520zM200 20h170v70H200zM420 20h110v80H420z" />
      <path className={styles.park} d="M150 250c60-10 120 0 140 40s-20 60-70 60-100-10-90-50 0-44 20-50Z" />
      {[110, 240, 360].map((y) => <path key={`h${y}`} className={styles.street} d={`M190 ${y}H630`} />)}
      {[300, 400, 560].map((x) => <path key={`v${x}`} className={styles.street} d={`M${x} 70V390`} />)}
      <path className={styles.routeHalo} d="M300 330V240H560V150" />
      <path className={styles.route} d="M300 330V240H560V150" />
      <circle className={styles.pickup} cx="300" cy="330" r="9" />
      <rect className={styles.destination} x="551" y="141" width="18" height="18" rx="4" />
    </svg>
  );
}

export function RideRatingBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [tipChoice, setTipChoice] = useState<TipChoice>("none");
  const [other, setOther] = useState<number | null>(null);
  const [sent, setSent] = useState(false);
  const tip = tipChoice === "none" ? 0 : tipChoice === "other" ? (other ?? 0) : Number(tipChoice);
  const total = FARE + FEE + tip;
  const happy = stars >= 4;
  const starsText = stars === 1 ? "1 star" : `${stars} stars`;

  const rate = (value: number) => {
    // The list of reasons changes side at four stars, so what was picked on the other side goes away.
    if (value >= 4 !== happy) setTags([]);
    setStars(value);
  };

  const receipt = (
    <Card padding="md" className={styles.receipt}>
      <RouteThumb />
      <div className={styles.stops}>
        <p>
          <span className={styles.dot} aria-hidden="true" />
          <span>120 Acacia Street</span>
          <span className={styles.time}>9:14 pm</span>
        </p>
        <p>
          <span className={styles.square} aria-hidden="true" />
          <span>410 Linden Avenue</span>
          <span className={styles.time}>9:26 pm</span>
        </p>
      </div>
      <dl className={styles.fare}>
        <div>
          <dt>Trip fare</dt>
          <dd>{money.format(FARE)}</dd>
        </div>
        <div>
          <dt>Booking fee</dt>
          <dd>{money.format(FEE)}</dd>
        </div>
        <div>
          <dt>Tip</dt>
          <dd>{money.format(tip)}</dd>
        </div>
        <div className={styles.total}>
          <dt>Total</dt>
          <dd>{money.format(total)}</dd>
        </div>
      </dl>
      <p className={styles.muted}>Economy · 2.9 km · 12 min · Card ending in 4242</p>
    </Card>
  );

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.header}>
          <Avatar size="xl" src={photos.personAna} alt="" initials="MS" />
          <p className={styles.eyebrow}>Today · Economy with Marta</p>
          <h1 className={styles.title}>{sent ? "Thanks for rating Marta" : "How was your ride?"}</h1>
        </header>

        {sent ? (
          <section className={styles.done} aria-label="Sent">
            <Badge tone="success" dot>
              Sent
            </Badge>
            <p className={styles.lead}>
              {tip > 0 ? `${starsText} and a tip of ${money.format(tip)}. All of the tip goes to Marta today.` : `${starsText}. You can add a tip for up to 30 days.`}
            </p>
            <Button variant="secondary" onClick={() => setSent(false)}>
              Change the rating
            </Button>
          </section>
        ) : (
          <>
            <div className={styles.stars}>
              <Rating label="Stars for Marta" value={stars} onChange={rate} size="lg" />
              <p className={styles.word} aria-hidden="true">
                {words[stars] || "Tap the stars"}
              </p>
            </div>

            {stars > 0 && (
              <ChipGroup label={happy ? "What went well?" : "What went wrong?"} mode="multiple" value={tags} onChange={(value) => setTags(value as string[])}>
                {(happy ? good : bad).map((tag) => (
                  <Chip key={tag} value={tag}>
                    {tag}
                  </Chip>
                ))}
              </ChipGroup>
            )}

            <section className={styles.tip} aria-labelledby="ride-tip">
              <div>
                <h2 id="ride-tip" className={styles.sectionTitle}>
                  Add a tip
                </h2>
                <p className={styles.muted}>All of it goes to Marta.</p>
              </div>
              <ChipGroup label="Tip" hideLabel mode="single" value={tipChoice} onChange={(value) => setTipChoice(value as TipChoice)}>
                <Chip value="none">
                  No tip
                </Chip>
                {[2, 4, 6].map((amount) => (
                  <Chip key={amount} value={String(amount)}>
                    {money.format(amount)}
                  </Chip>
                ))}
                <Chip value="other">
                  Other
                </Chip>
              </ChipGroup>
              {tipChoice === "other" && (
                <NumberInput label="Tip amount" value={other} onChange={setOther} min={0} max={100} step={1} formatOptions={{ style: "currency", currency }} />
              )}
            </section>

            <div className={styles.send}>
              <p className={styles.sum}>
                <span>Total</span>
                <strong>{money.format(total)}</strong>
              </p>
              <Button block variant="primary" disabled={stars === 0} onClick={() => setSent(true)}>
                Send
              </Button>
              <p className={styles.muted}>{stars === 0 ? "Choose the stars to send." : "Marta sees the stars only with the ratings of other trips."}</p>
            </div>
          </>
        )}
      </main>
      <aside className={styles.aside} aria-label="Receipt">
        {receipt}
      </aside>
    </div>
  );
}
