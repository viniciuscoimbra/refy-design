"use client";
import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Callout, EmptyState, Input, Skeleton, StickyFooter, TableOfContents, useCurrency, useLocale } from "../index";
import styles from "./MenuBlock.module.css";

// Store menu as in food delivery apps: cover with the store's state, search, one section per category
// and a footer with the bag. On a phone the categories are a row that scrolls sideways and sticks to the
// top; on a wide screen they are a side rail. Both follow the section on screen. Made-up store.

interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  soldOut?: boolean;
  tag?: string;
}
interface Category {
  id: string;
  label: string;
  dishes: Dish[];
}

const menu: Category[] = [
  {
    id: "menu-popular",
    label: "Most ordered",
    dishes: [
      { id: "smash", name: "Smash burger with cheddar", description: "Two thin patties, cheddar, lettuce and house sauce on a brioche bun.", price: 32.9, tag: "Popular" },
      { id: "fries", name: "Fries with herbs", description: "Thin-cut fries with rosemary salt.", price: 16 },
    ],
  },
  {
    id: "menu-burgers",
    label: "Burgers",
    dishes: [
      { id: "classic", name: "Classic burger", description: "Beef patty, cheese, tomato and onion.", price: 28.5 },
      { id: "chicken", name: "Crispy chicken burger", description: "Fried chicken, slaw and pickle mayo.", price: 29.9 },
      { id: "veggie", name: "Mushroom burger", description: "Grilled mushroom patty, greens and smoky sauce.", price: 31, soldOut: true },
    ],
  },
  {
    id: "menu-sides",
    label: "Sides",
    dishes: [
      { id: "rings", name: "Onion rings", description: "Ten rings with garlic mayo.", price: 18 },
      { id: "salad", name: "Green salad", description: "Lettuce, cucumber, herbs and lemon.", price: 14 },
    ],
  },
  {
    // Every dish here is sold out, so the whole category stays out of the menu and the bar.
    id: "menu-specials",
    label: "Today's specials",
    dishes: [{ id: "ribs", name: "Smoked ribs", description: "Half rack with barbecue sauce.", price: 59, soldOut: true }],
  },
  {
    id: "menu-drinks",
    label: "Drinks",
    dishes: [
      { id: "lemonade", name: "Lemonade", description: "Fresh lemons, 400 ml.", price: 9 },
      { id: "soda", name: "Sparkling water", description: "350 ml can.", price: 6 },
      { id: "shake", name: "Vanilla milkshake", description: "Ice cream and milk, 400 ml.", price: 17.5 },
    ],
  },
];

const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** "open" is the normal menu; "closed" shows when the store opens; "loading" is the first load. */
export type MenuState = "open" | "closed" | "loading";

export function MenuBlock({ state = "open" }: { state?: MenuState }) {
  const currency = useCurrency();
  const locale = useLocale();
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);
  const [query, setQuery] = useState("");
  const [bag, setBag] = useState<Record<string, number>>({});
  const [narrow, setNarrow] = useState(false);
  // The category bar changes shape with the width: a row on a phone, a rail beside the menu on a wide screen.
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const visible = useMemo(() => {
    const words = normalize(query.trim());
    return menu
      .filter((category) => category.dishes.some((dish) => !dish.soldOut))
      .map((category) => ({ ...category, dishes: category.dishes.filter((dish) => !words || normalize(`${dish.name} ${dish.description}`).includes(words)) }))
      .filter((category) => category.dishes.length > 0);
  }, [query]);
  const dishes = menu.flatMap((category) => category.dishes);
  const count = Object.values(bag).reduce((sum, units) => sum + units, 0);
  const total = Object.entries(bag).reduce((sum, [id, units]) => sum + (dishes.find((dish) => dish.id === id)?.price ?? 0) * units, 0);
  const closed = state === "closed";

  if (state === "loading") {
    return (
      <div className={styles.page} aria-busy="true">
        <Skeleton height={140} />
        <Skeleton width="50%" height={24} />
        <Skeleton height={40} />
        {[0, 1, 2].map((row) => (
          <div key={row} className={styles.skeletonRow}>
            <div className={styles.skeletonText}>
              <Skeleton width="60%" height={16} />
              <Skeleton width="90%" height={12} />
            </div>
            <Skeleton width={72} height={72} />
          </div>
        ))}
        <span role="status" className={styles.srOnly}>Loading the menu</span>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.cover}>
        <div className={styles.art} aria-hidden="true" />
        <div className={styles.store}>
          <h1 className={styles.name}>Village Kitchen</h1>
          <p className={styles.meta}>Burgers · 4.8 ★ · 25–35 min · {closed ? "Closed" : "Open until 11 pm"}</p>
        </div>
      </header>

      {closed && (
        <Callout tone="warn" title="Closed now">
          Opens tomorrow at 11 am. You can look at the menu, but orders start when the store opens.
        </Callout>
      )}

      <Input type="search" label="Search the menu" value={query} onChange={(event) => setQuery(event.target.value)} block />

      <div className={styles.layout} data-narrow={narrow ? "" : undefined}>
        {visible.length > 0 && (
          <TableOfContents
            items={visible.map((category) => ({ id: category.id, label: category.label }))}
            label="Categories"
            orientation={narrow ? "horizontal" : "vertical"}
            sticky
            className={styles.categories}
          />
        )}
        <div className={styles.sections}>
          {visible.length === 0 && (
            <EmptyState
              title={`Nothing for "${query.trim()}"`}
              message="Try another word, such as burger or lemonade."
              action={<Button variant="secondary" onClick={() => setQuery("")}>Clear search</Button>}
            />
          )}
          {visible.map((category) => (
            <section key={category.id} id={category.id} className={styles.section} aria-labelledby={`${category.id}-title`}>
              <h2 id={`${category.id}-title`} className={styles.sectionTitle}>{category.label}</h2>
              <ul className={styles.dishes}>
                {category.dishes.map((dish) => (
                  <li key={dish.id} className={styles.dish}>
                    <div className={styles.dishText}>
                      <p className={styles.dishName}>
                        {dish.name} {dish.tag && <Badge tone="info">{dish.tag}</Badge>}
                      </p>
                      <p className={styles.dishDescription}>{dish.description}</p>
                      <p className={styles.dishPrice}>{dish.soldOut ? "Sold out" : money(dish.price)}</p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={closed || dish.soldOut}
                      aria-label={`Add ${dish.name}`}
                      onClick={() => setBag((current) => ({ ...current, [dish.id]: (current[dish.id] ?? 0) + 1 }))}
                    >
                      Add
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {count > 0 && (
        <StickyFooter
          start={
            <p className={styles.bag}>
              <span>{`${count} ${count === 1 ? "item" : "items"} in the bag`}</span>
              <strong>{money(total)}</strong>
            </p>
          }
        >
          <Button variant="primary">See bag</Button>
        </StickyFooter>
      )}
    </div>
  );
}
