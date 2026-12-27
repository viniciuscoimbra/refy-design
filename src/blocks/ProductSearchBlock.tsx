"use client";
import { useId, useMemo, useState } from "react";
import type { FilterBarItem } from "../index";
import { Button, Checkbox, EmptyState, EntityCard, FilterBar, Range, Select, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./ProductSearchBlock.module.css";

// Search results of a home goods store. Products, brands and prices are invented. The pills turn
// the common filters on in one tap; "More filters" has all of them, and its button says how many
// products the filters leave. There are no counts per option: they would need a second query.
interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  /** Price before the sale, when there is one. */
  was?: number;
  rating: number;
  reviews: number;
  stock: boolean;
  freeShipping: boolean;
  image: string;
  imageAlt: string;
}
const products: Product[] = [
  { id: "p1", name: "Clay teapot", brand: "Moro", price: 129, rating: 4.7, reviews: 212, stock: true, freeShipping: true, image: photos.shopTeapot, imageAlt: "Brown clay teapot" },
  { id: "p2", name: "Dot grid notebook", brand: "Folha", price: 39, was: 49, rating: 4.5, reviews: 88, stock: true, freeShipping: false, image: photos.shopNotebook, imageAlt: "Notebook with a plain cover" },
  { id: "p3", name: "Stoneware mug", brand: "Moro", price: 45, rating: 4.8, reviews: 341, stock: true, freeShipping: false, image: photos.shopMug, imageAlt: "White stoneware mug" },
  { id: "p4", name: "Desk lamp", brand: "Lume", price: 249, was: 299, rating: 4.3, reviews: 57, stock: false, freeShipping: true, image: photos.shopLamp, imageAlt: "Desk lamp with a round shade" },
  { id: "p5", name: "Wool blanket, sand", brand: "Trama", price: 219, rating: 4.6, reviews: 120, stock: true, freeShipping: true, image: photos.shopBlanket, imageAlt: "Folded wool blanket" },
  { id: "p6", name: "Ceramic vase", brand: "Moro", price: 89, was: 119, rating: 4.4, reviews: 64, stock: true, freeShipping: false, image: photos.shopVase, imageAlt: "Tall ceramic vase" },
  { id: "p7", name: "Wool blanket, moss", brand: "Trama", price: 219, rating: 4.6, reviews: 98, stock: false, freeShipping: true, image: photos.shopBlanket, imageAlt: "Folded wool blanket" },
  { id: "p8", name: "Reading lamp", brand: "Lume", price: 189, rating: 4.1, reviews: 33, stock: true, freeShipping: false, image: photos.shopLamp, imageAlt: "Reading lamp with a round shade" },
  { id: "p9", name: "Lined notebook", brand: "Folha", price: 35, rating: 4.2, reviews: 41, stock: true, freeShipping: false, image: photos.shopNotebook, imageAlt: "Notebook with a plain cover" },
];
const brands = ["Folha", "Lume", "Moro", "Trama"];
const LOW = 0;
const HIGH = 300;
type Sort = "relevance" | "low" | "high" | "rating";

