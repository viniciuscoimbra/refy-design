"use client";
import { useState } from "react";
import { Button, Card, KeyValueList, useLocale } from "../index";
import styles from "./PixReceiptBlock.module.css";

// Pix receipt: payer and recipient with name, masked document and bank, amount, description, the
// EndToEndID that identifies the transfer between banks, and the date to the second in Brasília time.
// Share only: no ads and no links. Every name and number here is made up.
const TIME_ZONE = "America/Sao_Paulo";
const END_TO_END = "E12345678202612231842a7Q3xK9mP2vL";

/** "confirmed": sent now; "scheduled": waits for its date; "review": the bank holds it for up to 30 minutes. */
export type PixReceiptState = "confirmed" | "scheduled" | "review";

const icons = {
  confirmed: "M5 12.5l4.5 4.5L19 7.5",
  scheduled: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  review: "M12 8v5M12 16.5v.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
};

export function PixReceiptBlock({ state = "confirmed" }: { state?: PixReceiptState }) {
  const locale = useLocale();
  const [notice, setNotice] = useState("");
  const amount = new Intl.NumberFormat(locale, { style: "currency", currency: "BRL" }).format(150);
  const at = new Date(state === "scheduled" ? "2026-12-26T09:00:00-03:00" : "2026-12-23T18:42:07-03:00");
  const when = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "medium", timeZone: TIME_ZONE }).format(at);
  const title = { confirmed: "PIX CONFIRMED", scheduled: "PIX SCHEDULED", review: "PIX UNDER REVIEW" }[state];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(END_TO_END);
      setNotice("ID copied.");
    } catch {
      setNotice("Could not copy. Select the ID and copy it by hand.");
    }
  };
  const share = async () => {
    const text = `${title} · ${amount} · ${when} · ID ${END_TO_END}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        return;
      } catch {
        // The person closed the share sheet: nothing to say.
        return;
      }
    }
    setNotice("Sharing opens the system sheet in your app.");
  };

  return (
    <div className={styles.page}>
      <Card padding="md" className={styles.receipt}>
        <header className={styles.header} data-state={state}>
          <span className={styles.icon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={icons[state]} />
            </svg>
          </span>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.amount}>{amount}</p>
          <p className={styles.when}>{state === "scheduled" ? `Scheduled for ${when}` : when}</p>
          <p className={styles.zone}>Brasília time</p>
        </header>

        {state === "review" && (
          <p className={styles.reviewNote}>We need 30 more minutes to finish this Pix, for your security. If it is not finished, the money goes back to your account.</p>
        )}

        <KeyValueList
          title="To"
          items={[
            { id: "to-name", label: "Name", value: "Marina Costa da Silva" },
            { id: "to-doc", label: "CPF", value: "***.777.888-**" },
            { id: "to-bank", label: "Institution", value: "Banco Aurora S.A." },
          ]}
        />
        <KeyValueList
          title="From"
          items={[
            { id: "from-name", label: "Name", value: "Clara Nogueira Prado" },
            { id: "from-doc", label: "CPF", value: "***.456.789-**" },
            { id: "from-bank", label: "Institution", value: "Banco Horizonte S.A." },
          ]}
        />
        <KeyValueList
          title="Transfer"
          items={[
            { id: "description", label: "Description", value: "Dinner on Friday" },
            {
              id: "e2e",
              label: "ID",
              value: (
                <span className={styles.id}>
                  <code className={styles.code}>{END_TO_END}</code>
                  <Button variant="ghost" size="sm" onClick={copy} aria-label="Copy ID">Copy</Button>
                </span>
              ),
              hint: "EndToEndID, asked for by the bank in any dispute",
            },
          ]}
        />
        <p className={styles.notice} role="status">{notice}</p>
        <Button variant="primary" block onClick={share}>Share</Button>
      </Card>
    </div>
  );
}
