"use client";
import { useState } from "react";
import type { ComboboxOption } from "../index";
import { Button, Combobox, IconButton, Item, useLocale } from "../index";
import styles from "./PlaceSearchBlock.module.css";

// Plan a ride: pickup and destination as two linked search fields, saved places and recent trips
// below, and the route on the map beside them on a wide screen. Places, distances and the map are
// invented; in the app the options come from the place search of the map provider.
interface Place {
  id: string;
  name: string;
  address: string;
  kind: "home" | "work" | "recent" | "place";
  /** Position on the map drawing, in units of its 800 × 600 view box. */
  x: number;
  y: number;
}
const HERE: Place = { id: "here", name: "Current location", address: "120 Acacia Street", kind: "place", x: 300, y: 330 };
const places: Place[] = [
  { id: "home", name: "Home", address: "88 Olive Street", kind: "home", x: 120, y: 520 },
  { id: "office", name: "Office", address: "410 Linden Avenue", kind: "work", x: 560, y: 150 },
  { id: "station", name: "Central Station", address: "2 Harbor Square", kind: "recent", x: 650, y: 430 },
  { id: "park", name: "North Park", address: "77 Birch Road", kind: "recent", x: 400, y: 110 },
  { id: "clinic", name: "Riverside Clinic", address: "15 Willow Lane", kind: "recent", x: 180, y: 200 },
  { id: "market", name: "Harbor Market", address: "9 Pier Street", kind: "place", x: 720, y: 520 },
  { id: "library", name: "City Library", address: "300 Maple Avenue", kind: "place", x: 470, y: 260 },
  { id: "ferry", name: "Ferry Terminal", address: "1 Quay Road", kind: "place", x: 770, y: 60 },
];
const saved = places.filter((place) => place.kind === "home" || place.kind === "work");
const recent = places.filter((place) => place.kind === "recent");
// Distance along the streets of the drawing (150 units per kilometer) and about 3.8 minutes per
// kilometer in town: the app asks the routing service for both.
const kmBetween = (a: Place, b: Place) => Math.round((Math.abs(a.x - b.x) + Math.abs(a.y - b.y)) / 15) / 10;
const minutesFor = (km: number) => Math.max(3, Math.ceil(km * 3.8));

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={d} />
  </svg>
);
const HOME = "M12 3.2 2.8 11h2.7v9h5v-6h3v6h5v-9h2.7L12 3.2Z";
const WORK = "M9 4h6a2 2 0 0 1 2 2v1h3a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1h3V6a2 2 0 0 1 2-2Zm0 3h6V6H9v1Z";
const CLOCK = "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm-1 4v5.4l4.3 2.6 1-1.7-3.3-2V7h-2Z";
const PIN = "M12 2.5a7 7 0 0 1 7 7c0 5-7 12-7 12s-7-7-7-12a7 7 0 0 1 7-7Zm0 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z";
const SWAP = "M7 3.5 2.5 8H6v8h2V8h3.5L7 3.5Zm10 17 4.5-4.5H18V8h-2v8h-3.5l4.5 4.5Z";
const iconFor = (kind: Place["kind"]) => (kind === "home" ? HOME : kind === "work" ? WORK : kind === "recent" ? CLOCK : PIN);

const optionOf = (place: Place, kmText: (km: number) => string): ComboboxOption => ({
  value: place.id,
  label: place.name,
  description: place.address,
  meta: place.id === HERE.id ? undefined : kmText(kmBetween(HERE, place)),
  group: place.id === HERE.id ? undefined : place.kind === "home" || place.kind === "work" ? "Saved" : place.kind === "recent" ? "Recent" : "Places",
});
const find = (id: string | null) => (id === HERE.id ? HERE : places.find((place) => place.id === id) ?? null);

// A phone shows only the stretch between pickup and destination, so the names on the map keep a
// size that reads; the computer shows the whole drawing.
function frameOf(pickup: Place, destination: Place) {
  const left = Math.min(pickup.x, destination.x) - 90;
  const right = Math.max(pickup.x, destination.x) + 90;
  const top = Math.min(pickup.y, destination.y) - 60;
  const bottom = Math.max(pickup.y, destination.y) + 50;
  const width = Math.max(right - left, (bottom - top) * 1.8, 440);
  const height = width / 1.8;
  return `${(left + right - width) / 2} ${(top + bottom - height) / 2} ${width} ${height}`;
}