export function ProductSearchBlock() {
  const locale = useLocale();
  const countId = useId();
  const currency = useCurrency();
  const money = useMemo(() => {
    const format = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
    return (value: number) => format.format(value);
  }, [locale, currency]);
  const [stock, setStock] = useState(false);
  const [shipping, setShipping] = useState(false);
  const [sale, setSale] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [price, setPrice] = useState<[number, number]>([LOW, HIGH]);
  const [sort, setSort] = useState<Sort>("relevance");
  const [cart, setCart] = useState<string[]>([]);

  const priceOn = price[0] > LOW || price[1] < HIGH;
  const results = products
    .filter((item) => (!stock || item.stock) && (!shipping || item.freeShipping) && (!sale || item.was !== undefined))
    .filter((item) => picked.length === 0 || picked.includes(item.brand))
    .filter((item) => item.price >= price[0] && item.price <= price[1])
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : sort === "rating" ? b.rating - a.rating : 0));
  const activeCount = [stock, shipping, sale, picked.length > 0, priceOn].filter(Boolean).length;
  const clear = () => {
    setStock(false);
    setShipping(false);
    setSale(false);
    setPicked([]);
    setPrice([LOW, HIGH]);
  };
  const toggleBrand = (brand: string, on: boolean) => setPicked((list) => (on ? [...list, brand] : list.filter((item) => item !== brand)));

  const brandList = (
    <fieldset className={styles.group}>
      <legend>Brand</legend>
      {brands.map((brand) => (
        <Checkbox key={brand} label={brand} checked={picked.includes(brand)} onValueChange={(on) => toggleBrand(brand, on)} />
      ))}
    </fieldset>
  );
  const priceRange = <Range label="Price" min={LOW} max={HIGH} step={10} value={price} onChange={setPrice} formatValue={money} showValue />;
  const filters: FilterBarItem[] = [
    { id: "stock", label: "In stock", active: stock },
    { id: "shipping", label: "Free shipping", active: shipping },
    { id: "sale", label: "On sale", active: sale },
    { id: "brand", label: "Brand", value: picked.length ? picked.join(", ") : undefined, content: <div className={styles.popover}>{brandList}</div> },
    { id: "price", label: "Price", value: priceOn ? `${money(price[0])} – ${money(price[1])}` : undefined, content: <div className={styles.popover}>{priceRange}</div> },
  ];
  const onToggle = (id: string) => {
    if (id === "stock") setStock((on) => !on);
    if (id === "shipping") setShipping((on) => !on);
    if (id === "sale") setSale((on) => !on);
  };

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <div>
          <p className={styles.eyebrow}>Home · Kitchen and living</p>
          <h1>Home goods</h1>
        </div>
        <Select label="Sort by" value={sort} onValueChange={(next) => setSort(next as Sort)} block={false}>
          <option value="relevance">Relevance</option>
          <option value="low">Lowest price</option>
          <option value="high">Highest price</option>
          <option value="rating">Best rated</option>
        </Select>
      </header>
      <FilterBar
        label="Filter products"
        filters={filters}
        onToggle={onToggle}
        activeCount={activeCount}
        resultCount={results.length}
        onClear={clear}
        moreFilters={
          <div className={styles.more}>
            <fieldset className={styles.group}>
              <legend>Availability</legend>
              <Checkbox label="In stock" checked={stock} onValueChange={setStock} />
              <Checkbox label="Free shipping" checked={shipping} onValueChange={setShipping} />
              <Checkbox label="On sale" checked={sale} onValueChange={setSale} />
            </fieldset>
            {brandList}
            {priceRange}
          </div>
        }
      />
      <section className={styles.results} aria-labelledby={countId}>
        <h2 id={countId} aria-live="polite">
          {results.length === 1 ? "1 product" : `${results.length} products`}
        </h2>
        {results.length === 0 ? (
          <EmptyState
            title="No products match these filters"
            message="Turn off a filter or widen the price."
            action={
              <Button variant="secondary" onClick={clear}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <ul className={styles.grid}>
            {results.map((item) => (
              <li key={item.id}>
                <EntityCard
                  title={item.name}
                  subtitle={item.brand}
                  image={item.image}
                  imageAlt={item.imageAlt}
                  price={
                    item.was ? (
                      <span className={styles.price}>
                        <strong>{money(item.price)}</strong> <s aria-label={`Was ${money(item.was)}`}>{money(item.was)}</s>
                      </span>
                    ) : (
                      money(item.price)
                    )
                  }
                  badge={!item.stock ? "Out of stock" : item.was ? "On sale" : undefined}
                  badgeTone={!item.stock ? "neutral" : "success"}
                  meta={item.freeShipping ? "Free shipping" : undefined}
                  rating={{ value: item.rating, count: item.reviews }}
                  actions={item.stock ? [{ label: cart.includes(item.id) ? "In cart" : "Add to cart", onClick: () => setCart((list) => (list.includes(item.id) ? list : [...list, item.id])) }] : undefined}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
