"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar, Button, Callout, Input, KeyValueList, MaskedValue, NumberInput, PersonCell, QRCode, Segmented, Skeleton, Textarea, useLocale } from "../index";
import { BankShell } from "./BankShell";
import styles from "./PixBlock.module.css";

// Pix transfer as the Brazilian Central Bank asks banks to show it: one key field for any kind of key,
// the recipient with full name, masked CPF and the key, never branch or account; amount, description
// and balance; a confirm step that also schedules; then the app password. Every name and number here
// is made up.
const CURRENCY = "BRL";
const TIME_ZONE = "America/Sao_Paulo";
// The same account as the bank home.
const BALANCE = 8421.37;
const TODAY = "2026-12-23";

/** What the bank answers in this demo. "ok" is the normal flow; the others show each error screen. */
export type PixScenario = "ok" | "unavailable" | "communication" | "blocked" | "ownerChanged" | "review";

type Step = "key" | "amount" | "confirm" | "authorize" | "sending" | "done";
type KeyKind = "cpf" | "cnpj" | "phone" | "email" | "random";

// Recent recipients, as the bank app keeps them; a typed key that matches none reaches the first.
const contacts = [
  { id: "marina", name: "Marina Costa da Silva", initials: "MC", document: "***.777.888-**", bank: "Banco Aurora S.A.", key: "marina.costa@example.com" },
  { id: "joao", name: "João Pereira Lima", initials: "JP", document: "***.123.456-**", bank: "Banco Horizonte S.A.", key: "+55 11 98765-4321" },
  { id: "ana", name: "Ana Ribeiro Souza", initials: "AR", document: "***.654.321-**", bank: "Banco Aurora S.A.", key: "ana.ribeiro@example.com" },
];

/** Which kind of Pix key the text is, or null when it fits none: the person types any key in one field. */
export function pixKeyKind(raw: string): KeyKind | null {
  const text = raw.trim();
  const digits = text.replace(/\D/g, "");
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return "email";
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(text)) return "random";
  if (/^\+/.test(text) && digits.length >= 12 && digits.length <= 13) return "phone";
  if (/^[\d.\-/\s]+$/.test(text) && digits.length === 11) return "cpf";
  if (/^[\d.\-/\s]+$/.test(text) && digits.length === 14) return "cnpj";
  return null;
}

/** A charge of R$ 89,90 as the bank app reads it (EMV with a valid CRC), made up for the demo. */
const CHARGE_CODE = "00020126460014br.gov.bcb.pix0124marina.costa@example.com520400005303986540589.905802BR5912Marina Costa6009Sao Paulo62160512COBRANCA24126304F09F";
const CHARGE_AMOUNT = 89.9;

/**
 * The other side of Pix: a charge to be paid. The QR code for whoever is at the screen and the copy and
 * paste code, read-only, with the field's own copy button, for whoever pays on the same phone.
 */
function PixCharge() {
  const locale = useLocale();
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: CURRENCY }).format(CHARGE_AMOUNT);
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Pix · Charge</p>
        <h1 className={styles.title}>Pay {money} with Pix</h1>
      </header>
      <section className={styles.step} aria-labelledby="pix-charge-title">
        <h2 id="pix-charge-title" className={styles.stepTitle}>Marina Costa · order 2412</h2>
        <div className={styles.charge}>
          <QRCode value={CHARGE_CODE} label={`Pix QR code to pay ${money} to Marina Costa`} size={184} caption="Open your bank app, choose Pix and scan the code." />
        </div>
        <Input label="Pix copy and paste" value={CHARGE_CODE} readOnly copyable hint="Paste it in your bank app under Pix copy and paste. The code expires in 30 minutes." block />
      </section>
    </div>
  );
}

const kindLabel: Record<KeyKind, string> = { cpf: "CPF", cnpj: "CNPJ", phone: "Phone", email: "Email", random: "Random key" };

/** Send a Pix (default) or show a charge with QR code and copy and paste code (`variant="charge"`). */
export function PixBlock({ scenario = "ok", variant = "send" }: { scenario?: PixScenario; variant?: "send" | "charge" }) {
  if (variant === "charge") return <PixCharge />;
  return <PixSend scenario={scenario} />;
}