function MapDrawing({ pickup, destination, narrow }: { pickup: Place; destination: Place | null; narrow?: boolean }) {
  // Along the streets: up or down to the avenue at y = 240, across, then to the destination.
  const route = destination ? `M${pickup.x} ${pickup.y}V240H${destination.x}V${destination.y}` : "";
  const label = destination ? `Map: route from ${pickup.address} to ${destination.address}` : `Map: you are at ${pickup.address}`;
  // The name of the destination goes on the side away from the route.
  const toLeft = destination ? destination.x > pickup.x : false;
  return (
    <svg
      className={`${styles.map} ${narrow ? styles.narrow : styles.wide}`}
      viewBox={narrow && destination ? frameOf(pickup, destination) : "0 0 800 600"}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
    >
      <rect x="-400" y="-300" width="1600" height="1200" className={styles.ground} />
      <path className={styles.blocks} d="M20 20h150v90H20zM200 20h170v70H200zM420 20h110v80H420zM600 20h180v40H600zM20 140h120v100H20zM220 120h160v110H220zM420 130h100v70H420zM600 90h180v100H600zM20 270h120v80H20zM340 250h90v50H340zM520 270h120v70H520zM680 270h100v70H680zM20 380h90v100H20zM160 380h100v90H160zM360 370h130v70H360zM520 380h100v40H520zM360 470h130v110H360z" />
      <path className={styles.park} d="M150 250c60-10 120 0 140 40s-20 60-70 60-100-10-90-50 0-44 20-50Z" />
      <path className={styles.water} d="M520 440c80-20 160 10 280-10v170H500c-10-60-30-140 20-160Z" />
      {[110, 240, 360, 455].map((y) => <path key={`h${y}`} className={styles.street} d={`M-410 ${y}H1210`} />)}
      {[185, 300, 400, 560, 660].map((x) => <path key={`v${x}`} className={styles.street} d={`M${x} -310V910`} />)}
      <path className={styles.avenue} d="M-10 560C200 520 360 330 810 300" />
      {/* The route climbs this street to the avenue at y = 240: the name stays above it, ending at y = 210. */}
      <text className={styles.streetName} x="300" y="210" textAnchor="start" dominantBaseline="central" transform="rotate(-90 300 210)">Acacia Street</text>
      <text className={styles.streetName} x="480" y="360" textAnchor="middle" dominantBaseline="central">Maple Avenue</text>
      <text className={styles.streetName} x="90" y="455" textAnchor="middle" dominantBaseline="central">Pier Street</text>
      {!destination &&
        [...saved, ...recent].map((place) => (
          <g key={place.id} className={styles.spot}>
            <circle cx={place.x} cy={place.y} r="7" />
            <text x={place.x + 12} y={place.y + 4}>{place.name}</text>
          </g>
        ))}
      {destination && (
        <>
          <path className={styles.routeHalo} d={route} />
          <path className={styles.route} d={route} />
          <rect className={styles.destination} x={destination.x - 9} y={destination.y - 9} width="18" height="18" rx="4" />
          <text className={styles.pinLabel} x={destination.x + (toLeft ? -18 : 18)} y={destination.y} textAnchor={toLeft ? "end" : "start"} dominantBaseline="central">
            {destination.name}
          </text>
        </>
      )}
      <circle className={styles.pickupHalo} cx={pickup.x} cy={pickup.y} r="26" />
      <circle className={styles.pickup} cx={pickup.x} cy={pickup.y} r="10" />
    </svg>
  );
}

export function PlaceSearchBlock() {
  const locale = useLocale();
  const kmText = (km: number) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(km)} km`;
  const [pickupId, setPickupId] = useState<string>(HERE.id);
  const [destinationId, setDestinationId] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const pickup = find(pickupId) ?? HERE;
  const destination = find(destinationId);
  const distance = destination ? kmBetween(pickup, destination) : 0;

  const choose = (id: string | null) => {
    setDestinationId(id);
    setConfirmed(false);
  };
  // Swapping keeps the trip: the destination becomes the pickup and the other way round.
  const swap = () => {
    if (!destination) return;
    setPickupId(destination.id);
    setDestinationId(pickup.id);
    setConfirmed(false);
  };
  const list = (title: string, items: Place[]) => (
    <section className={styles.group} aria-label={title}>
      <h2 className={styles.groupTitle}>{title}</h2>
      <ul className={styles.items}>
        {items.map((place) => (
          <li key={place.id}>
            <Item
              variant="plain"
              title={place.name}
              description={place.address}
              media={<span className={styles.badge}>{icon(iconFor(place.kind))}</span>}
              actions={<span className={styles.km}>{kmText(kmBetween(HERE, place))}</span>}
              selected={destinationId === place.id}
              onClick={() => choose(place.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <div className={styles.page} data-route={destination ? "" : undefined}>
      <div className={styles.panel}>
        <header className={styles.header}>
          <h1 className={styles.title}>Plan your ride</h1>
        </header>

        <div className={styles.legs}>
          <div className={styles.fields}>
            <Combobox
              label="Pickup"
              icon={<span className={styles.from} />}
              options={[HERE, ...places].map((place) => optionOf(place, kmText))}
              value={pickupId}
              onChange={(option) => {
                setPickupId(option?.value ?? HERE.id);
                setConfirmed(false);
              }}
            />
            <Combobox
              label="Destination"
              icon={<span className={styles.to} />}
              placeholder="Where to?"
              options={[HERE, ...places].filter((place) => place.id !== pickupId).map((place) => optionOf(place, kmText))}
              value={destinationId}
              onChange={(option) => choose(option?.value ?? null)}
              emptyMessage="No place with that name nearby"
              clearable
            />
          </div>
          <IconButton className={styles.swap} variant="outline" size="sm" icon={icon(SWAP)} aria-label="Swap pickup and destination" disabled={!destination} onClick={swap} />
        </div>

        {destination ? (
          <section className={styles.trip} aria-label="Trip">
            <div className={styles.tripText}>
              <p className={styles.tripTitle}>{destination.name}</p>
              <p className={styles.muted}>
                {`${kmText(distance)} · about ${minutesFor(distance)} min`}
              </p>
            </div>
            <Button block variant={confirmed ? "secondary" : "primary"} onClick={() => setConfirmed(!confirmed)}>
              {confirmed ? "Change destination" : "Confirm destination"}
            </Button>
          </section>
        ) : null}
        <p className={styles.notice} role="status">
          {destination && confirmed ? `Destination set: ${destination.address}` : ""}
        </p>

        {list("Saved places", saved)}
        {list("Recent", recent)}
      </div>

      <div className={styles.mapArea}>
        <MapDrawing pickup={pickup} destination={destination} />
        <MapDrawing pickup={pickup} destination={destination} narrow />
      </div>
    </div>
  );
}
