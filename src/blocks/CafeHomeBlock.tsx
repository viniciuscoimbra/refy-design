"use client";
import { useState } from "react";
import {
  Button,
  IconButton,
  useCurrency,
  useLocale,
} from "../index";
import { photos } from "./photos";
import styles from "./CafeHomeBlock.module.css";

// The home of a coffee shop app: a stamp card toward the next free coffee on a dark card,
// what you ordered last time one tap away, the shop where you pick it up, and a round bag
// button that floats over everything. Prices and the shop are invented.
const STAMPS = 8;
const CARD = 10;
const again = [
  {
    id: "d1",
    name: "Pour-over coffee",
    detail: "Medium · oat milk",
    price: 9.5,
    photo: photos.cafePourOver,
  },
  {
    id: "d2",
    name: "Tea for two",
    detail: "Black tea · pot",
    price: 42,
    photo: photos.shopTeapot,
  },
];
const season = [
  {
    id: "m1",
    name: "Iced black tea",
    detail: "Lemon peel · 400 ml",
    price: 14,
  },
  { id: "m2", name: "Green tea with mint", detail: "Hot · 300 ml", price: 12 },
  {
    id: "m3",
    name: "Tea for two",
    detail: "Black tea · pot and two cups",
    price: 42,
  },
];
const CUP = "M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8Zm11 2h1.5a2.5 2.5 0 0 1 0 5H16";
const icon = (d: string, fill = false) => (
  <svg
    viewBox="0 0 24 24"
    fill={fill ? "currentColor" : "none"}
    stroke={fill ? "none" : "currentColor"}
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

export function CafeHomeBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (value: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency }).format(
      value,
    );
  const [bag, setBag] = useState(0);
  const [notice, setNotice] = useState("");
  return (
    <div className={styles.root}>
      <div className={styles.page}>
        <header className={styles.hero}>
          <p className={styles.hello}>Good afternoon, Clara</p>
          <h1 className={styles.title}>Your usual is a tap away</h1>
        </header>

        <section className={styles.rewards} aria-labelledby="cafe-rewards">
          <div className={styles.rewardsHead}>
            <h2 id="cafe-rewards" className={styles.rewardsTitle}>
              Stamp card
            </h2>
            <Button
              variant="ghost"
              onClick={() => setNotice("Your rewards open here in your app.")}
            >
              Details
            </Button>
          </div>
          <p className={styles.stars}>
            <span className={styles.starCount}>{STAMPS}</span>
            <span className={styles.of}>{`of ${CARD} stamps`}</span>
          </p>
          <ol className={styles.stamps} aria-hidden="true">
            {Array.from({ length: CARD }, (_, index) => (
              <li key={index} className={styles.stamp} data-on={index < STAMPS || undefined}>
                {index < STAMPS ? icon(CUP) : null}
              </li>
            ))}
          </ol>
          <p className={styles.left}>{`${CARD - STAMPS} coffees to a free one`}</p>
        </section>

        <section className={styles.again} aria-labelledby="cafe-again">
          <h2 id="cafe-again" className={styles.sectionTitle}>
            Order again
          </h2>
          <ul className={styles.drinks}>
            {again.map((drink) => (
              <li key={drink.id} className={styles.drink}>
                <img src={drink.photo} alt="" />
                <div className={styles.drinkText}>
                  <h3 className={styles.drinkName}>{drink.name}</h3>
                  <p className={styles.drinkDetail}>{drink.detail}</p>
                  <p className={styles.price}>{money(drink.price)}</p>
                </div>
                <Button
                  variant="primary"
                  onClick={() => (
                    setBag(bag + 1),
                    setNotice(`${drink.name} is in your bag.`)
                  )}
                >
                  Add
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.store} aria-labelledby="cafe-store">
          <h2 id="cafe-store" className={styles.sectionTitle}>
            Pick up at
          </h2>
          <div className={styles.storeCard}>
            <span className={styles.pin}>
              {icon(
                "M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
              )}
            </span>
            <div>
              <p className={styles.storeName}>Forest House · Pinheiros</p>
              <p className={styles.drinkDetail}>
                Open until 8 pm · ready in about 8 min
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => setNotice("Other shops open here in your app.")}
            >
              Change
            </Button>
          </div>
        </section>

        <section className={styles.season} aria-labelledby="cafe-season">
          <img
            className={styles.seasonPhoto}
            src={photos.cafeTeaTable}
            alt="A tea table with small white cups and a clay teapot"
          />
          <div className={styles.seasonText}>
            <p className={styles.seasonKicker}>On the menu</p>
            <h2 id="cafe-season" className={styles.seasonTitle}>
              Tea season
            </h2>
            <ul className={styles.seasonList}>
              {season.map((item) => (
                <li key={item.id}>
                  <div>
                    <p className={styles.drinkName}>{item.name}</p>
                    <p className={styles.seasonDetail}>{item.detail}</p>
                  </div>
                  <span className={styles.price}>{money(item.price)}</span>
                  <Button
                    variant="secondary"
                    onClick={() => (
                      setBag(bag + 1),
                      setNotice(`${item.name} is in your bag.`)
                    )}
                  >
                    Add
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <p className={styles.notice} role="status">
          {notice}
        </p>
        <IconButton
          className={styles.fab}
          aria-label={bag ? `Bag, ${bag} items` : "Bag"}
          variant="solid"
          size="lg"
          icon={
            <span className={styles.bag}>
              {icon("M6 8h12l-1 12H7zM9 8V6.5a3 3 0 0 1 6 0V8")}
              {bag ? <span className={styles.bagCount}>{bag}</span> : null}
            </span>
          }
          onClick={() => setNotice("Your bag opens here in your app.")}
        />
      </div>
    </div>
  );
}
