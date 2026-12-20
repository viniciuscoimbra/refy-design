"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { CalendarDayInfo, DateRange, FilterBarItem } from "../index";
import { Button, Calendar, Checkbox, D3Chart, Drawer, EntityCard, FilterBar, Range, Segmented, useLocale } from "../index";
import { neighborhoodFeatureCollection } from "./neighborhoods.geojson";
import { photos } from "./photos";
import styles from "./StaySearchBlock.module.css";

// Five districts of a sample city. The shapes come from neighborhoods.geojson; the names are generic.
const districts = [
  { id: "planalto", label: "Old Town" },
  { id: "itapoa", label: "Lakeside" },
  { id: "vila-cloris", label: "Hillside" },
  { id: "campo-alegre", label: "Garden District" },
  { id: "santa-amelia", label: "Riverside" },
];
const districtName = (id: string) => districts.find((row) => row.id === id)!.label;
/** The value of each district is how many stays it has with the current filters. */
const featuresFor = (count: (district: string) => number) => ({
  type: "FeatureCollection" as const,
  features: neighborhoodFeatureCollection.features.map((feature) => ({
    type: "Feature" as const,
    id: feature.properties.id,
    properties: { name: districtName(feature.properties.id), value: count(feature.properties.id) },
    geometry: { type: "Polygon" as const, coordinates: feature.geometry.coordinates },
  })),
});

type Amenity = "wifi" | "kitchen" | "ac" | "washer";
interface Stay {
  id: string;
  title: string;
  district: string;
  photo: string;
  alt: string;
  entire: boolean;
  place: string;
  bedrooms: number;
  /** Price of a weeknight, in BRL. */
  base: number;
  rating: number;
  reviews: number;
  freeCancellation: boolean;
  pool: boolean;
  pets: boolean;
  amenities: Amenity[];
  /** Where the price pin sits, from the middle of the district, on a map 414 px wide. */
  pin: [number, number];
}
const stays: Stay[] = [
  { id: "s1", title: "Loft with a balcony garden", district: "planalto", photo: photos.homeBalcony, alt: "Balcony full of plants", entire: true, place: "Entire home", bedrooms: 1, base: 420, rating: 4.9, reviews: 212, freeCancellation: true, pool: false, pets: true, amenities: ["wifi", "kitchen"], pin: [-22, 24] },
  { id: "s2", title: "Bright studio near the square", district: "planalto", photo: photos.homeStudio, alt: "Studio with a bed, a table and a large window", entire: true, place: "Entire home", bedrooms: 1, base: 290, rating: 4.7, reviews: 98, freeCancellation: true, pool: false, pets: false, amenities: ["wifi", "kitchen"], pin: [28, 54] },
  { id: "s3", title: "Penthouse with a pool terrace", district: "itapoa", photo: photos.homePenthouse, alt: "Terrace with a view over the rooftops", entire: true, place: "Entire home", bedrooms: 3, base: 980, rating: 4.95, reviews: 64, freeCancellation: false, pool: true, pets: false, amenities: ["wifi", "kitchen", "ac"], pin: [-24, -38] },
  { id: "s4", title: "Quiet room facing the trees", district: "vila-cloris", photo: photos.homeQuiet, alt: "Living room with a window onto trees", entire: false, place: "Private room", bedrooms: 1, base: 210, rating: 4.6, reviews: 143, freeCancellation: true, pool: false, pets: true, amenities: ["wifi"], pin: [7, -15] },
  { id: "s5", title: "House with a garden and pool", district: "campo-alegre", photo: photos.coverSunday, alt: "Open window over a garden", entire: true, place: "Entire home", bedrooms: 3, base: 760, rating: 4.8, reviews: 51, freeCancellation: true, pool: true, pets: true, amenities: ["kitchen", "washer"], pin: [32, -13] },
  { id: "s6", title: "Cottage next to the park", district: "itapoa", photo: photos.coverPlateau, alt: "Green field after the rain", entire: true, place: "Entire home", bedrooms: 2, base: 540, rating: 4.85, reviews: 37, freeCancellation: true, pool: false, pets: true, amenities: ["wifi", "ac"], pin: [4, 27] },
  { id: "s7", title: "Room in a shared house", district: "santa-amelia", photo: photos.homeStudio, alt: "Bright room with a bed and a table", entire: false, place: "Private room", bedrooms: 1, base: 180, rating: 4.4, reviews: 76, freeCancellation: false, pool: false, pets: false, amenities: ["wifi", "washer"], pin: [-33, -28] },
  { id: "s8", title: "Apartment by the river", district: "santa-amelia", photo: photos.homeQuiet, alt: "Living room with plants by the window", entire: true, place: "Entire home", bedrooms: 2, base: 460, rating: 4.7, reviews: 120, freeCancellation: true, pool: false, pets: false, amenities: ["wifi", "kitchen", "ac", "washer"], pin: [17, 22] },
];