function PixSend({ scenario }: { scenario: PixScenario }) {
  const locale = useLocale();
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency: CURRENCY }).format(value);
  const [step, setStep] = useState<Step>("key");
  const [key, setKey] = useState("marina.costa@example.com");
  const [keyError, setKeyError] = useState("");
  const [looking, setLooking] = useState(false);
  const [amount, setAmount] = useState<number | null>(null);
  const [amountError, setAmountError] = useState("");
  const [note, setNote] = useState("");
  const [when, setWhen] = useState("now");
  const [date, setDate] = useState("2026-12-26");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [failure, setFailure] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Each new step moves the focus to its heading, so a screen reader hears where it is.
  useEffect(() => {
    if (step !== "key") heading.current?.focus();
  }, [step]);

  const kind = pixKeyKind(key);
  const recipient = contacts.find((contact) => contact.key === key.trim()) ?? contacts[0];
  const scheduleDay = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: TIME_ZONE }).format(new Date(`${date}T12:00:00-03:00`));

  const lookUp = () => {
    setFailure("");
    if (!kind) return setKeyError("Transaction not completed. Invalid key format");
    setKeyError("");
    setLooking(true);
    timer.current = setTimeout(() => {
      setLooking(false);
      if (scenario === "unavailable") return setFailure("Transaction not completed. Key unavailable.");
      if (scenario === "communication") return setFailure("Transaction not completed. Communication failure. Try again.");
      if (scenario === "blocked") return setFailure("Pix cannot be made.");
      setStep("amount");
    }, 500);
  };
  const toConfirm = () => {
    if (!amount || amount <= 0) return setAmountError("Type an amount above zero.");
    setAmountError("");
    setStep("confirm");
  };
  const send = (biometrics = false) => {
    if (!biometrics && !/^\d{4,6}$/.test(password)) return setPasswordError("Type your app password, 4 to 6 digits.");
    setPasswordError("");
    setFailure("");
    setStep("sending");
    timer.current = setTimeout(() => {
      // The balance is checked only at the end, as the rules ask, never while typing the amount.
      if (when === "now" && (amount ?? 0) > BALANCE) {
        setFailure("Insufficient balance. The Pix was not sent and nothing left your account.");
        return setStep("confirm");
      }
      setStep("done");
    }, 700);
  };
  const restart = () => {
    setStep("key");
    setAmount(null);
    setNote("");
    setPassword("");
    setWhen("now");
  };

  const person = (
    <PersonCell
      avatar={<Avatar initials={recipient.initials} size="sm" />}
      name={recipient.name}
      secondary={`CPF ${recipient.document} · ${recipient.bank}`}
    />
  );
  const summary = [
    { id: "to", label: "To", value: recipient.name },
    { id: "doc", label: "CPF", value: recipient.document },
    { id: "key", label: "Pix key", value: key.trim() },
    { id: "bank", label: "Institution", value: recipient.bank },
    { id: "amount", label: "Amount", value: money(amount ?? 0) },
    ...(note.trim() ? [{ id: "note", label: "Description", value: note.trim() }] : []),
    { id: "when", label: "When", value: when === "now" ? "Now" : `Scheduled for ${scheduleDay}` },
  ];

  const stepNumber = { key: 1, amount: 2, confirm: 3, authorize: 4, sending: 4, done: 4 }[step];
  const known = step !== "key";

  return (
    <BankShell active="pix">
    <div className={styles.page} data-layout="app">
      <div className={styles.app}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{`Pix · Transfer · Step ${stepNumber} of 4`}</p>
        <h1 className={styles.title}>Send a Pix</h1>
      </header>
      <div className={styles.flow}>

      {step === "key" && (
        <section className={styles.step} aria-labelledby="pix-key-title">
          <h2 id="pix-key-title" className={styles.stepTitle}>Who gets it?</h2>
          <Input
            label="Pix key"
            hint={kind ? `${kindLabel[kind]} key` : "CPF, CNPJ, phone with +55, email or random key"}
            value={key}
            onChange={(event) => setKey(event.target.value)}
            error={keyError}
            autoComplete="off"
            block
          />
          {failure && <Callout tone="danger" title={failure} />}
          {looking && (
            <div className={styles.lookup} aria-busy="true">
              <Skeleton width={40} height={40} circle />
              <div className={styles.lookupText}>
                <Skeleton width="60%" height={14} />
                <Skeleton width="40%" height={12} />
              </div>
              <span role="status" className={styles.srOnly}>Looking up the key</span>
            </div>
          )}
          <Button variant="primary" onClick={lookUp} loading={looking} block>
            Continue
          </Button>
          <div className={styles.recent}>
            <p className={styles.panelLabel}>Recent</p>
            <ul className={styles.contacts}>
              {contacts.map((contact) => (
                <li key={contact.id}>
                  <button
                    type="button"
                    className={styles.contact}
                    aria-pressed={key.trim() === contact.key}
                    onClick={() => {
                      setKey(contact.key);
                      setKeyError("");
                    }}
                  >
                    <PersonCell avatar={<Avatar initials={contact.initials} size="sm" />} name={contact.name} secondary={contact.key} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {step === "amount" && (
        <section className={styles.step} aria-labelledby="pix-amount-title">
          <h2 id="pix-amount-title" ref={heading} tabIndex={-1} className={styles.stepTitle}>How much?</h2>
          {scenario === "ownerChanged" && <Callout tone="warn" title="Attention! This key changed owner.">Check the name before sending.</Callout>}
          {person}
          <NumberInput
            label="Amount"
            value={amount}
            onChange={setAmount}
            min={0}
            step={0.01}
            formatOptions={{ style: "currency", currency: CURRENCY }}
            error={amountError}
          />
          <p className={styles.balance}>
            Available balance <MaskedValue value={BALANCE} currency={CURRENCY} label="balance" defaultVisible />
          </p>
          <Textarea label="Description (optional)" hint="The recipient sees it in the statement." maxLength={140} value={note} onChange={(event) => setNote(event.target.value)} block />
          <div className={styles.actions}>
            <Button variant="ghost" onClick={() => setStep("key")}>Back</Button>
            <Button variant="primary" onClick={toConfirm}>Continue</Button>
          </div>
        </section>
      )}

      {step === "confirm" && (
        <section className={styles.step} aria-labelledby="pix-confirm-title">
          <h2 id="pix-confirm-title" ref={heading} tabIndex={-1} className={styles.stepTitle}>Check and confirm</h2>
          <KeyValueList items={summary} />
          <Segmented label="When to send" options={[{ value: "now", label: "Now" }, { value: "schedule", label: "Schedule" }]} value={when} onChange={setWhen} />
          {when === "schedule" && <Input label="Date" type="date" min={TODAY} value={date} onChange={(event) => setDate(event.target.value || date)} block />}
          {failure && <Callout tone="danger" title={failure} />}
          <div className={styles.actions}>
            <Button variant="ghost" onClick={() => setStep("amount")}>Edit</Button>
            <Button variant="primary" onClick={() => setStep("authorize")}>{when === "now" ? `Send ${money(amount ?? 0)}` : "Schedule Pix"}</Button>
          </div>
        </section>
      )}

      {(step === "authorize" || step === "sending") && (
        <section className={styles.step} aria-labelledby="pix-auth-title" aria-busy={step === "sending"}>
          <h2 id="pix-auth-title" ref={heading} tabIndex={-1} className={styles.stepTitle}>Authorize</h2>
          <Input label="App password" type="password" inputMode="numeric" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} error={passwordError} disabled={step === "sending"} block />
          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => send(true)} disabled={step === "sending"}>Use biometrics</Button>
            <Button variant="primary" onClick={() => send()} loading={step === "sending"}>
              Authorize
            </Button>
          </div>
        </section>
      )}

      {step === "done" && (
        <section className={styles.step} aria-labelledby="pix-done-title">
          <h2 id="pix-done-title" ref={heading} tabIndex={-1} className={styles.stepTitle}>
            {scenario === "review" ? "Pix under review" : when === "now" ? "Pix sent" : "Pix scheduled"}
          </h2>
          {scenario === "review" ? (
            <Callout tone="info" title="We need 30 more minutes to finish this Pix, for your security.">If it is not finished in that time, the money goes back to your account.</Callout>
          ) : (
            <Callout tone="success" title={when === "now" ? `${money(amount ?? 0)} to ${recipient.name}` : `${money(amount ?? 0)} on ${scheduleDay}`} />
          )}
          <div className={styles.actions}>
            <Button variant="secondary" onClick={restart}>New Pix</Button>
            <Button variant="primary">See receipt</Button>
          </div>
        </section>
      )}
      </div>

      {/* Beside the flow on the computer, below it on the phone: what the person checks while sending. */}
      <aside className={styles.aside} aria-label="Account and recipients">
        <div className={styles.panel}>
          <p className={styles.panelLabel}>Available balance</p>
          <MaskedValue value={BALANCE} currency={CURRENCY} label="balance in the summary" size="lg" defaultVisible />
          <p className={styles.panelHint}>{`Pix limit tonight: ${money(1000)}. Daytime: ${money(5000)}.`}</p>
        </div>
        {known && step !== "confirm" ? (
          <div className={styles.panel}>
            <p className={styles.panelLabel}>Summary</p>
            <KeyValueList
              items={[
                { id: "to", label: "To", value: recipient.name },
                { id: "bank", label: "Institution", value: recipient.bank },
                { id: "amount", label: "Amount", value: amount ? money(amount) : "Not set" },
                { id: "when", label: "When", value: when === "now" ? "Now" : `Scheduled for ${scheduleDay}` },
              ]}
            />
          </div>
        ) : (
          <div className={styles.panel}>
            <p className={styles.panelLabel}>Scheduled</p>
            <PersonCell avatar={<Avatar initials="HP" size="sm" />} name="Helena Prado · Rent" secondary={`${money(2800)} on ${new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: TIME_ZONE }).format(new Date("2027-01-05T12:00:00-03:00"))}`} />
          </div>
        )}
      </aside>
      </div>
    </div>
    </BankShell>
  );
}
