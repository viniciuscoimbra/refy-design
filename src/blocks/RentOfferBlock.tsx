"use client";
import { useEffect, useRef, useState } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  Checkbox,
  Input,
  KeyValueList,
  NumberInput,
  PageHeader,
  Segmented,
  StickyFooter,
  Switch,
  Textarea,
  useCurrency,
  useLocale,
} from "../index";
import { photos } from "./photos";
import styles from "./RentOfferBlock.module.css";

// A rental offer, as the big rental apps ask it: first who will live there, then the rent you
// propose, the move-in date and what you ask in the apartment, and a note to the owner. The
// month's total follows the offer in a card beside the form (at the bottom on a phone). Once sent,
// the form gives way to what the owner sees. The owner answers yes or no; after a yes comes the
// credit check, and then a reservation. The address, prices and the person are made up.
const asked = { rent: 3200, fee: 640, tax: 118, insurance: 42 };
const fixed = asked.fee + asked.tax + asked.insurance;
// Fixed dates, so the screen is the same every time it opens.
const moveIns = [new Date(2027, 1, 1, 12), new Date(2027, 1, 15, 12), new Date(2027, 2, 1, 12)];
const changes = [
  { id: "paint", label: "Paint the walls" },
  { id: "cabinets", label: "Fix the kitchen cabinets" },
  { id: "furniture", label: "Take out the furniture left behind" },
];

