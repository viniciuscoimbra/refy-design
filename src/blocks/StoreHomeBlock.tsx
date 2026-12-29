"use client";
import { useState } from "react";
import { Button, IconButton, ToastRegion, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./StoreHomeBlock.module.css";

// The home of a small store of handmade objects: one large photo with the season's line, the
// five aisles as photos, the week's new pieces with who made each one, and the promises of
// delivery and returns in one quiet band. The makers and prices are invented.
const aisles = [
  { id: "a1", name: "Ceramics", count: 48, photo: photos.shopShelf },
  { id: "a2", name: "Textiles", count: 31, photo: photos.shopTextiles },
  { id: "a3", name: "Lighting", count: 17, photo: photos.shopLight, focus: "bulb" },
  { id: "a5", name: "Kitchen", count: 39, photo: photos.shopKitchen, blend: true },
  { id: "a6", name: "Paper", count: 12, photo: photos.shopPaper, blend: true },
];
const fresh = [
  { id: "p1", name: "Lume table lamp", maker: "Oak workshop, Curitiba", price: 519, photo: photos.shopLamp },
  { id: "p2", name: "Glazed mug", maker: "Studio Barro, Cunha", price: 74, photo: photos.shopGlazedMug },
  { id: "p3", name: "Knit throw", maker: "Tear Manual, Resende", price: 248, photo: photos.shopThrow },
  { id: "p4", name: "Stitched notebook", maker: "Papel de Fibra, Olinda", price: 58, photo: photos.shopNotebookOpen },
];
const BAG = "M6 8h12l-1 12H7L6 8Zm3 0V6a3 3 0 0 1 6 0v2";
const HEART = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z";
const SEARCH = "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm5-2 4 4";
const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function StoreHomeBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  const [bag, setBag] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [toasts, setToasts] = useState<{ id: string; title: string }[]>([]);
  const say = (title: string) => setToasts([{ id: `${title}-${Date.now()}`, title }]);
  return (
    <div className={styles.root}>
      <div className={styles.page}>
        <header className={styles.top}>
          <p className={styles.brand}>Atelier Brasa</p>
          <nav className={styles.nav} aria-label="Categories">
            {aisles.map((aisle) => (
              <a key={aisle.id} href={`#${aisle.id}`} onClick={(event) => event.preventDefault()}>{aisle.name}</a>
            ))}
          </nav>
          <div className={styles.tools}>
            <IconButton aria-label="Search the store" variant="ghost" icon={icon(SEARCH)} onClick={() => say("Search opens here in your store.")} />
            <span className={styles.bag}>
              <IconButton aria-label={bag.length ? `Bag, ${bag.length} items` : "Bag, empty"} variant="ghost" icon={icon(BAG)} onClick={() => say(bag.length ? "Your bag opens here." : "Your bag is empty.")} />
              {bag.length ? <span className={styles.count} aria-hidden="true">{bag.length}</span> : null}
            </span>
          </div>
        </header>

        <section className={styles.hero} aria-labelledby="store-hero">
          <img className={styles.heroPhoto} src={photos.shopTable} alt="A long table set with clay plates, a rust linen runner and dried flowers" />
          <div className={styles.heroText}>
            <p className={styles.eyebrow}>Winter collection</p>
            <h1 id="store-hero" className={styles.title}>Made by hand, made to stay</h1>
            <p className={styles.lead}>Clay, linen and oak from eleven small workshops. Each piece ships with the name of who made it.</p>
            <Button variant="primary" onClick={() => say("The winter collection opens here.")}>See the collection</Button>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="store-aisles">
          <h2 id="store-aisles" className={styles.sectionTitle}>Shop by category</h2>
          <ul className={styles.aisles}>
            {aisles.map((aisle) => (
              <li key={aisle.id} id={aisle.id}>
                <a className={styles.aisle} href={`#${aisle.id}`} onClick={(event) => { event.preventDefault(); say(`${aisle.name} opens here.`); }}>
                  <span className={styles.disc} data-blend={("blend" in aisle && aisle.blend) || undefined} data-focus={"focus" in aisle ? aisle.focus : undefined}>
                    <img src={aisle.photo} alt="" />
                  </span>
                  <span className={styles.aisleName}>{aisle.name}</span>
                  <span className={styles.aisleCount}>{aisle.count} pieces</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="store-new">
          <div className={styles.sectionHead}>
            <h2 id="store-new" className={styles.sectionTitle}>New this week</h2>
            <Button variant="ghost" onClick={() => say("Every new piece opens here.")}>See all</Button>
          </div>
          <ul className={styles.products}>
            {fresh.map((item) => {
              const inBag = bag.includes(item.id);
              const isSaved = saved.includes(item.id);
              return (
                <li key={item.id} className={styles.product}>
                  <div className={styles.productPhoto}>
                    <img src={item.photo} alt="" />
                    <span className={styles.save} data-on={isSaved || undefined}>
                      <IconButton
                        aria-label={isSaved ? `Remove ${item.name} from saved` : `Save ${item.name}`}
                        variant="ghost"
                        size="sm"
                        icon={icon(HEART)}
                        onClick={() => setSaved((list) => (isSaved ? list.filter((id) => id !== item.id) : [...list, item.id]))}
                      />
                    </span>
                  </div>
                  <p className={styles.maker}>{item.maker}</p>
                  <h3 className={styles.productName}>{item.name}</h3>
                  <div className={styles.buy}>
                    <p className={styles.price}>{money(item.price)}</p>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        if (inBag) return;
                        setBag((list) => [...list, item.id]);
                        say(`${item.name} is in your bag.`);
                      }}
                    >
                      {inBag ? "In your bag" : "Add to bag"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <ul className={styles.promises} aria-label="How we ship">
          <li><strong>Free delivery</strong> on orders over {money(300)}</li>
          <li><strong>30 days</strong> to return, no questions</li>
          <li><strong>Packed in paper</strong>, no plastic</li>
        </ul>
      </div>
      <ToastRegion toasts={toasts} onDismiss={() => setToasts([])} />
    </div>
  );
}
