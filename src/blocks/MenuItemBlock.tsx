"use client";
import { useMemo, useRef, useState } from "react";
import { Button, Callout, ModifierGroup, NumberInput, Skeleton, StickyFooter, Textarea, modifiersPrice, requiredFirst, useCurrency, useLocale, validateModifiers } from "../index";
import type { ModifierGroupData, ModifierValue } from "../index";
import { photos } from "./photos";
import styles from "./MenuItemBlock.module.css";

const BASE_PRICE = 42;

// Required groups first, as delivery menus do; the order inside each part is kept.
const groups: ModifierGroupData[] = requiredFirst([
  {
    id: "extras",
    label: "Extras",
    max: 3,
    options: [
      { id: "cookies", label: "Butter cookies", description: "Six, baked here", price: 6 },
      { id: "cheese-bread", label: "Cheese bread", description: "Four pão de queijo", price: 12 },
      { id: "scone", label: "Scone with jam", price: 9, soldOut: true },
      { id: "lemon-cake", label: "Lemon cake slice", price: 11 },
    ],
  },
  {
    id: "tea",
    label: "Tea",
    min: 1,
    max: 1,
    options: [
      { id: "black", label: "Black tea", description: "Assam, strong" },
      { id: "green", label: "Green tea", description: "Sencha, light" },
      { id: "earl-grey", label: "Earl Grey", description: "Black tea with bergamot", price: 3 },
    ],
  },
  {
    id: "served",
    label: "Served with",
    min: 1,
    max: 1,
    options: [
      {
        id: "milk",
        label: "Milk",
        price: 0,
        groups: [
          {
            id: "milk-kind",
            label: "Kind of milk",
            min: 1,
            max: 1,
            options: [
              { id: "milk-whole", label: "Whole milk" },
              { id: "milk-lactose-free", label: "Lactose free" },
              { id: "milk-oat", label: "Oat milk", price: 2 },
            ],
          },
        ],
      },
      { id: "lemon", label: "Lemon slices", price: 0 },
      { id: "plain", label: "Nothing, just the tea" },
    ],
  },
  {
    id: "sweeteners",
    label: "Sweeteners",
    description: "Choose up to 4, at most 2 of each · 2 free",
    max: 4,
    freeCount: 2,
    options: [
      { id: "honey", label: "Honey", price: 1.5, max: 2 },
      { id: "sugar", label: "Brown sugar", price: 1, max: 2 },
      { id: "stevia", label: "Stevia", price: 1, max: 2 },
    ],
  },
]);

export interface MenuItemBlockProps {
  /** "loading" while the item comes from the server; "soldOut" when the kitchen ran out of it. */
  state?: "ready" | "loading" | "soldOut";
}

export function MenuItemBlock({ state = "ready" }: MenuItemBlockProps) {
  const currency = useCurrency();
  const locale = useLocale();
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  // Os adicionais saem na mesma moeda do preço: sem isso o grupo usava BRL e o total somava moedas diferentes.
  const formatOptions = useMemo<Intl.NumberFormatOptions>(() => ({ style: "currency", currency }), [currency]);
  const [value, setValue] = useState<ModifierValue>({ black: 1 });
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
    setAdded(`Added to your bag: ${quantity}× Tea for two.`);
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
          <img className={styles.photo} src={photos.shopTeapot} alt="Cast iron teapot beside two cups" />
        </figure>

        <div className={styles.content}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>Casa Bosque · Tea</p>
            <h1 className={styles.title}>Tea for two</h1>
            <p className={styles.description}>A cast iron pot of loose leaf tea with two cups, enough for four servings. Steeped when you order.</p>
            <p className={styles.price}>{money.format(BASE_PRICE)}</p>
          </header>

          {soldOut ? (
            <Callout tone="warn" title="Sold out for today">
              The café ran out of this item. It comes back tomorrow at 7 am.
            </Callout>
          ) : (
            <div ref={list} className={styles.groups}>
              {groups.map((group) => (
                <ModifierGroup key={group.id} {...group} formatOptions={formatOptions} value={value} onChange={setValue} error={errors[group.id]} groupErrors={errors} />
              ))}

              <Textarea label="Notes for the kitchen" placeholder="Weaker tea, milk on the side…" maxLength={140} value={note} onChange={(event) => setNote(event.target.value)} />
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
