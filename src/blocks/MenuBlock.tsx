"use client";
import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Callout, EmptyState, IconButton, Input, Skeleton, StickyFooter, TableOfContents, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./MenuBlock.module.css";

// Store menu as in food delivery apps: cover with the store's state, search, one section per category
// and a footer with the bag. On a phone the categories are a row that scrolls sideways and sticks to the
// top; on a wide screen they are a side rail. Both follow the section on screen. Made-up café.

interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  soldOut?: boolean;
  tag?: string;
  photo?: string;
}
interface Category {
  id: string;
  label: string;
  dishes: Dish[];
}

const menu: Category[] = [
  {
    // The two dishes with a photo open the menu as cards, as delivery apps do with the best sellers.
    id: "menu-popular",
    label: "Most ordered",
    dishes: [
      { id: "tea-for-two", name: "Tea for two", description: "Black or green tea in a cast iron pot, with two cups.", price: 42, tag: "Popular", photo: photos.shopTeapot },
      { id: "filter", name: "Filter coffee", description: "Brewed by the cup, beans from Minas Gerais, 240 ml.", price: 9.5, photo: photos.shopMug },
    ],
  },
  {
    id: "menu-coffee",
    label: "Coffee",
    dishes: [
      { id: "espresso", name: "Espresso", description: "Single shot, 50 ml.", price: 7 },
      { id: "cappuccino", name: "Cappuccino", description: "Espresso, steamed milk and foam, 200 ml.", price: 12.5 },
      { id: "iced-latte", name: "Iced latte", description: "Double espresso over milk and ice, 400 ml.", price: 14 },
      { id: "mocha", name: "Mocha", description: "Espresso, chocolate and milk, 300 ml.", price: 15, soldOut: true },
    ],
  },
  {
    id: "menu-tea",
    label: "Tea",
    dishes: [
      { id: "green", name: "Green tea", description: "Loose leaves, steeped at 80 °C, 300 ml.", price: 10 },
      { id: "chamomile", name: "Chamomile", description: "Dried flowers and honey on the side, 300 ml.", price: 9 },
      { id: "chai", name: "Chai latte", description: "Black tea, spices and steamed milk, 300 ml.", price: 14 },
    ],
  },
  {
    id: "menu-pastries",
    label: "Pastries",
    dishes: [
      { id: "cheese-bread", name: "Cheese bread", description: "Four warm pão de queijo.", price: 12 },
      { id: "carrot-cake", name: "Carrot cake", description: "A slice with chocolate frosting.", price: 13 },
      { id: "croissant", name: "Butter croissant", description: "Baked this morning.", price: 11 },
    ],
  },
  {
    // Every dish here is sold out, so the whole category stays out of the menu and the bar.
    id: "menu-specials",
    label: "Today's specials",
    dishes: [{ id: "pumpkin", name: "Pumpkin cake", description: "A slice with cinnamon cream.", price: 14, soldOut: true }],
  },
];

const plus = (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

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
        <Skeleton height={200} />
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
        <img className={styles.art} src={photos.homeQuiet} alt="" />
        <div className={styles.store}>
          <h1 className={styles.name}>Casa Bosque</h1>
          <p className={styles.meta}>{`Café and tea · 4.9 ★ · 20–30 min · ${closed ? "Closed" : "Open until 8 pm"}`}</p>
          <p className={styles.fee}>{`Delivery ${money(4.99)} · Free over ${money(60)}`}</p>
        </div>
      </header>

      {closed && (
        <Callout tone="warn" title="Closed now">
          Opens tomorrow at 7 am. You can look at the menu, but orders start when the café opens.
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
              message="Try another word, such as tea or cake."
              action={<Button variant="secondary" onClick={() => setQuery("")}>Clear search</Button>}
            />
          )}
          {visible.map((category) => (
            <section key={category.id} id={category.id} className={styles.section} aria-labelledby={`${category.id}-title`}>
              <h2 id={`${category.id}-title`} className={styles.sectionTitle}>{category.label}</h2>
              <ul className={styles.dishes} data-cards={category.dishes.every((dish) => dish.photo) ? "" : undefined}>
                {category.dishes.map((dish) => {
                  const add = (
                    <IconButton
                      className={styles.add}
                      variant={dish.photo ? "floating" : "outline"}
                      icon={plus}
                      disabled={closed || dish.soldOut}
                      aria-label={`Add ${dish.name}`}
                      onClick={() => setBag((current) => ({ ...current, [dish.id]: (current[dish.id] ?? 0) + 1 }))}
                    />
                  );
                  return (
                    <li key={dish.id} className={styles.dish}>
                      {dish.photo && (
                        <div className={styles.media}>
                          <img className={styles.photo} src={dish.photo} alt="" />
                          {add}
                        </div>
                      )}
                      <div className={styles.dishText}>
                        <p className={styles.dishName}>
                          {dish.name} {dish.tag && <Badge tone="info">{dish.tag}</Badge>}
                        </p>
                        <p className={styles.dishDescription}>{dish.description}</p>
                        <p className={styles.dishPrice}>{dish.soldOut ? "Sold out" : money(dish.price)}</p>
                      </div>
                      {!dish.photo && add}
                    </li>
                  );
                })}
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
