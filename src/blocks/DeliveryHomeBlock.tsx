"use client";
import { useMemo, useState } from "react";
import { Badge, Button, Chip, ChipGroup, EmptyState, IconButton, Input, ToastRegion, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./DeliveryHomeBlock.module.css";

// Home of a food delivery app: where it delivers, search, categories with a photo, quick filters and
// the stores near you. A category, the filters and the search all narrow the same list; a closed store
// stays in the list, faded, with the time it opens. Stores, prices and times are invented.

type CategoryId = "pizza" | "burger" | "japanese" | "healthy" | "sweets" | "grocery";
interface Store {
  id: string;
  name: string;
  kind: string;
  category: CategoryId;
  rating: number;
  reviews: number;
  minutes: [number, number];
  fee: number;
  photo: string;
  opensAt?: string;
  offer?: string;
}

const categories: { id: CategoryId; label: string; photo: string }[] = [
  { id: "pizza", label: "Pizza", photo: photos.foodPizza },
  { id: "burger", label: "Burgers", photo: photos.foodBurger },
  { id: "japanese", label: "Japanese", photo: photos.foodJapanese },
  { id: "healthy", label: "Healthy", photo: photos.foodHealthy },
  { id: "sweets", label: "Sweets", photo: photos.foodSweets },
  { id: "grocery", label: "Grocery", photo: photos.foodGrocery },
];

const stores: Store[] = [
  { id: "forno", name: "Forno de Pedra", kind: "Pizza", category: "pizza", rating: 4.8, reviews: 2140, minutes: [30, 40], fee: 0, photo: photos.storePizzeria, offer: "20% off the second pizza" },
  { id: "brasa", name: "Brasa Burger", kind: "Burgers", category: "burger", rating: 4.6, reviews: 980, minutes: [20, 30], fee: 5.99, photo: photos.storeBurger },
  { id: "lamen", name: "Lamen da Vila", kind: "Japanese", category: "japanese", rating: 4.9, reviews: 1320, minutes: [35, 45], fee: 6.49, photo: photos.storeRamen },
  { id: "porto", name: "Açaí do Porto", kind: "Açaí and bowls", category: "healthy", rating: 4.7, reviews: 640, minutes: [15, 25], fee: 0, photo: photos.storeAcai },
  { id: "trigo", name: "Padaria Trigo", kind: "Bakery", category: "sweets", rating: 4.5, reviews: 410, minutes: [20, 30], fee: 3.99, photo: photos.storeBakery, opensAt: "6 am" },
  { id: "feira", name: "Mercado Feira", kind: "Grocery", category: "grocery", rating: 4.4, reviews: 3050, minutes: [40, 60], fee: 7.9, photo: photos.storeMarket },
];

type Filter = "free" | "fast" | "top";
const filters: { id: Filter; label: string; test: (store: Store) => boolean }[] = [
  { id: "free", label: "Free delivery", test: (store) => store.fee === 0 },
  { id: "fast", label: "Under 30 min", test: (store) => store.minutes[1] <= 30 },
  { id: "top", label: "Rated 4.7+", test: (store) => store.rating >= 4.7 },
];

const glyph = (d: string, fill = "none") => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const heart = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z";
const pin = "M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";
const bag = "M6 8h12l-1 12H7L6 8zM9 8V6a3 3 0 0 1 6 0v2";
const star = <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" /></svg>;

const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function DeliveryHomeBlock() {
  const currency = useCurrency();
  const locale = useLocale();
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);
  const decimal = (value: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [active, setActive] = useState<Filter[]>([]);
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>(["lamen"]);
  const [notice, setNotice] = useState("");

  const shown = useMemo(() => {
    const words = normalize(query.trim());
    return stores.filter(
      (store) =>
        (!category || store.category === category) &&
        active.every((id) => filters.find((filter) => filter.id === id)!.test(store)) &&
        (!words || normalize(`${store.name} ${store.kind}`).includes(words)),
    );
  }, [category, active, query]);
  const clear = () => {
    setCategory(null);
    setActive([]);
    setQuery("");
  };

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <button type="button" className={styles.address} aria-label="Delivering to Rua Harmonia, 120. Change address" onClick={() => setNotice("Your saved addresses open here.")}>
          {glyph(pin)}
          <span className={styles.addressText}>
            <span className={styles.addressLabel}>Delivering to</span>
            <span className={styles.addressLine}>Rua Harmonia, 120</span>
          </span>
          {glyph("M6 9l6 6 6-6")}
        </button>
        <IconButton variant="outline" icon={glyph(bag)} aria-label="Bag, empty" onClick={() => setNotice("Your bag is empty. Pick a store to start.")} />
      </header>

      <Input type="search" aria-label="Search stores and dishes" placeholder="Search stores and dishes" value={query} onChange={(event) => setQuery(event.target.value)} block />

      <nav aria-label="Categories">
        <ul className={styles.categories}>
          {categories.map((item) => {
            const on = category === item.id;
            return (
              <li key={item.id}>
                <button type="button" className={styles.category} aria-pressed={on} onClick={() => setCategory(on ? null : item.id)}>
                  <img className={styles.categoryPhoto} src={item.photo} alt="" />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <ChipGroup label="Filters" hideLabel mode="multiple" value={active} onChange={(next) => setActive(next as Filter[])} className={styles.filters}>
        {filters.map((filter) => (
          <Chip key={filter.id} value={filter.id} showCheck>
            {filter.label}
          </Chip>
        ))}
      </ChipGroup>

      <section className={styles.section} aria-labelledby="stores-title">
        <div className={styles.sectionHead}>
          <h2 id="stores-title" className={styles.sectionTitle}>
            {category ? categories.find((item) => item.id === category)!.label : "Stores near you"}
          </h2>
          <span className={styles.count}>{shown.length === 1 ? "1 store" : `${shown.length} stores`}</span>
        </div>
        <ToastRegion toasts={notice ? [{ id: notice, title: notice }] : []} onDismiss={() => setNotice("")} />
        {shown.length === 0 ? (
          <EmptyState
            title="No store with these filters"
            message="Take out a filter or pick another category."
            action={<Button variant="secondary" onClick={clear}>Clear filters</Button>}
          />
        ) : (
          <ul className={styles.stores}>
            {shown.map((store) => {
              const isSaved = saved.includes(store.id);
              return (
                <li key={store.id} className={styles.store} data-closed={store.opensAt ? "" : undefined}>
                  <div className={styles.media}>
                    <img className={styles.photo} src={store.photo} alt="" />
                    {store.offer && <Badge className={styles.offer} tone="success">{store.offer}</Badge>}
                    <IconButton
                      className={styles.save}
                      variant="floating"
                      size="lg"
                      icon={glyph(heart, isSaved ? "currentColor" : "none")}
                      aria-label={`Save ${store.name}`}
                      aria-pressed={isSaved}
                      onClick={() => setSaved((list) => (isSaved ? list.filter((id) => id !== store.id) : [...list, store.id]))}
                    />
                  </div>
                  <button type="button" className={styles.storeLink} onClick={() => setNotice(`Opening ${store.name}`)}>
                    <span className={styles.storeName}>{store.name}</span>
                  </button>
                  <p className={styles.storeMeta}>
                    <span className={styles.rating}>
                      {star}
                      {decimal(store.rating)}
                    </span>
                    <span>{`(${store.reviews.toLocaleString(locale)})`}</span>
                    <span aria-hidden="true">·</span>
                    <span>{store.kind}</span>
                  </p>
                  <p className={styles.storeMeta}>
                    {store.opensAt ? (
                      <span className={styles.closed}>{`Closed · opens at ${store.opensAt}`}</span>
                    ) : (
                      <>
                        <span>{`${store.minutes[0]}–${store.minutes[1]} min`}</span>
                        <span aria-hidden="true">·</span>
                        {store.fee === 0 ? <span className={styles.free}>Free delivery</span> : <span>{`Delivery ${money(store.fee)}`}</span>}
                      </>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
