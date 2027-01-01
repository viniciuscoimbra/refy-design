"use client";
import { useEffect, useRef, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Callout,
  Checkbox,
  ChoiceCard,
  ChoiceCardGroup,
  Drawer,
  KeyValueList,
  NumberInput,
  PageHeader,
  Quote,
  Textarea,
  useCurrency,
  useLocale,
} from "../index";
import { photos } from "./photos";
import styles from "./OfferReviewBlock.module.css";

// The owner's side of a rental offer: the offers received for one apartment in a list, and the
// chosen one in full (who will live there, the rent offered against the rent asked, the move-in
// date, what is asked in the apartment and the note). Accepting, answering with another value or
// declining each open a side panel that shows what goes back to the person. Accepting one puts the
// others on hold while that person's credit check runs. On a phone the list and the offer are two
// views, with a way back. The people, the address and the prices are made up.
type Change = "paint" | "cabinets" | "furniture";
type Offer = {
  id: string;
  name: string;
  photo: string;
  job: string;
  living: string;
  pet: string;
  rent: number;
  moveIn: Date;
  received: Date;
  asks: Change[];
  note: string;
};
type Answer = { kind: "accepted"; asks: Change[]; withdrawn: Record<string, Answer> } | { kind: "countered"; rent: number; asks: Change[] } | { kind: "declined"; reason: string };

const askedRent = 3200;
const changeLabel: Record<Change, string> = {
  paint: "Paint the walls",
  cabinets: "Fix the kitchen cabinets",
  furniture: "Take out the furniture left behind",
};
// Fixed dates, so the screen is the same every time it opens.
const offers: Offer[] = [
  { id: "marina", name: "Marina Alves", photo: photos.personAna, job: "Architect", living: "Couple, 2 people", pet: "A cat", rent: 3000, moveIn: new Date(2027, 1, 15, 12), received: new Date(2026, 11, 31, 12), asks: ["paint"], note: "We both work from home two days a week, so the quiet side of the building is what sold us. We'd stay for at least two years." },
  { id: "diego", name: "Diego Ramos", photo: photos.personBruno, job: "Software developer", living: "Alone", pet: "No pets", rent: 3200, moveIn: new Date(2027, 2, 1, 12), received: new Date(2026, 11, 30, 12), asks: [], note: "I can move in on the first of March and I'm happy with the apartment as it is." },
  { id: "paula", name: "Paula Lima", photo: photos.personClara, job: "Nurse", living: "Friends, 2 people", pet: "No pets", rent: 2900, moveIn: new Date(2027, 1, 1, 12), received: new Date(2026, 11, 29, 12), asks: ["paint", "furniture"], note: "We work shifts at the hospital nearby. If the furniture can go before we move, we'd bring our own." },
];
const reasons = [
  { id: "value", label: "The rent is too low" },
  { id: "date", label: "The move-in date doesn't work" },
  { id: "changes", label: "I can't do what was asked in the apartment" },
  { id: "other", label: "I chose another offer" },
];
type Panel = "accept" | "counter" | "decline";

