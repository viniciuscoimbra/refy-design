"use client";
import { useRef, useState } from "react";
import { Button, Callout, ModifierGroup, NumberInput, Skeleton, StickyFooter, Textarea, modifiersPrice, requiredFirst, useCurrency, useLocale, validateModifiers } from "../index";
import type { ModifierGroupData, ModifierValue } from "../index";
import styles from "./MenuItemBlock.module.css";

const BASE_PRICE = 32.9;

// Required groups first, as delivery menus do; the order inside each part is kept.
const groups: ModifierGroupData[] = requiredFirst([
  {
    id: "extras",
    label: "Extras",
    max: 3,
    options: [
      { id: "cheddar", label: "Cheddar", price: 4 },
      { id: "bacon", label: "Bacon", price: 5 },
      { id: "egg", label: "Fried egg", price: 3, soldOut: true },
      { id: "onion", label: "Caramelized onion", price: 3 },
    ],
  },
  {
    id: "doneness",
    label: "Doneness",
    min: 1,
    max: 1,
    options: [
      { id: "medium-rare", label: "Medium rare", description: "Pink center" },
      { id: "medium", label: "Medium" },
      { id: "well-done", label: "Well done" },
    ],
  },
  {
    id: "side",
    label: "Side",
    min: 1,
    max: 1,
    options: [
      {
        id: "fries",
        label: "Fries",
        price: 0,
        groups: [
          {
            id: "fries-sauce",
            label: "Sauce for the fries",
            min: 1,
            max: 1,
            options: [
              { id: "fries-ketchup", label: "Ketchup" },
              { id: "fries-mayo", label: "Herb mayo" },
              { id: "fries-smoky", label: "Smoky sauce", price: 2 },
            ],
          },
        ],
      },
      { id: "salad", label: "Green salad", price: 0 },
      { id: "rings", label: "Onion rings", price: 6 },
    ],
  },
  {
    id: "sauces",
    label: "Dipping sauces",
    max: 4,
    freeCount: 2,
    options: [
      { id: "garlic", label: "Garlic mayo", price: 2, max: 2 },
      { id: "pickle", label: "Pickle mayo", price: 2, max: 2 },
      { id: "hot", label: "Hot sauce", price: 1.5, max: 2 },
    ],
  },
]);

/** Simple drawing of the dish, in theme colors: no third-party photo. */
function Dish() {
  return (
    <svg className={styles.dish} viewBox="0 0 320 200" role="img" aria-label="Smash burger with cheddar">
      <ellipse className={styles.plate} cx="160" cy="168" rx="130" ry="18" />
      <path className={styles.bunTop} d="M70 104c0-38 40-62 90-62s90 24 90 62z" />
      <rect className={styles.lettuce} x="62" y="104" width="196" height="10" rx="5" />
      <rect className={styles.cheese} x="66" y="114" width="188" height="10" rx="3" />
      <rect className={styles.patty} x="64" y="124" width="192" height="20" rx="10" />
      <rect className={styles.bunBottom} x="70" y="144" width="180" height="18" rx="9" />
      <circle className={styles.seed} cx="130" cy="66" r="3" />
      <circle className={styles.seed} cx="160" cy="58" r="3" />
      <circle className={styles.seed} cx="190" cy="68" r="3" />
    </svg>
  );
}

export interface MenuItemBlockProps {
  /** "loading" while the item comes from the server; "soldOut" when the kitchen ran out of it. */
  state?: "ready" | "loading" | "soldOut";
}

export function MenuItemBlock({ state = "ready" }: MenuItemBlockProps) {
  const currency = useCurrency();
  const locale = useLocale();
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const [value, setValue] = useState<ModifierValue>({ medium: 1 });
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [added, setAdded] = useState("");
  const list = useRef<HTMLDivElement>(null);

  const issues = validateModifiers(groups, value);
  const errors = tried
    ? Object.fromEntries(issues.map((issue) => [issue.groupId, issue.kind === "min" ? `Choose an option in "${issue.label}".` : `Choose up to ${issue.max} in "${issue.label}".`]))
    : {};
  const total = (BASE_PRICE + modifiersPrice(groups, value)) * quantity;
  const soldOut = state === "soldOut";

  const add = () => {
    setTried(true);
    const first = issues[0];
    if (first) {
      setAdded("");
      // Scroll to the first group with a problem and put the focus on its first choice.
      const group = list.current?.querySelector<HTMLElement>(`[data-group-id="${first.groupId}"]`);
      group?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      group?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true });
      return;
    }
    setAdded(`Added to your bag: ${quantity}× Smash burger.`);
  };

  if (state === "loading") {
    return (
      <div className={styles.page} aria-busy="true">
        <div className={styles.layout}>
          <Skeleton className={styles.media} height="100%" />
          <div className={styles.loading}>
            <Skeleton width="60%" height={28} />
            <Skeleton width="90%" />
            <Skeleton width="30%" height={20} />
            <Skeleton height={56} />
            <Skeleton height={56} />
            <Skeleton height={56} />
          </div>
        </div>
        <span className={styles.srOnly} role="status">
          Loading the item
        </span>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <figure className={styles.media}>
          <Dish />
        </figure>

        <div className={styles.content}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>Village Kitchen · Burgers</p>
            <h1 className={styles.title}>Smash burger</h1>
            <p className={styles.description}>Two thin beef patties pressed on the grill, cheddar, lettuce and house sauce on a brioche bun.</p>
            <p className={styles.price}>{money.format(BASE_PRICE)}</p>
          </header>

          {soldOut ? (
            <Callout tone="warn" title="Sold out for today">
              The kitchen ran out of this item. It comes back tomorrow at 11 am.
            </Callout>
          ) : (
            <div ref={list} className={styles.groups}>
              {groups.map((group) => (
                <ModifierGroup key={group.id} {...group} value={value} onChange={setValue} error={errors[group.id]} groupErrors={errors} />
              ))}

              <Textarea label="Notes for the kitchen" placeholder="No pickles, cut in half…" maxLength={140} value={note} onChange={(event) => setNote(event.target.value)} />
            </div>
          )}
        </div>
      </div>

      {!soldOut && (
        <StickyFooter
          className={styles.footer}
          start={
            <NumberInput label="Quantity" hideLabel size="sm" min={1} max={10} value={quantity} onChange={(next) => setQuantity(next ?? 1)} />
          }
        >
          <Button variant="primary" onClick={add}>{`Add · ${money.format(total)}`}</Button>
        </StickyFooter>
      )}
      <p className={styles.notice} role="status">
        {added}
      </p>
    </div>
  );
}