// Sample season: February and March 2027. Nights on the 9th, 20th and 27th are sold out everywhere.
const firstDay = new Date(2027, 1, 1);
const lastDay = new Date(2027, 2, 31);
const soldOutDays = [9, 20, 27];
const isSoldOut = (date: Date) => soldOutDays.includes(date.getDate());
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
/** Friday and Saturday nights cost more; Tuesday and Wednesday cost less. */
const nightly = (stay: Stay, date: Date) => {
  const day = date.getDay();
  const factor = day === 5 || day === 6 ? 1.2 : day === 2 || day === 3 ? 0.85 : 1;
  return Math.round((stay.base * factor) / 10) * 10;
};
const nightsOf = (range: DateRange) => {
  if (!range.start || !range.end) return [];
  const list: Date[] = [];
  for (let day = range.start; day < range.end; day = addDays(day, 1)) list.push(day);
  return list;
};

const PRICE_MAX = 1200;
const amenityOptions: { id: Amenity; label: string }[] = [
  { id: "wifi", label: "Wi-Fi" },
  { id: "kitchen", label: "Kitchen" },
  { id: "ac", label: "Air conditioning" },
  { id: "washer", label: "Washer" },
];
const SMALL = "(max-width: 640px)";

export function StaySearchBlock() {
  const locale = useLocale();
  const money = useMemo(() => {
    const format = new Intl.NumberFormat(locale, { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
    return (value: number) => format.format(value);
  }, [locale]);
  const dayMonth = useMemo(() => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }), [locale]);

  const [toggles, setToggles] = useState<string[]>(["free-cancellation"]);
  const [price, setPrice] = useState<[number, number]>([0, PRICE_MAX]);
  const [placeType, setPlaceType] = useState("any");
  const [bedrooms, setBedrooms] = useState("0");
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [range, setRange] = useState<DateRange>({ start: new Date(2027, 1, 12), end: new Date(2027, 1, 15) });
  const [dateNote, setDateNote] = useState("");
  const [datesOpen, setDatesOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [pointed, setPointed] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [mapDistrict, setMapDistrict] = useState<string | null>(null);
  const [small, setSmall] = useState(false);
  const mapRef = useRef<HTMLElement>(null);
  const resultsId = useId();
  const mapId = useId();

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia(SMALL);
    const update = () => setSmall(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  const nights = nightsOf(range);
  const priceOf = (stay: Stay) => {
    const total = nights.reduce((sum, night) => sum + nightly(stay, night), 0);
    return { total, perNight: nights.length ? Math.round(total / nights.length) : stay.base };
  };
  const minBedrooms = Number(bedrooms);
  const priced = price[0] > 0 || price[1] < PRICE_MAX;
  // Every filter but the price: the calendar shows the lowest price among these stays.
  const matchesNonPrice = (stay: Stay) =>
    (!toggles.includes("free-cancellation") || stay.freeCancellation) &&
    (!toggles.includes("pool") || stay.pool) &&
    (!toggles.includes("pets") || stay.pets) &&
    (placeType === "any" || (placeType === "entire") === stay.entire) &&
    stay.bedrooms >= minBedrooms &&
    amenities.every((amenity) => stay.amenities.includes(amenity));
  const candidates = stays.filter(matchesNonPrice);
  const results = candidates.filter((stay) => {
    const perNight = priceOf(stay).perNight;
    return perNight >= price[0] && perNight <= price[1];
  });
  const activeCount = toggles.length + (priced ? 1 : 0) + (placeType !== "any" ? 1 : 0) + (minBedrooms > 0 ? 1 : 0) + amenities.length;

  const toggle = (id: string) => {
    if (id === "entire") {
      setPlaceType((current) => (current === "entire" ? "any" : "entire"));
      return;
    }
    setToggles((ids) => (ids.includes(id) ? ids.filter((row) => row !== id) : [...ids, id]));
  };
  const toggleAmenity = (id: Amenity) => setAmenities((ids) => (ids.includes(id) ? ids.filter((row) => row !== id) : [...ids, id]));
  const clear = () => {
    setToggles([]);
    setPrice([0, PRICE_MAX]);
    setPlaceType("any");
    setBedrooms("0");
    setAmenities([]);
  };

  // Lowest price of each night among the stays that match, and the cheapest nights of the season.
  const lowest = (date: Date) => (candidates.length ? Math.min(...candidates.map((stay) => nightly(stay, date))) : undefined);
  let cheapest = Infinity;
  for (let day = firstDay; day <= lastDay; day = addDays(day, 1)) {
    const low = isSoldOut(day) ? undefined : lowest(day);
    if (low !== undefined) cheapest = Math.min(cheapest, low);
  }
  const dayInfo = (date: Date): CalendarDayInfo | undefined => {
    if (date < firstDay || date > lastDay) return undefined;
    if (isSoldOut(date)) return { text: "—", label: "Sold out", tone: "muted" };
    const low = lowest(date);
    if (low === undefined) return undefined;
    const text = money(low);
    return { text, label: `${text} per night`, tone: low === cheapest ? "positive" : "default" };
  };
  const chooseDates = (value: DateRange) => {
    if (value.start && !value.end && isSoldOut(value.start)) {
      setDateNote("That night is sold out. Pick another check-in date.");
      return;
    }
    if (nightsOf(value).some(isSoldOut)) {
      setRange({ start: value.start, end: null });
      setDateNote("There is a sold-out night before that date. Pick another check-out date.");
      return;
    }
    setDateNote("");
    setRange(value);
  };

  const datesText = range.start && range.end ? `${dayMonth.format(range.start)} – ${dayMonth.format(range.end)}` : range.start ? `${dayMonth.format(range.start)} – check-out?` : "Add dates";
  const nightsText = nights.length === 1 ? "1 night" : `${nights.length} nights`;
  const totalText = (total: number) => (nights.length === 1 ? `${money(total)} for 1 night` : `${money(total)} for ${nights.length} nights`);
  const priceLabel = priced ? (price[0] > 0 ? `${money(price[0])} – ${money(price[1])}` : `up to ${money(price[1])}`) : undefined;

  const highlighted = (stay: Stay) => (pointed ?? selected) === stay.id || (!pointed && !selected && mapDistrict === stay.district);
  const showOnMap = (stay: Stay) => {
    setSelected(stay.id);
    setMapOpen(true);
    requestAnimationFrame(() => mapRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };

  const priceControl = (
    <div className={styles.priceControl}>
      <Range label="Price per night" min={0} max={PRICE_MAX} step={20} value={price} onChange={setPrice} formatValue={money} showValue />
    </div>
  );
  const filters: FilterBarItem[] = [
    { id: "free-cancellation", label: "Free cancellation", active: toggles.includes("free-cancellation") },
    { id: "price", label: "Price", value: priceLabel, content: priceControl },
    { id: "pool", label: "Pool", active: toggles.includes("pool") },
    { id: "pets", label: "Pets allowed", active: toggles.includes("pets") },
    { id: "entire", label: "Entire home", active: placeType === "entire" },
  ];
  const moreFilters = (
    <div className={styles.drawer}>
      <section className={styles.drawerSection}>
        <h3>Price per night</h3>
        {priceControl}
      </section>
      <section className={styles.drawerSection}>
        <h3>Type of place</h3>
        <Segmented
          label="Type of place"
          value={placeType}
          onChange={setPlaceType}
          options={[
            { value: "any", label: "Any type" },
            { value: "entire", label: "Entire home" },
            { value: "room", label: "Private room" },
          ]}
        />
      </section>
      <section className={styles.drawerSection}>
        <h3>Bedrooms</h3>
        <Segmented
          label="Bedrooms"
          value={bedrooms}
          onChange={setBedrooms}
          options={[
            { value: "0", label: "Any" },
            { value: "1", label: "1+" },
            { value: "2", label: "2+" },
            { value: "3", label: "3+" },
          ]}
        />
      </section>
      <section className={styles.drawerSection}>
        <h3>Amenities</h3>
        {amenityOptions.map((option) => (
          <Checkbox key={option.id} label={option.label} checked={amenities.includes(option.id)} onChange={() => toggleAmenity(option.id)} />
        ))}
      </section>
      <section className={styles.drawerSection}>
        <h3>Booking options</h3>
        <Checkbox label="Free cancellation" checked={toggles.includes("free-cancellation")} onChange={() => toggle("free-cancellation")} />
        <Checkbox label="Pool" checked={toggles.includes("pool")} onChange={() => toggle("pool")} />
        <Checkbox label="Pets allowed" checked={toggles.includes("pets")} onChange={() => toggle("pets")} />
      </section>
    </div>
  );

  const map = (
    <D3Chart
      type="geo"
      features={featuresFor((district) => results.filter((stay) => stay.district === district).length)}
      title="Stays on the map"
      label="Map of the districts with the price of each stay. Use the arrow keys to move between districts."
      height={small ? 260 : 340}
      legend={false}
      showTitle={false}
      dataTable="disclosure"
      onHover={(datum) => setMapDistrict(datum ? String(datum.id) : null)}
      colorScale={(value) => (Number(value) > 0 ? "var(--primary-soft)" : "var(--surface-container-high)")}
      renderOverlay={({ scene, width: mapWidth }) => (
        <g className={styles.pins} aria-hidden="true">
          {scene.marks.flatMap((mark) => {
            const here = results.filter((stay) => stay.district === mark.id);
            const k = mapWidth / 414;
            return here.map((stay) => {
              const text = money(priceOf(stay).perNight);
              const width = text.length * 7.5 + 18;
              const x = (mark.x ?? 0) + stay.pin[0] * k;
              const y = (mark.y ?? 0) + stay.pin[1] * k;
              return (
                <g
                  key={stay.id}
                  className={styles.pin}
                  transform={`translate(${x} ${y})`}
                  data-on={highlighted(stay) || undefined}
                  data-stay={stay.id}
                  onPointerEnter={() => setPointed(stay.id)}
                  onPointerLeave={() => setPointed(null)}
                >
                  <rect x={-width / 2} y={-12} width={width} height={24} rx={12} />
                  <text>{text}</text>
                </g>
              );
            });
          })}
        </g>
      )}
      tooltip={{
        render: (datum) => {
          const here = results.filter((stay) => stay.district === datum.id);
          return (
            <>
              <strong>{districtName(String(datum.id))}</strong>
              <span>
                {here.length === 0
                  ? "No stays with these filters"
                  : here.length === 1
                    ? `1 stay, ${money(priceOf(here[0]).perNight)} per night`
                    : `${here.length} stays, from ${money(Math.min(...here.map((stay) => priceOf(stay).perNight)))} per night`}
              </span>
            </>
          );
        },
      }}
    />
  );

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <div>
          <h1>Places to stay</h1>
          <p>Prices per night for the dates you pick. The total includes every night.</p>
        </div>
        <Button variant="secondary" aria-haspopup="dialog" aria-expanded={datesOpen} onClick={() => setDatesOpen(true)}>
          {`Dates: ${datesText}`}
        </Button>
      </header>
      <div className={styles.search} role="search" aria-label="Search stays">
        <FilterBar
          label="Filter stays"
          filters={filters}
          onToggle={toggle}
          activeCount={activeCount}
          resultCount={results.length}
          onClear={clear}
          moreFilters={moreFilters}
        />
      </div>
      <section className={styles.layout} aria-labelledby={resultsId}>
        <div className={styles.resultsHead}>
          <h2 id={resultsId} aria-live="polite">
            {results.length === 1 ? "1 stay" : `${results.length} stays`}
          </h2>
          <p>{nights.length ? `${datesText} · ${nightsText}` : "Pick dates to see the total"}</p>
          <Button
            className={styles.mapToggle}
            variant="secondary"
            size="sm"
            aria-expanded={mapOpen}
            aria-controls={mapId}
            onClick={() => setMapOpen((open) => !open)}
          >
            {mapOpen ? "Hide map" : "Show map"}
          </Button>
        </div>
        <section id={mapId} ref={mapRef} className={styles.map} data-open={mapOpen || undefined} aria-label="Map">
          {map}
        </section>
        <div className={styles.results}>
          {results.length ? (
            <ul className={styles.list}>
              {results.map((stay) => {
                const { total, perNight } = priceOf(stay);
                return (
                  <li
                    key={stay.id}
                    onMouseEnter={() => setPointed(stay.id)}
                    onMouseLeave={() => setPointed(null)}
                    onFocus={() => setPointed(stay.id)}
                    onBlur={() => setPointed(null)}
                  >
                    <EntityCard
                      className={styles.card}
                      data-on={highlighted(stay) || undefined}
                      image={stay.photo}
                      imageAlt={stay.alt}
                      badge={stay.freeCancellation ? "Free cancellation" : undefined}
                      badgeTone="success"
                      title={stay.title}
                      subtitle={`${districtName(stay.district)} · ${stay.place} · ${stay.bedrooms === 1 ? "1 bedroom" : `${stay.bedrooms} bedrooms`}`}
                      rating={{ value: stay.rating, count: stay.reviews }}
                      price={`${money(perNight)} per night`}
                      meta={nights.length ? totalText(total) : "Pick dates for the total"}
                      actions={[{ label: "Show on map", onClick: () => showOnMap(stay) }]}
                    />
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={styles.empty}>
              <p>No stays match these filters.</p>
              <Button variant="secondary" onClick={clear}>
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </section>
      <Drawer
        open={datesOpen}
        onOpenChange={setDatesOpen}
        side={small ? "bottom" : "right"}
        title="Dates"
        width={440}
        footer={
          <div className={styles.datesFooter}>
            <p aria-live="polite">{nights.length ? `${datesText} · ${nightsText}` : "Pick a check-out date"}</p>
            <Button variant="primary" onClick={() => setDatesOpen(false)}>
              {results.length === 1 ? "Show 1 stay" : `Show ${results.length} stays`}
            </Button>
          </div>
        }
      >
        <div className={styles.dates}>
          <p>The price under each day is the lowest per night among the stays that match. Sold-out nights show a dash.</p>
          <Calendar
            mode="range"
            value={range}
            onChange={(value) => chooseDates(value as DateRange)}
            defaultMonth={firstDay}
            min={firstDay}
            max={lastDay}
            dayInfo={dayInfo}
          />
          <p className={styles.note} role="status">
            {dateNote}
          </p>
        </div>
      </Drawer>
    </div>
  );
}
