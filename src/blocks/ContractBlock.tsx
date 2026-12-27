"use client";
import { useState } from "react";
import {
  Button,
  Callout,
  Card,
  Checkbox,
  KeyValueList,
  SignaturePad,
  useCurrency,
  useLocale,
} from "../index";
import type { SignatureValue } from "../index";
import styles from "./ContractBlock.module.css";

// Signing a lease: the terms that matter on top, the full text in a box that scrolls, a check that
// the person read it, the signature drawn or typed, then a receipt with the time it was signed.
// Sign stays enabled: pressing it with something missing says what is missing. Every name is made up.
const CLAUSES = [
  [
    "1. Term",
    "This lease runs for 30 months from February 1, 2027. Either party may end it after 12 months with 30 days of written notice.",
  ],
  [
    "2. Rent",
    "The rent is due on the 5th of each month and is adjusted once a year by the IGP-M index. Late payment adds a 2% fee and 1% interest per month.",
  ],
  [
    "3. Deposit",
    "The deposit equals three months of rent and is returned within 30 days after the keys are handed back, less any repairs.",
  ],
  [
    "4. Use",
    "The apartment is for living only. Pets are allowed. Subletting needs the landlord's written consent.",
  ],
  [
    "5. Repairs",
    "Small repairs are the tenant's; structural repairs are the landlord's. Either party reports damage within 7 days.",
  ],
];

export function ContractBlock() {
  const currency = useCurrency();
  const locale = useLocale();
  const [read, setRead] = useState(false);
  const [signature, setSignature] = useState<SignatureValue | null>(null);
  const [tried, setTried] = useState(false);
  const [signedAt, setSignedAt] = useState<Date>();
  const money = (n: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    }).format(n);

  const sign = () => {
    setTried(true);
    if (read && signature) setSignedAt(new Date("2026-12-24T15:30:00-03:00"));
  };

  if (signedAt) {
    const when = new Intl.DateTimeFormat(locale, {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "America/Sao_Paulo",
    }).format(signedAt);
    return (
      <div className={styles.page}>
        <Card padding="md" className={styles.card}>
          <h1 className={styles.title}>Lease signed</h1>
          <Callout tone="success" title="Your signature was recorded">
            Signed on {when}. A copy goes to your email and to the landlord.
          </Callout>
          <Button variant="secondary" onClick={() => setSignedAt(undefined)}>
            Back to the lease
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Card padding="md" className={styles.card}>
        <header>
          <p className={styles.eyebrow}>Lease agreement</p>
          <h1 className={styles.title}>Sign lease</h1>
        </header>
        <KeyValueList
          title="Summary"
          items={[
            {
              id: "address",
              label: "Address",
              value: "Rua das Acácias, 120, apt 34",
            },
            { id: "landlord", label: "Landlord", value: "Helena Prado" },
            { id: "rent", label: "Monthly rent", value: money(2800) },
            { id: "deposit", label: "Deposit", value: money(8400) },
            {
              id: "start",
              label: "Start",
              value: new Intl.DateTimeFormat(locale, {
                dateStyle: "long",
              }).format(new Date(2027, 1, 1)),
            },
          ]}
        />
        <section
          className={styles.terms}
          tabIndex={0}
          aria-labelledby="contract-terms"
        >
          <h2 id="contract-terms" className={styles.termsTitle}>
            Full terms
          </h2>
          {CLAUSES.map(([title, text]) => (
            <p key={title}>
              <strong>{title}</strong> {text}
            </p>
          ))}
        </section>
        <Checkbox
          label="I read the full terms and agree to them"
          checked={read}
          onValueChange={setRead}
          error={tried && !read ? "Confirm that you read the terms" : undefined}
        />
        <SignaturePad
          label="Signature"
          signer="Rafael Moura"
          required={tried}
          onChange={setSignature}
          hint="Draw with your finger or mouse, or type your name."
        />
        {tried && !signature && (
          <Callout tone="danger" title="Signature missing">
            Draw your signature or type your name in the box above.
          </Callout>
        )}
        <Button variant="primary" onClick={sign}>
          Sign lease
        </Button>
      </Card>
    </div>
  );
}
