"use client";
import { useState } from "react";
import { Accordion, Avatar, Badge, Button, CompareSlider, Countdown, ImageGallery, Rating, Tabs, ToastRegion, VariantPicker, useCurrency, useLocale } from "../index";
import type { ToastData, VariantOption } from "../index";
import { photos } from "./photos";
import styles from "./ProductPageBlock.module.css";

const bagIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);

// The sale always ends 2 days and 7 hours after the page opens, so the preview never sits on an
// expired offer. When the countdown ends, it shows "Summer sale ended" and the page goes back to full price.
const OFFER_LENGTH = (2 * 24 + 7) * 60 * 60 * 1000;
const PRICE = 649;
const SALE_PRICE = 519;

// Swatch colors come from the product data (the wood itself), not from the theme.
const finishes: VariantOption[] = [
  { value: "oak", label: "Natural oak", color: "#c49a6c" },
  { value: "walnut", label: "Walnut", color: "#5a3b2a" },
  { value: "ash", label: "Black ash", color: "#2f2c2a", hint: "Only 2 left" },
];
const sizes: VariantOption[] = [
  { value: "s", label: "Small · 30 cm" },
  { value: "m", label: "Medium · 42 cm" },
  { value: "l", label: "Large · 55 cm", unavailable: true },
];

const gallery = [
  { src: photos.shopLamp, alt: "Lume table lamp lit, with a wooden base and a linen shade", caption: "Natural oak, lit" },
  { src: photos.homeStudio, alt: "Bright living room with a gray sofa and a large plant", caption: "In the living room" },
  { src: photos.homeQuiet, alt: "Quiet room with large windows facing the trees", caption: "In the reading corner" },
];

const reviews = [
  { id: "r1", name: "Ana", photo: photos.personAna, rating: 5, date: "2027-01-12", text: "Warm light, sturdy base. The dimmer goes low enough for reading at night." },
  { id: "r2", name: "Bruno", photo: photos.personBruno, rating: 4, date: "2026-12-28", text: "Beautiful wood. The cable could be a little longer." },
  { id: "r3", name: "Clara", photo: photos.personClara, rating: 5, date: "2026-12-03", text: "Arrived well packed in four days. It looks even better than in the photos." },
];

