"use client";
import { useEffect, useRef, useState } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  ChoiceCard,
  ChoiceCardGroup,
  Drawer,
  KeyValueList,
  MediaGallery,
  PageHeader,
  Segmented,
  StickyFooter,
  useCurrency,
  useLocale,
} from "../index";
import { photos } from "./photos";
import styles from "./ListingBlock.module.css";

// A rental listing: photos, the facts that decide (size, rooms, parking, pets), the monthly cost
// broken into its parts with the total, the description and the building, and a visit booked in a
// side panel. On a wide screen the cost sits in a card beside the content; on a narrow one the total
// and the visit button stay at the bottom. The address, prices and the agent are made up.
const gallery = [
  { src: photos.homeQuiet, alt: "Living room with large windows facing the trees" },
  { src: photos.homeStudio, alt: "Living room with a gray sofa and a large plant" },
  { src: photos.homeBalcony, alt: "Building with balconies full of plants" },
  { src: photos.homePenthouse, alt: "Balcony overlooking the sea and the town" },
];
const costs = [
  { id: "rent", label: "Rent", value: 3200 },
  { id: "condo", label: "Building fee", value: 640 },
  { id: "tax", label: "Property tax", value: 118 },
  { id: "insurance", label: "Fire insurance", value: 42 },
];
const total = costs.reduce((sum, item) => sum + item.value, 0);
const facts = [
  { id: "size", label: "Size", value: "78 m²" },
  { id: "rooms", label: "Bedrooms", value: "2, one suite" },
  { id: "bath", label: "Bathrooms", value: "2" },
  { id: "parking", label: "Parking", value: "1 space" },
  { id: "floor", label: "Floor", value: "6th of 12" },
  { id: "pets", label: "Pets", value: "Yes, allowed" },
];
const amenities = ["Furnished kitchen", "Balcony", "Elevator", "Doorman 24 h", "Gym", "Bike storage"];
// Visits on the five days after a fixed date, so the screen is the same every time it opens.
const days = [11, 12, 13, 14, 15].map((day) => new Date(2027, 0, day, 12));
const slots = [
  { id: "09:00", taken: false },
  { id: "10:30", taken: true },
  { id: "14:00", taken: false },
  { id: "16:30", taken: false },
  { id: "18:00", taken: false },
];

export function ListingBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  const dayName = (date: Date) => new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(date);
  const dayShort = (date: Date) => new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric" }).format(date);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState("0");
  const [slot, setSlot] = useState("");
  const [visit, setVisit] = useState<{ day: string; slot: string } | null>(null);

  const book = () => {
    if (!slot) return;
    setVisit({ day, slot });
    setOpen(false);
  };
  // The confirmation enters the status region only after the panel leaves the page: while an
  // aria-modal dialog is open, screen readers ignore changes outside it, and the panel stays
  // during its closing animation. The wait looks at this panel's own content, not at any dialog on
  // the page, and gives up after two seconds so the notice always shows.
  const sheetRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(visit);
  useEffect(() => {
    if (open) return;
    let frame = 0;
    const until = performance.now() + 2000;
    const settle = () => {
      if (sheetRef.current?.isConnected && performance.now() < until) frame = requestAnimationFrame(settle);
      else setShown(visit);
    };
    settle();
    return () => cancelAnimationFrame(frame);
  }, [open, visit]);
  const visitText = shown ? `${dayName(days[Number(shown.day)])}, ${shown.slot}` : "";
  const visitButton = (block: boolean) => (
    <Button block={block} variant="primary" onClick={() => setOpen(true)}>
      {visit ? "Change visit" : "Schedule a visit"}
    </Button>
  );

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Apartment for rent · Pinheiros"
        title="Two bedrooms with a view of the trees"
        lead="214 Linden Street, São Paulo"
        actions={
          <Button variant="secondary" aria-pressed={saved} onClick={() => setSaved((value) => !value)}>
            {saved ? "Saved" : "Save"}
          </Button>
        }
      />
      <div className={styles.layout}>
        <div className={styles.main}>
          <MediaGallery items={gallery} aspectRatio="16 / 10" aria-label="Apartment photos" />
          <div className={styles.badges}>
            <Badge tone="success">Available now</Badge>
            <Badge>Pets allowed</Badge>
            <Badge>Near the subway</Badge>
          </div>
          {/* The status region stays on the page, so a new or changed visit is announced. */}
          <div role="status">
            {shown && (
              <Callout tone="success" title="Visit scheduled">
                {`${visitText}. The agent confirms by message the day before.`}
              </Callout>
            )}
          </div>
          <section className={styles.section} aria-labelledby="listing-facts">
            <h2 id="listing-facts">The apartment</h2>
            <KeyValueList layout="columns" items={facts} />
          </section>
          <section className={styles.section} aria-labelledby="listing-about">
            <h2 id="listing-about">About</h2>
            <p>
              Back-facing unit on the 6th floor, so the street noise stays out. The living room opens to a balcony that gets the morning sun, and both bedrooms
              have built-in wardrobes. Two blocks from the subway and five minutes on foot from the park.
            </p>
          </section>
          <section className={styles.section} aria-labelledby="listing-building">
            <h2 id="listing-building">In the building</h2>
            <ul className={styles.amenities}>
              {amenities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          {/* On a narrow screen the cost comes after the content; the card beside it is hidden. */}
          <section className={`${styles.section} ${styles.inlineCost}`} aria-labelledby="listing-cost">
            <h2 id="listing-cost">Monthly cost</h2>
            <KeyValueList items={[...costs.map((item) => ({ ...item, value: money(item.value) })), { id: "total", label: "Total", value: <strong>{money(total)}</strong> }]} />
          </section>
        </div>
        <aside className={styles.aside} aria-label="Monthly cost and visit">
          <Card padding="lg">
            <div className={styles.costCard}>
              <div>
                <span className={styles.muted}>Total per month</span>
                <strong className={styles.total}>{money(total)}</strong>
              </div>
              <KeyValueList items={costs.map((item) => ({ ...item, value: money(item.value) }))} />
              {visitButton(true)}
              <p className={styles.muted}>Visits last 30 minutes, with the agent. No fee to visit.</p>
            </div>
          </Card>
        </aside>
      </div>
      <div className={styles.footer}>
        <StickyFooter start={<span className={styles.footerTotal}>{`${money(total)} per month`}</span>}>{visitButton(false)}</StickyFooter>
      </div>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        side="right"
        title="Schedule a visit"
        footer={
          <Button block variant="primary" disabled={!slot} onClick={book}>
            {slot ? `Confirm ${dayName(days[Number(day)])}, ${slot}` : "Choose a time"}
          </Button>
        }
      >
        <div ref={sheetRef} className={styles.sheet}>
          <Segmented
            label="Day"
            block
            value={day}
            onChange={(value) => {
              if (value === day) return;
              setDay(value);
              setSlot("");
            }}
            options={days.map((date, index) => ({ value: String(index), label: dayShort(date) }))}
          />
          {/* An empty list, not "": the group reads "" as a choice and takes every card out of the Tab order. */}
          <ChoiceCardGroup label="Time" value={slot || []} onChange={(value) => setSlot(String(value))} columns={1}>
            {slots.map((item) => {
              const taken = item.taken && day === "0";
              return <ChoiceCard key={item.id} value={item.id} title={item.id} description={taken ? "Already booked" : "With the agent"} disabled={taken} />;
            })}
          </ChoiceCardGroup>
        </div>
      </Drawer>
    </div>
  );
}