export function RentOfferBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  const dateName = (date: Date) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(date);
  const dateShort = (date: Date) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);

  const [living, setLiving] = useState("couple");
  const [people, setPeople] = useState<number | null>(2);
  const [job, setJob] = useState("");
  const [pet, setPet] = useState(false);
  const [petKind, setPetKind] = useState("");
  const [rent, setRent] = useState<number | null>(3000);
  const [moveIn, setMoveIn] = useState("1");
  const [asks, setAsks] = useState<string[]>(["paint"]);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const jobRef = useRef<HTMLDivElement>(null);
  const rentRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  // After sending, the notice takes the focus, which also brings it into view on a phone.
  useEffect(() => {
    if (sent) sentRef.current?.focus();
  }, [sent]);

  const offer = rent ?? 0;
  const gap = asked.rent - offer;
  const jobError = tried && !job.trim() ? "Tell the owner what you do for a living." : undefined;
  const rentError = tried && !rent ? "Enter the rent you propose." : undefined;
  const peopleMissing = living !== "alone" && !people;
  const peopleError = tried && peopleMissing ? "Say how many people will live there." : undefined;
  const peopleRef = useRef<HTMLDivElement>(null);
  const send = () => {
    setTried(true);
    // Fields are checked in the order they appear, so the focus goes to the first one missing.
    if (peopleMissing) {
      peopleRef.current?.querySelector("input")?.focus();
      return;
    }
    if (!job.trim()) {
      jobRef.current?.querySelector("input")?.focus();
      return;
    }
    if (!rent) {
      rentRef.current?.querySelector("input")?.focus();
      return;
    }
    setSent(true);
  };
  // With the rent field empty there is no total to show: a total of the fees alone would mislead.
  const totalText = rent ? money(offer + fixed) : "–";
  const gapText = !rent ? "Enter the rent to see the total" : gap > 0 ? `${money(gap)} less per month than asked` : gap < 0 ? `${money(-gap)} more per month than asked` : "The rent asked";
  const lines = [
    { id: "rent", label: "Your rent", value: rent ? money(offer) : "–" },
    { id: "fee", label: "Building fee", value: money(asked.fee) },
    { id: "tax", label: "Property tax", value: money(asked.tax) },
    { id: "insurance", label: "Fire insurance", value: money(asked.insurance) },
  ];
  const sendButton = (block: boolean) =>
    sent ? (
      <Button block={block} variant="secondary" onClick={() => setSent(false)}>
        Edit offer
      </Button>
    ) : (
      <Button block={block} variant="primary" onClick={send}>
        Send offer
      </Button>
    );

  return (
    <div className={styles.page}>
      <PageHeader eyebrow="Offer · 214 Linden Street, Pinheiros" title="Make your offer" lead="The owner sees who will live there, the rent you propose and what you ask in the apartment, and then says yes or no." />
      <div className={styles.layout}>
        <div className={styles.main}>
          <div role="status">
            {sent && (
              <Callout ref={sentRef} tabIndex={-1} tone="success" title="Offer sent to the owner">
                {`${money(offer)} rent from ${dateName(moveIns[Number(moveIn)])}. If the owner says yes, the credit check comes next; after it, you can reserve the apartment for 10% of one month's rent (${money(Math.round(offer / 10))}).`}
              </Callout>
            )}
          </div>
          {sent ? (
            <section className={styles.section} aria-labelledby="offer-summary">
              <h2 id="offer-summary">What the owner sees</h2>
              <KeyValueList
                items={[
                  { id: "living", label: "Who will live there", value: living === "alone" ? "Just you" : `${people} people, ${living === "couple" ? "couple or family" : "friends"}` },
                  { id: "job", label: "What you do", value: job },
                  { id: "pet", label: "Pet", value: pet ? petKind.trim() || "Yes" : "No pets" },
                  { id: "rent", label: "Rent you propose", value: money(offer) },
                  { id: "move", label: "Move-in date", value: dateName(moveIns[Number(moveIn)]) },
                  { id: "asks", label: "What you ask in the apartment", value: asks.length ? changes.filter((item) => asks.includes(item.id)).map((item) => item.label).join(", ") : "Nothing" },
                  ...(note.trim() ? [{ id: "note", label: "Note", value: note.trim() }] : []),
                ]}
              />
            </section>
          ) : (
            <>
              <fieldset className={styles.section}>
                <legend>Who will live there</legend>
                <Segmented
                  label="Living"
                  block
                  value={living}
                  onChange={(value) => {
                    setLiving(value);
                    if (value === "alone") setPeople(1);
                    else if ((people ?? 0) < 2) setPeople(2);
                  }}
                  options={[
                    { value: "alone", label: "Alone" },
                    { value: "couple", label: "Couple or family" },
                    { value: "friends", label: "Friends" },
                  ]}
                />
                <div className={styles.pair}>
                  {living !== "alone" && (
                    <div ref={peopleRef}>
                      <NumberInput className={styles.fill} label="People, you included" value={people} onChange={setPeople} min={2} max={6} error={peopleError} />
                    </div>
                  )}
                  <div ref={jobRef}>
                    <Input label="What you do" hint="The owner reads it when deciding." value={job} onValueChange={setJob} error={jobError} block />
                  </div>
                </div>
                <Switch label="I have or plan to have a pet" checked={pet} onValueChange={setPet} />
                {pet && <Input label="Which pet" value={petKind} onValueChange={setPetKind} hint="This building allows pets." block />}
              </fieldset>
              <fieldset className={styles.section}>
                <legend>Rent you propose</legend>
                <div ref={rentRef}>
                  <NumberInput
                    className={styles.fill}
                    label="Rent per month"
                    value={rent}
                    onChange={setRent}
                    min={1000}
                    max={6000}
                    step={50}
                    formatOptions={{ style: "currency", currency, maximumFractionDigits: 0 }}
                    hint={`Asked: ${money(asked.rent)}. The building fee, property tax and insurance stay the same.`}
                    error={rentError}
                  />
                </div>
                <p className={styles.gap}>{gapText}</p>
              </fieldset>
              <fieldset className={styles.section}>
                <legend>Move-in date</legend>
                <Segmented label="Move in on" block value={moveIn} onChange={setMoveIn} options={moveIns.map((date, index) => ({ value: String(index), label: dateShort(date) }))} />
              </fieldset>
              <fieldset className={styles.section}>
                <legend>What you ask in the apartment</legend>
                <p className={styles.muted}>Optional. The owner can agree to all, some or none.</p>
                <div className={styles.checks}>
                  {changes.map((item) => (
                    <Checkbox key={item.id} label={item.label} checked={asks.includes(item.id)} onValueChange={(checked) => setAsks((list) => (checked ? [...list, item.id] : list.filter((id) => id !== item.id)))} />
                  ))}
                </div>
                <Textarea label="Note to the owner" placeholder="E.g. how long you plan to stay, if you work from home" value={note} onValueChange={setNote} maxLength={400} showCount block />
              </fieldset>
            </>
          )}
          {/* On a narrow screen the total comes after the form; the card beside it is hidden. */}
          <section className={`${styles.section} ${styles.inlineCost}`} aria-labelledby="offer-cost">
            <h2 id="offer-cost">Your month</h2>
            <KeyValueList items={[...lines, { id: "total", label: "Total", value: <strong>{totalText}</strong> }]} />
          </section>
        </div>
        <aside className={styles.aside} aria-label="Your offer">
          <Card padding="lg">
            <div className={styles.card}>
              <div className={styles.home}>
                <img src={photos.homeQuiet} alt="" />
                <div>
                  <strong>214 Linden Street</strong>
                  <span className={styles.muted}>{`Asked ${money(asked.rent + fixed)} per month`}</span>
                </div>
              </div>
              <div className={styles.totalLine}>
                <span className={styles.muted}>Your total per month</span>
                <strong className={styles.total}>{totalText}</strong>
                {sent ? <Badge tone="success">Sent</Badge> : <span className={styles.gap}>{gapText}</span>}
              </div>
              <KeyValueList items={lines} />
              {sendButton(true)}
              <p className={styles.muted}>{sent ? "The owner answers here. If they say yes, the credit check comes next." : "Sending is free and you can still change it. If the owner says yes, the credit check comes next."}</p>
            </div>
          </Card>
        </aside>
      </div>
      <div className={styles.footer}>
        <StickyFooter start={<span className={styles.footerTotal}>{rent ? `${money(offer + fixed)} per month` : "Enter the rent"}</span>}>{sendButton(false)}</StickyFooter>
      </div>
    </div>
  );
}
