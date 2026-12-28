"use client";
import { useState } from "react";
import { Avatar, Button, Card, DeliveryTracker, useCurrency, useLocale } from "../index";
import type { DeliveryMapData, DeliveryStage } from "../index";
import styles from "./DeliveryBlock.module.css";

// Fixed times and zone, so the preview and its tests read the same on any machine.
const TIME_ZONE = "America/Sao_Paulo";
const at = (time: string) => `2026-12-18T${time}:00-03:00`;

const stages: DeliveryStage[] = [
  { id: "placed", time: at("19:02") },
  { id: "preparing", time: at("19:06") },
  { id: "out-for-delivery", time: at("19:24") },
  { id: "arriving" },
  { id: "delivered" },
];

const route: DeliveryMapData["route"] = [
  [-46.6588, -23.5614],
  [-46.6561, -23.5629],
  [-46.6532, -23.5611],
  [-46.6497, -23.5634],
  [-46.6468, -23.5652],
];
const streets: DeliveryMapData["streets"] = [
  [[-46.675, -23.5524], [-46.6399, -23.5719]],
  [[-46.6735, -23.5737], [-46.6358, -23.5503]],
  [[-46.6742, -23.5473], [-46.6287, -23.5772]],
  [[-46.6671, -23.5526], [-46.6294, -23.576]],
  [[-46.6733, -23.5704], [-46.6414, -23.5506]],
  [[-46.6642, -23.5724], [-46.6323, -23.5526]],
  [[-46.6613, -23.5742], [-46.6294, -23.5544]],
  [[-46.6655, -23.568], [-46.6336, -23.5482]],
  [[-46.6722, -23.5495], [-46.6371, -23.569]],
];
// A square north of the route and a pond south of it, so the map reads as a neighbourhood.
const areas: DeliveryMapData["areas"] = [
  { kind: "park", shape: [[-46.656, -23.559], [-46.6541, -23.56], [-46.6524, -23.5589], [-46.6543, -23.5579]] },
  { kind: "water", shape: [[-46.6556, -23.5668], [-46.6536, -23.5676], [-46.6519, -23.5671], [-46.6522, -23.566], [-46.654, -23.5655]] },
];
const map: DeliveryMapData = {
  route,
  streets,
  areas,
  courier: [-46.6532, -23.5611],
  destination: [-46.6468, -23.5652],
  courierLabel: "Rafael",
  destinationLabel: "120 Acacia Street",
};

const items = [
  { id: "bowl", name: "Roasted vegetable bowl", quantity: 2, price: 38.9 },
  { id: "juice", name: "Orange and ginger juice", quantity: 1, price: 12.5 },
  { id: "cookie", name: "Oat cookie", quantity: 3, price: 6 },
];
const DELIVERY_FEE = 7.99;

export function DeliveryBlock() {
  const currency = useCurrency();
  const locale = useLocale();
  const [contact, setContact] = useState("");
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Order #4821 · Village Kitchen</p>
        <h1 className={styles.title}>Your order is on the way</h1>
      </header>

      <div className={styles.layout}>
        <main className={styles.main}>
          <DeliveryTracker stages={stages} current="out-for-delivery" eta={{ from: at("19:40"), to: at("19:50") }} map={map} timeZone={TIME_ZONE} />

          <Card padding="md" className={styles.courier}>
            <section className={styles.courierRow} aria-labelledby="delivery-courier">
              <Avatar size="md" initials="RA" aria-hidden="true" />
              <div className={styles.courierText}>
                <h2 id="delivery-courier" className={styles.cardTitle}>
                  Rafael is bringing your order
                </h2>
                <p className={styles.muted}>Motorcycle · plate ending in 42</p>
              </div>
              <div className={styles.contact}>
                <Button size="sm" variant="secondary" onClick={() => setContact("Calling opens here in your app.")}>
                  Call
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setContact("A chat with Rafael opens here in your app.")}>
                  Message
                </Button>
              </div>
            </section>
            <p className={styles.notice} role="status">
              {contact}
            </p>
          </Card>
        </main>

        <aside className={styles.aside} aria-labelledby="delivery-summary">
          <Card padding="md" className={styles.summary}>
            <h2 id="delivery-summary" className={styles.cardTitle}>
              Order summary
            </h2>
            <p className={styles.muted}>{count === 1 ? "1 item" : `${count} items`}</p>
            <ul className={styles.items}>
              {items.map((item) => (
                <li key={item.id} className={styles.line}>
                  <span className={styles.lineName}>
                    <span className={styles.quantity}>{`${item.quantity}×`}</span> {item.name}
                  </span>
                  <span className={styles.price}>{money.format(item.quantity * item.price)}</span>
                </li>
              ))}
            </ul>
            <dl className={styles.totals}>
              <div className={styles.line}>
                <dt>Subtotal</dt>
                <dd className={styles.price}>{money.format(subtotal)}</dd>
              </div>
              <div className={styles.line}>
                <dt>Delivery</dt>
                <dd className={styles.price}>{money.format(DELIVERY_FEE)}</dd>
              </div>
              <div className={`${styles.line} ${styles.total}`}>
                <dt>Total</dt>
                <dd className={styles.price}>{money.format(subtotal + DELIVERY_FEE)}</dd>
              </div>
            </dl>
            <p className={styles.muted}>Paid by card ending in 4242</p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