export function OfferReviewBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  const dateName = (date: Date) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(date);
  const dateShort = (date: Date) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);

  const [current, setCurrent] = useState("marina");
  const [view, setView] = useState<"list" | "offer">("list");
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [panel, setPanel] = useState<Panel | null>(null);
  const [agreed, setAgreed] = useState<Change[]>([]);
  const [counter, setCounter] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const offer = offers.find((item) => item.id === current) ?? offers[0];
  const answer = answers[offer.id];
  const first = (item: Offer) => item.name.split(" ")[0];
  // One apartment, one tenant: while an accepted offer goes through the credit check, the others wait.
  const acceptedId = Object.keys(answers).find((id) => answers[id].kind === "accepted");
  const accepted = offers.find((item) => item.id === acceptedId);
  const acceptedAnswer = acceptedId ? answers[acceptedId] : undefined;
  const onHold = Boolean(accepted && accepted.id !== offer.id && !answer);
  // A counter-offer still open would let a second person say yes: accepting withdraws it, and that
  // person waits with the others.
  const countered = offers.filter((item) => item.id !== offer.id && answers[item.id]?.kind === "countered");
  const others = offers.filter((item) => item.id !== offer.id && (!answers[item.id] || answers[item.id].kind === "countered")).length;

  const rootRef = useRef<HTMLDivElement>(null);
  const focus = (selector: string) => requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>(selector)?.focus());
  const sheetRef = useRef<HTMLDivElement>(null);
  const open = (kind: Panel) => {
    setAgreed(offer.asks);
    setCounter(Math.round((offer.rent + askedRent) / 2 / 50) * 50);
    setReason("");
    setNote("");
    setPanel(kind);
  };
  // The panel's first field takes the focus once it is open, not its close button.
  useEffect(() => {
    if (!panel) return;
    const timer = window.setTimeout(() => sheetRef.current?.querySelector<HTMLElement>("input:not([type=hidden]), textarea, [role=radio]")?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [panel]);
  const [pendingFocus, setPendingFocus] = useState(false);
  const confirm = () => {
    if (panel === "accept")
      setAnswers((all) => {
        // The withdrawn counter-offers are kept, so undoing the acceptance sends them back.
        const withdrawn: Record<string, Answer> = {};
        for (const item of countered) withdrawn[item.id] = all[item.id];
        const next: Record<string, Answer> = { ...all, [offer.id]: { kind: "accepted", asks: agreed, withdrawn } };
        for (const item of countered) delete next[item.id];
        return next;
      });
    if (panel === "counter" && counter) setAnswers((all) => ({ ...all, [offer.id]: { kind: "countered", rent: counter, asks: agreed } }));
    if (panel === "decline" && reason) setAnswers((all) => ({ ...all, [offer.id]: { kind: "declined", reason } }));
    setPanel(null);
    setPendingFocus(true);
  };
  const clear = () => {
    setAnswers((all) => {
      const prev = all[offer.id];
      const next = { ...all, ...(prev?.kind === "accepted" ? prev.withdrawn : {}) };
      delete next[offer.id];
      return next;
    });
    // With another offer accepted, this one goes on hold and its buttons leave: the note takes the focus.
    focus("[data-hold], [data-actions] button");
  };

  // The answer enters the status region only after the panel leaves the page: while an aria-modal
  // dialog is open, screen readers ignore changes outside it. The wait looks at this panel's own
  // content and gives up after two seconds, so the notice always shows. Then the notice takes the
  // focus, because the button that opened the panel is gone.
  const [said, setSaid] = useState<Answer | undefined>(answer);
  useEffect(() => {
    if (panel) return;
    let frame = 0;
    const until = performance.now() + 2000;
    const settle = () => {
      if (sheetRef.current?.isConnected && performance.now() < until) frame = requestAnimationFrame(settle);
      else {
        setSaid(answer);
        if (pendingFocus) {
          setPendingFocus(false);
          focus("[data-said]");
        }
      }
    };
    settle();
    return () => cancelAnimationFrame(frame);
  }, [panel, answer, pendingFocus]);

  const badge = (item: Offer) => {
    const a = answers[item.id];
    if (a?.kind === "accepted") return <Badge tone="success">Accepted</Badge>;
    if (a?.kind === "countered") return <Badge tone="warn">Counter-offer sent</Badge>;
    if (a?.kind === "declined") return <Badge>Declined</Badge>;
    if (acceptedId) return <Badge>On hold</Badge>;
    return <Badge tone="info">New</Badge>;
  };
  const status = () => {
    if (!said) return null;
    const name = first(offer);
    if (said.kind === "accepted")
      return (
        <Callout data-said="" tabIndex={-1} tone="success" title={`You accepted ${name}'s offer`}>
          {`${money(offer.rent)} from ${dateName(offer.moveIn)}. The credit check of ${name} starts now, and the contract comes after it. The other offers wait until then.`}
        </Callout>
      );
    if (said.kind === "countered")
      return (
        <Callout data-said="" tabIndex={-1} tone="info" title={`Counter-offer sent to ${name}`}>
          {`You asked ${money(said.rent)}. ${name} can accept it, answer with another value or give up.`}
        </Callout>
      );
    return (
      <Callout data-said="" tabIndex={-1} tone="note" title={`You declined ${name}'s offer`}>
        {`Reason sent: ${reasons.find((item) => item.id === said.reason)?.label.toLowerCase()}.`}
      </Callout>
    );
  };
  const name = first(offer);
  const gap = askedRent - offer.rent;
  const panelTitle = panel === "accept" ? `Accept ${name}'s offer` : panel === "counter" ? `Answer ${name} with another value` : `Decline ${name}'s offer`;
  const panelAction = panel === "accept" ? "Accept offer" : panel === "counter" ? (counter ? `Send ${money(counter)}` : "Enter a value") : reason ? "Decline offer" : "Choose a reason";
  const description = (item: Offer) => `${money(item.rent)} · from ${dateShort(item.moveIn)} · received ${dateShort(item.received)}`;

  return (
    <div className={styles.page} ref={rootRef}>
      <PageHeader eyebrow="Your listing · 214 Linden Street" title="Offers received" lead={`You asked ${money(askedRent)} of rent. Accepting an offer starts the credit check of that person.`} />
      <div className={styles.layout} data-view={view}>
        <ChoiceCardGroup label="Offers" value={current} onChange={(value) => setCurrent(String(value))} columns={1} className={styles.list}>
          {offers.map((item) => (
            <ChoiceCard key={item.id} value={item.id} icon={<Avatar src={item.photo} alt="" size="md" />} title={item.name} description={description(item)} meta={badge(item)} />
          ))}
        </ChoiceCardGroup>
        {/* On a phone the list opens each offer in its own view, so what changes is in sight. */}
        <ul className={styles.phoneList} aria-label="Offers">
          {offers.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                data-open={item.id}
                className={styles.phoneItem}
                onClick={() => {
                  setCurrent(item.id);
                  setView("offer");
                  focus("#offer-name");
                }}
              >
                <Avatar src={item.photo} alt="" size="md" />
                <span className={styles.phoneText}>
                  <strong>{item.name}</strong>
                  <span>{description(item)}</span>
                </span>
                {badge(item)}
              </button>
            </li>
          ))}
        </ul>
        <section className={styles.detail} aria-labelledby="offer-name">
          <div className={styles.back}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setView("list");
                focus(`[data-open="${offer.id}"]`);
              }}
            >
              ← Back to offers
            </Button>
          </div>
          <header className={styles.person}>
            <Avatar src={offer.photo} alt="" size="lg" />
            <div>
              <h2 id="offer-name" tabIndex={-1}>
                {offer.name}
              </h2>
              <p className={styles.muted}>{`${offer.job} · received ${dateName(offer.received)}`}</p>
            </div>
            {badge(offer)}
          </header>
          <div role="status">{status()}</div>
          <div className={styles.money}>
            <div>
              <span className={styles.muted}>Rent offered</span>
              <strong className={styles.big}>{money(offer.rent)}</strong>
            </div>
            <p className={styles.muted}>{gap > 0 ? `${money(gap)} less than you asked, ${money(gap * 12)} in a year` : "The rent you asked"}</p>
          </div>
          <KeyValueList
            layout="columns"
            items={[
              { id: "living", label: "Who will live there", value: offer.living },
              { id: "pet", label: "Pets", value: offer.pet },
              { id: "move", label: "Move-in date", value: dateName(offer.moveIn) },
              { id: "asks", label: "Asked in the apartment", value: offer.asks.length ? offer.asks.map((id) => changeLabel[id]).join(", ") : "Nothing" },
            ]}
          />
          <Quote author={offer.name}>{offer.note}</Quote>
          {onHold && accepted && <p className={styles.hold} data-hold="" tabIndex={-1}>{acceptedAnswer?.kind === "accepted" && acceptedAnswer.withdrawn[offer.id] ? `Your counter-offer was withdrawn when you accepted ${first(accepted)}'s offer. On hold while the credit check of ${first(accepted)} runs; undoing that acceptance sends the counter-offer back.` : `On hold while the credit check of ${first(accepted)} runs. If it doesn't go through, you can answer this offer.`}</p>}
          {!answer && !onHold && (
            <div className={styles.actions} data-actions="">
              <Button variant="primary" onClick={() => open("accept")}>
                Accept
              </Button>
              {/* An offer at the asking rent leaves no value to answer with. */}
              {offer.rent < askedRent && (
                <Button variant="secondary" onClick={() => open("counter")}>
                  Answer with another value
                </Button>
              )}
              <Button variant="ghost" onClick={() => open("decline")}>
                Decline
              </Button>
            </div>
          )}
          {answer && (
            <div className={styles.actions} data-actions="">
              <Button variant="secondary" onClick={clear}>
                {answer.kind === "accepted" ? "Undo acceptance" : answer.kind === "countered" ? "Withdraw counter-offer" : "Undo decline"}
              </Button>
            </div>
          )}
        </section>
      </div>
      <Drawer
        open={panel !== null}
        onOpenChange={(value) => !value && setPanel(null)}
        side="right"
        title={panelTitle}
        footer={
          <Button block variant={panel === "decline" ? "danger" : "primary"} disabled={(panel === "counter" && !counter) || (panel === "decline" && !reason)} onClick={confirm}>
            {panelAction}
          </Button>
        }
      >
        <div ref={sheetRef} className={styles.sheet}>
          {panel === "counter" && (
            <NumberInput
              label="Rent you ask"
              value={counter}
              onChange={setCounter}
              min={offer.rent + 50}
              max={askedRent}
              step={50}
              formatOptions={{ style: "currency", currency, maximumFractionDigits: 0 }}
              hint={`${name} offered ${money(offer.rent)}; you asked ${money(askedRent)}.`}
            />
          )}
          {panel === "accept" && (
            <KeyValueList
              items={[
                { id: "rent", label: "Rent", value: money(offer.rent) },
                { id: "move", label: "Move-in date", value: dateName(offer.moveIn) },
              ]}
            />
          )}
          {panel !== "decline" && offer.asks.length > 0 && (
            <fieldset className={styles.checks}>
              <legend>What you agree to do in the apartment</legend>
              {offer.asks.map((id) => (
                <Checkbox key={id} label={changeLabel[id]} checked={agreed.includes(id)} onValueChange={(checked) => setAgreed((list) => (checked ? [...list, id] : list.filter((item) => item !== id)))} />
              ))}
            </fieldset>
          )}
          {/* An empty list, not "": the group reads "" as a choice and takes every card out of the Tab order. */}
          {panel === "decline" && (
            <ChoiceCardGroup label="Reason" value={reason || []} onChange={(value) => setReason(String(value))} columns={1}>
              {reasons.map((item) => (
                <ChoiceCard key={item.id} value={item.id} title={item.label} />
              ))}
            </ChoiceCardGroup>
          )}
          {panel !== "accept" && <Textarea label={`Note to ${name}`} placeholder="Optional" value={note} onValueChange={setNote} maxLength={300} showCount block />}
          {panel === "accept" && countered.length > 0 && (
            <p className={styles.muted}>{countered.length === 1 ? `Your counter-offer to ${first(countered[0])} is withdrawn, so ${first(countered[0])} can't accept it.` : `Your counter-offers to ${countered.map(first).join(" and ")} are withdrawn.`}</p>
          )}
          {panel === "accept" && (
            <p className={styles.muted}>{others > 1 ? `${name} gets your yes and the credit check starts. The other ${others} offers wait until it ends.` : others === 1 ? `${name} gets your yes and the credit check starts. The other offer waits until it ends.` : `${name} gets your yes and the credit check starts. The contract comes after it.`}</p>
          )}
        </div>
      </Drawer>
    </div>
  );
}
