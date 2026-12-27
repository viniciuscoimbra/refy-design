"use client";
import { useRef, useState } from "react";
import { Button, Callout, NumberInput, PageHeader, PaymentCardInput, QRCode, Segmented, ToastRegion, useCurrency, useLocale } from "../index";
import type { PaymentCardValue, ToastData } from "../index";
import styles from "./CheckoutBlock.module.css";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);
const lockIcon = icon("M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3");
const copyIcon = icon("M9 9h11v11H9zM5 15H4V4h11v1");
const checkIcon = icon("M5 12l4 4 10-10");

interface Line {
  id: string;
  name: string;
  detail: string;
  /** Unit price in the page currency, formatted in the page locale. */
  price: number;
}

const lines: Line[] = [
  { id: "throw", name: "Linen throw", detail: "Sand · 130 × 170 cm", price: 189.9 },
  { id: "mug", name: "Stoneware mug", detail: "Moss green · 350 ml", price: 59 },
  { id: "candle", name: "Scented candle", detail: "Fig leaf · 200 g", price: 74.5 },
];
const SHIPPING = 19.9;
const ORDER = "4821";

// Pix BR Code (EMV, as the Central Bank of Brazil publishes it). Fictitious key and merchant, not a
// real account: each field is id + length + value, and the last one is a CRC16-CCITT of the whole text.
const field = (id: string, value: string) => `${id}${String(value.length).padStart(2, "0")}${value}`;
const crc16 = (text: string) => {
  let crc = 0xffff;
  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8;
    for (let bit = 0; bit < 8; bit++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
};
const pixCode = (amount: number) => {
  const body =
    field("00", "01") +
    field("26", field("00", "br.gov.bcb.pix") + field("01", "pix@example.com")) +
    field("52", "0000") +
    field("53", "986") +
    field("54", amount.toFixed(2)) +
    field("58", "BR") +
    field("59", "Casa Lume") +
    field("60", "Sao Paulo") +
    field("62", field("05", `PEDIDO${ORDER}`)) +
    "6304";
  return body + crc16(body);
};

export type CheckoutMethod = "card" | "wallet" | "pix";

export interface CheckoutBlockProps {
  /** Payment methods, in order. Default: card and Pix when the page pays in reais (pt-BR); card and wallet elsewhere. */
  methods?: CheckoutMethod[];
}

const methodLabel: Record<CheckoutMethod, string> = { card: "Card", wallet: "Wallet", pix: "Pix" };

export function CheckoutBlock({ methods }: CheckoutBlockProps = {}) {
  // The currency follows the page language (USD in en, EUR in es, BRL in pt-BR); Intl writes the amounts.
  const currency = useCurrency();
  const money = new Intl.NumberFormat(useLocale(), { style: "currency", currency });
  // Pix only exists in Brazil: it shows up by default only when the page pays in reais.
  const offered = methods?.length ? methods : currency === "BRL" ? (["card", "pix"] as CheckoutMethod[]) : (["card", "wallet"] as CheckoutMethod[]);
  const [quantities, setQuantities] = useState<Record<string, number>>({ throw: 1, mug: 2, candle: 1 });
  const [chosen, setMethod] = useState<string>(offered[0]);
  const method = offered.includes(chosen as CheckoutMethod) ? chosen : offered[0];
  const [card, setCard] = useState<PaymentCardValue | null>(null);
  const [paid, setPaid] = useState<{ amount: number; method: string } | null>(null);
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const payRef = useRef<HTMLHeadingElement>(null);

  const count = lines.reduce((sum, line) => sum + (quantities[line.id] ?? 0), 0);
  const subtotal = lines.reduce((sum, line) => sum + line.price * (quantities[line.id] ?? 0), 0);
  const total = subtotal + SHIPPING;
  const pix = pixCode(total);
  const ready = method !== "card" || Boolean(card?.complete);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pix);
      setToasts([{ id: `copied-${Date.now()}`, title: "Pix code copied", description: "Paste it in your bank app.", tone: "success" }]);
    } catch {
      setToasts([{ id: `failed-${Date.now()}`, title: "Could not copy", description: "Select the code below and copy it by hand.", tone: "danger" }]);
    }
  };
  const pay = () => {
    // Demo only: nothing is charged or sent.
    setPaid({ amount: total, method });
    requestAnimationFrame(() => doneRef.current?.focus());
  };
  const back = () => {
    // The card fields mount empty again, so the last card value no longer applies.
    setPaid(null);
    setCard(null);
    requestAnimationFrame(() => payRef.current?.focus());
  };

  return (
    <div className={styles.page}>
      <PageHeader eyebrow={`Order #${ORDER}`} title="Checkout" lead={count === 1 ? "1 item · delivery in 3 to 5 business days" : `${count} items · delivery in 3 to 5 business days`} />
      <div className={styles.layout}>
        <section className={styles.payment} aria-labelledby="checkout-payment">
          {paid ? (
            <div className={styles.done}>
              <span className={styles.doneIcon}>{checkIcon}</span>
              <h2 id="checkout-payment" ref={doneRef} tabIndex={-1}>Payment confirmed</h2>
              <p>{paid.method === "pix" ? `${money.format(paid.amount)} paid with Pix.` : paid.method === "wallet" ? `${money.format(paid.amount)} paid with the wallet.` : `${money.format(paid.amount)} paid by card.`}</p>
              <p className={styles.muted}>A receipt is on its way to your email. In this demo nothing was charged.</p>
              <Button variant="secondary" onClick={back}>Back to checkout</Button>
            </div>
          ) : (
            <>
              <h2 id="checkout-payment" ref={payRef} tabIndex={-1} className={styles.title}>Payment</h2>
              <Segmented
                label="Payment method"
                value={method}
                onChange={setMethod}
                options={offered.map((value) => ({ value, label: methodLabel[value] }))}
              />
              {/* Both panels stay mounted, so switching back keeps what was typed in the card. */}
              <div className={styles.panel} hidden={method !== "card"}>
                <PaymentCardInput
                  label="Card details"
                  onChange={setCard}
                  hint="Test card: 4242 4242 4242 4242, any future date, any 3 digits."
                />
              </div>
              {offered.includes("wallet") && (
                <div className={styles.panel} hidden={method !== "wallet"}>
                  <p className={styles.muted}>Pay with the wallet saved on this device. You confirm it on your phone or watch, and the card number is not shared with the store.</p>
                </div>
              )}
              {offered.includes("pix") && (
              <div className={styles.panel} hidden={method !== "pix"}>
                <div className={styles.pix}>
                  <QRCode
                    value={pix}
                    label={`Pix QR code to pay ${money.format(total)} to Casa Lume`}
                    size={200}
                    caption="Open your bank app, choose Pix and scan the code."
                  />
                  <div className={styles.pixText}>
                    <p className={styles.muted}>Or copy the Pix code and paste it in your bank app.</p>
                    <code className={styles.code}>{pix}</code>
                    <Button variant="secondary" leadingIcon={copyIcon} onClick={copy}>Copy code</Button>
                    <p className={styles.muted}>The code expires in 30 minutes.</p>
                  </div>
                </div>
              </div>
              )}
              <Button variant="primary" size="lg" block leadingIcon={lockIcon} disabled={!ready} onClick={pay}>
                {method === "pix" ? "I've paid" : `Pay ${money.format(total)}`}
              </Button>
              {method === "card" && !ready && <p className={styles.muted}>Fill in the card to pay.</p>}
            </>
          )}
        </section>

        <aside className={styles.summary} aria-labelledby="checkout-summary">
          <h2 id="checkout-summary" className={styles.title}>Order summary</h2>
          <ul className={styles.lines}>
            {lines.map((line) => {
              const quantity = quantities[line.id] ?? 1;
              return (
                <li key={line.id} className={styles.line}>
                  <div className={styles.lineText}>
                    <strong>{line.name}</strong>
                    <span className={styles.muted}>{line.detail}</span>
                    <span className={styles.muted}>{`${money.format(line.price)} each`}</span>
                  </div>
                  <NumberInput
                    label={`Quantity of ${line.name}`}
                    hideLabel
                    size="sm"
                    min={1}
                    max={10}
                    value={quantity}
                    disabled={Boolean(paid)}
                    onChange={(next) => next !== null && setQuantities((map) => ({ ...map, [line.id]: next }))}
                  />
                  <span className={styles.lineTotal}>{money.format(line.price * quantity)}</span>
                </li>
              );
            })}
          </ul>
          <dl className={styles.totals}>
            <div>
              <dt>Subtotal</dt>
              <dd>{money.format(subtotal)}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{money.format(SHIPPING)}</dd>
            </div>
            <div className={styles.grand}>
              <dt>Total</dt>
              <dd data-testid="checkout-total">{money.format(total)}</dd>
            </div>
          </dl>
          <Callout tone="info" title="Secure payment">
            Card details stay on this page. Nothing is stored or sent.
          </Callout>
        </aside>
      </div>
      <ToastRegion toasts={toasts} onDismiss={(id) => setToasts((list) => list.filter((toast) => toast.id !== id))} />
    </div>
  );
}