export function ProductPageBlock() {
  const currency = useCurrency();
  // Prices follow the page currency and dates are fixed; Intl writes both the way the page's language does.
  const locale = useLocale();
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
  const [finish, setFinish] = useState("oak");
  const [size, setSize] = useState("m");
  const [ended, setEnded] = useState(false);
  // Read once, when the page opens; the Countdown keeps the clock from then on.
  const [openedAt] = useState(() => Date.now());
  const [bag, setBag] = useState(0);
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const price = ended ? PRICE : SALE_PRICE;
  const finishLabel = finishes.find((option) => option.value === finish)?.label ?? "";
  const sizeLabel = sizes.find((option) => option.value === size)?.label ?? "";

  const add = () => {
    // Demo only: the bag lives in this preview.
    setBag((count) => count + 1);
    setToasts([{ id: `added-${bag + 1}`, title: "Added to your bag", description: `${finishLabel} · ${sizeLabel}`, tone: "success" }]);
  };

  return (
    <div className={styles.page}>
      <div className={styles.topbar}>
        <span className={styles.eyebrow}>Lighting · Table lamps</span>
        <span className={styles.bag} data-testid="product-bag">
          {bagIcon}
          {bag === 0 ? "Bag is empty" : bag === 1 ? "1 item in the bag" : `${bag} items in the bag`}
        </span>
      </div>

      <div className={styles.layout}>
        <div className={styles.media}>
          <ImageGallery images={gallery} label="Lume table lamp photos" layout="featured" />
        </div>

        <section className={styles.buy} aria-labelledby="product-title">
          <span className={styles.brand}>Atelier Brasa</span>
          <h1 id="product-title" className={styles.title}>Lume table lamp</h1>
          <Rating label="Average rating" value={4.7} count={128} readOnly size="sm" />
          <div className={styles.priceRow}>
            <strong className={styles.price} data-testid="product-price">{money.format(price)}</strong>
            {!ended && (
              <>
                <s className={styles.was}>
                  <span className={styles.srOnly}>Was </span>
                  {money.format(PRICE)}
                </s>
                <Badge tone="danger">20% off</Badge>
              </>
            )}
          </div>
          <Countdown
            to={openedAt + OFFER_LENGTH}
            now={openedAt}
            label="Summer sale ends in"
            completedLabel="Summer sale ended"
            tone="danger"
            size="sm"
            onComplete={() => setEnded(true)}
          />
          <p className={styles.muted}>{`Or 6 interest-free payments of ${money.format(price / 6)}.`}</p>

          <VariantPicker label="Finish" type="swatch" options={finishes} value={finish} onChange={setFinish} />
          <VariantPicker label="Size" options={sizes} value={size} onChange={setSize} />

          <Button variant="primary" size="lg" block leadingIcon={bagIcon} onClick={add}>
            {`Add to bag · ${money.format(price)}`}
          </Button>
          <p className={styles.muted}>Free shipping. Delivery in 3 to 6 business days.</p>

          <Accordion
            variant="plain"
            size="sm"
            items={[
              { id: "shipping", title: "Shipping and returns", content: <p className={styles.text}>Ships from São Paulo in 1 business day. Return it within 30 days of delivery, with free pickup.</p> },
              { id: "care", title: "Care", content: <p className={styles.text}>Dust with a dry cloth. Keep the wood away from direct sun and use bulbs of up to 8 W.</p> },
              { id: "warranty", title: "Warranty", content: <p className={styles.text}>Two years on the dimmer and the wiring, five years on the wooden base.</p> },
            ]}
          />
        </section>
      </div>

      <section className={styles.compare} aria-labelledby="product-compare">
        <div className={styles.compareText}>
          <h2 id="product-compare" className={styles.subtitle}>See the dimmer</h2>
          <p className={styles.muted}>Drag the divider, or use the arrow keys, to compare the lowest and the highest setting.</p>
        </div>
        <CompareSlider
          label="Compare dimmer settings"
          beforeLabel="Dimmed to 30%"
          afterLabel="Full brightness"
          aspectRatio={4 / 3}
          before={<img className={`${styles.photo} ${styles.dimmed}`} src={photos.shopLamp} alt="The lamp dimmed to 30%" />}
          after={<img className={styles.photo} src={photos.shopLamp} alt="The lamp at full brightness" />}
        />
      </section>

      <Tabs
        items={[
          {
            id: "details",
            label: "Details",
            content: (
              <div className={styles.details}>
                <p className={styles.text}>
                  A turned wood base and a washed linen shade. The touch dimmer under the shade goes from a reading glow to full light, and the warm LED bulb is included.
                </p>
                <dl className={styles.specs}>
                  <div><dt>Materials</dt><dd>Solid wood, linen, brass</dd></div>
                  <div><dt>Bulb</dt><dd>E27 LED, 6 W, 2700 K (included)</dd></div>
                  <div><dt>Cable</dt><dd>1.8 m, fabric covered</dd></div>
                  <div><dt>Weight</dt><dd>2.1 kg (medium)</dd></div>
                </dl>
              </div>
            ),
          },
          {
            id: "reviews",
            label: "Reviews",
            badge: reviews.length,
            content: (
              <ul className={styles.reviews}>
                {reviews.map((review) => (
                  <li key={review.id} className={styles.review}>
                    <Avatar src={review.photo} alt="" initials={review.name.slice(0, 1)} size="sm" />
                    <div className={styles.reviewText}>
                      <div className={styles.reviewHead}>
                        <strong>{review.name}</strong>
                        <time className={styles.muted} dateTime={review.date}>{day.format(new Date(review.date))}</time>
                      </div>
                      <Rating label={`Rating from ${review.name}`} value={review.rating} readOnly size="sm" showValue={false} />
                      <p className={styles.text}>{review.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ),
          },
        ]}
      />
      <ToastRegion toasts={toasts} onDismiss={(id) => setToasts((list) => list.filter((toast) => toast.id !== id))} />
    </div>
  );
}
