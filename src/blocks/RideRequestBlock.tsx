"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DrawerDetent } from "../index";
import { Avatar, Badge, Button, Callout, ChoiceCard, ChoiceCardGroup, Drawer, Input, KeyValueList, Skeleton, Spinner, useCurrency, useLocale } from "../index";
import styles from "./RideRequestBlock.module.css";

// A ride request over a full-screen map. The map is a drawing of made-up streets; places, prices,
// the driver and the car are invented. The ride options sit in a bottom sheet that stops at three
// heights: a summary, the list, and everything. The screen behind stays usable (modal={false}).
type Step = "where" | "options" | "pickup" | "searching" | "none" | "driver";
interface Ride {
  id: string;
  name: string;
  seats: number;
  /** Minutes until a car can reach the pickup. */
  eta: number;
  price: number;
  /** No car of this kind nearby: the template shows the "no driver" state. */
  noDrivers?: boolean;
}
const rides: Ride[] = [
  { id: "economy", name: "Economy", seats: 4, eta: 3, price: 18.9 },
  { id: "comfort", name: "Comfort", seats: 4, eta: 6, price: 26.4, noDrivers: true },
  { id: "xl", name: "XL", seats: 6, eta: 9, price: 34.2 },
];
const fastestRide = rides.reduce((best, ride) => (ride.eta < best.eta ? ride : best));
const fastest = fastestRide.id;
// Each place has its own spot on the drawing and its own route from the pickup: the map is what the
// person checks against the address before paying.
const places = [
  { id: "office", name: "Office", address: "410 Linden Avenue", route: "M150 258C134 260 122 262 116 262V94H70", dest: [62, 86] },
  { id: "station", name: "Central Station", address: "2 Harbor Square", route: "M150 258C190 250 230 236 248 230V318h82", dest: [322, 310] },
  { id: "park", name: "North Park", address: "77 Birch Road", route: "M150 258C190 250 230 236 248 230V94h60", dest: [300, 86] },
];
type Place = (typeof places)[number];
const PICKUP = "120 Acacia Street";

function MapDrawing({ label, place, wide }: { label: string; place: Place | null; wide: boolean }) {
  // The sheet covers the lower half on a phone, so the pickup, the cars and the route live in the top
  // 400 units of the drawing; the river and the rest of the city fill what a wide screen shows below.
  return (
    // On a wide screen the panel sits on the left and the map fits the pickup and every destination
    // whole (meet): a cropped frame left a destination behind the panel or past the edge.
    <svg className={styles.map} viewBox={wide ? "40 60 310 290" : "0 0 390 800"} preserveAspectRatio={wide ? "xMidYMid meet" : "xMidYMin slice"} role="img" aria-label={label}>
      <rect width="390" height="800" className={styles.ground} />
      <path
        className={styles.blocks}
        d="M12 12h92v70H12zM128 12h108v70H128zM258 12h120v52H258zM12 106h92v104H12zM128 106h108v42H128zM12 234h92v72H12zM128 274h92v60H128zM12 330h92v84H12zM244 290h134v60H244zM128 360h92v70H128zM244 374h134v62H244zM12 438h92v90H12zM128 456h108v74H128zM258 460h120v68H258z"
      />
      <path className={styles.park} d="M262 84c40-14 104-8 116 22s-6 76-46 84-78-4-86-34 -18-58 16-72Z" />
      <text className={styles.mapLabel} x="316" y="142" textAnchor="middle">North Park</text>
      <path className={styles.water} d="M0 600c70-26 130 8 200-8s130-58 190-36v244H0z" />
      <text className={styles.mapLabel} x="110" y="690" textAnchor="middle">Harbor</text>
      {[94, 222, 318, 426, 444].map((y) => <path key={`h${y}`} className={styles.street} d={`M-10 ${y}H400`} />)}
      {[116, 248].map((x) => <path key={`v${x}`} className={styles.street} d={`M${x} -10V560`} />)}
      <path className={styles.avenue} d="M-10 262C120 250 260 210 400 196" />
      <text className={styles.streetName} x="40" y="252" transform="rotate(-4 40 252)">Acacia Street</text>
      {/* Cars nearby, drawn as small rounded marks along the streets. */}
      <g className={styles.cars}>
        <rect x="60" y="88" width="20" height="12" rx="4" />
        <rect x="242" y="300" width="12" height="20" rx="4" />
        <rect x="320" y="216" width="20" height="12" rx="4" transform="rotate(-6 330 222)" />
      </g>
      {place && (
        <>
          <path className={styles.routeHalo} d={place.route} />
          <path className={styles.route} d={place.route} />
          <rect className={styles.destination} x={place.dest[0]} y={place.dest[1]} width="16" height="16" rx="3" />
        </>
      )}
      <circle className={styles.pickupHalo} cx="150" cy="258" r="24" />
      <circle className={styles.pickup} cx="150" cy="258" r="9" />
    </svg>
  );
}

export function RideRequestBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);
  const [step, setStep] = useState<Step>("where");
  const [query, setQuery] = useState("");
  const [destination, setDestination] = useState<Place | null>(null);
  const [rideId, setRideId] = useState(fastest);
  const [detent, setDetent] = useState<DrawerDetent>("medium");
  const [loading, setLoading] = useState(false);
  const ride = rides.find((item) => item.id === rideId) ?? rides[0];
  const [wide, setWide] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(min-width: 900px)");
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener?.("change", sync);
    return () => query.removeEventListener?.("change", sync);
  }, []);
  // Each step change moves focus to the panel title and says the result: the button that had focus
  // leaves the screen with the step, and the end of the search was silent.
  const screen = useRef<HTMLDivElement>(null);
  const [said, setSaid] = useState("");
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    const heading = screen.current?.querySelector<HTMLElement>("h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [step]);

  // The options load for a moment after the destination is set: the Skeleton keeps the rows' size.
  useEffect(() => {
    if (step !== "options") return;
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 700);
    return () => window.clearTimeout(timer);
  }, [step, destination]);
  // Searching ends with a driver, or with none for the kind of car that has none nearby.
  useEffect(() => {
    if (step !== "searching") return;
    // The result opens at the middle height: at the lowest one, the way out (or the plate) was below the edge.
    const timer = window.setTimeout(() => {
      setStep(ride.noDrivers ? "none" : "driver");
      setDetent("medium");
      setSaid(ride.noDrivers ? `No ${ride.name} cars nearby. Try ${fastestRide.name} or wait a few minutes.` : `Marta arrives in ${ride.eta} min, gray hatchback RFY 2C35`);
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [step, ride.noDrivers]);

  const go = (next: Step, height: DrawerDetent = "medium") => {
    setStep(next);
    setDetent(height);
    if (next !== "none" && next !== "driver") setSaid("");
  };
  const matches = places.filter((place) => `${place.name} ${place.address}`.toLowerCase().includes(query.trim().toLowerCase()));
  const title = {
    where: "Where to?",
    options: "Choose a ride",
    pickup: "Confirm pickup",
    searching: "Finding a driver",
    none: `No ${ride.name} nearby`,
    driver: "Your driver is on the way",
  }[step];

  const footer =
    step === "options" ? (
      <Button block variant="primary" disabled={loading} onClick={() => go("pickup")}>
        Choose {ride.name}
      </Button>
    ) : step === "pickup" ? (
      <Button block variant="primary" onClick={() => go("searching", "peek")}>
        Confirm pickup
      </Button>
    ) : step === "searching" ? (
      <Button block variant="secondary" onClick={() => go("options")}>
        Cancel search
      </Button>
    ) : step === "none" ? (
      <Button
        block
        variant="primary"
        onClick={() => {
          setRideId(fastest);
          go("options");
        }}
      >
        Try {fastestRide.name}
      </Button>
    ) : step === "driver" ? (
      <Button block variant="secondary" onClick={() => go("where")}>
        Cancel ride
      </Button>
    ) : undefined;

  return (
    <div ref={screen} className={styles.screen} data-wide={wide || undefined}>
      <MapDrawing
        label={destination ? `Map: pickup at ${PICKUP}, destination ${destination.address}, 3 cars nearby` : `Map: pickup at ${PICKUP}, 3 cars nearby`}
        place={step !== "where" ? destination : null}
        wide={wide}
      />
      <Drawer
        open
        onOpenChange={() => {}}
        side={wide ? "left" : "bottom"}
        width={wide ? 400 : undefined}
        modal={false}
        hideClose
        title={title}
        detents={wide ? undefined : ["peek", "medium", "large"]}
        detent={detent}
        onDetentChange={setDetent}
        dismissible={false}
        footer={footer}
      >
        <p className={styles.said} role="status">{said}</p>
        {step !== "where" && step !== "driver" && step !== "searching" && (
          <Button size="sm" variant="ghost" className={styles.back} onClick={() => go(step === "options" ? "where" : "options")}>
            Back
          </Button>
        )}

        {step === "where" && (
          <div className={styles.stack}>
            <Input label="Destination" placeholder="Search a place" value={query} onValueChange={setQuery} block onFocus={() => setDetent("large")} />
            <ul className={styles.places} aria-label="Places">
              {matches.map((place) => (
                <li key={place.id}>
                  <button
                    type="button"
                    className={styles.place}
                    onClick={() => {
                      setDestination(place);
                      go("options");
                    }}
                  >
                    <strong>{place.name}</strong>
                    <span>{place.address}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className={styles.muted} role="status">{matches.length === 0 ? `No place matches “${query}”.` : ""}</p>
          </div>
        )}

        {step === "options" &&
          (loading ? (
            <div className={styles.stack} aria-busy="true" aria-label="Loading rides">
              {rides.map((item) => (
                <Skeleton key={item.id} height={72} />
              ))}
            </div>
          ) : (
            <ChoiceCardGroup label={`Rides to ${destination?.name}`} value={rideId} onChange={(value) => setRideId(String(value))} columns={1}>
              {rides.map((item) => (
                <ChoiceCard
                  key={item.id}
                  value={item.id}
                  title={item.name}
                  // A kind with no car nearby says so in the list, instead of promising a car minutes away.
                  description={item.noDrivers ? `${item.seats} seats · no cars right now` : `${item.seats} seats · ${item.eta} min away`}
                  meta={
                    <span className={styles.meta}>
                      {item.id === fastest && <Badge tone="success">Fastest</Badge>}
                      <strong>{money.format(item.price)}</strong>
                    </span>
                  }
                />
              ))}
            </ChoiceCardGroup>
          ))}

        {step === "pickup" && (
          <KeyValueList
            items={[
              { id: "from", label: "Pickup", value: PICKUP, hint: "Wait at the main entrance" },
              { id: "to", label: "Destination", value: destination ? `${destination.name} · ${destination.address}` : undefined },
              { id: "ride", label: "Ride", value: `${ride.name} · ${money.format(ride.price)}` },
            ]}
          />
        )}

        {step === "searching" && (
          <div className={styles.searching} role="status">
            <Spinner />
            <span>{`Looking for a ${ride.name} car near ${PICKUP}`}</span>
          </div>
        )}

        {step === "none" && (
          <Callout tone="warn" title={`No ${ride.name} cars nearby`}>
            Try {fastestRide.name} or wait a few minutes.
          </Callout>
        )}

        {step === "driver" && (
          <div className={styles.stack}>
            <div className={styles.driver}>
              <Avatar initials="MS" seed="marta" size="lg" alt="" />
              <div>
                <strong>Marta Silveira</strong>
                <span className={styles.muted}>Arrives in {ride.eta} min</span>
              </div>
            </div>
            <KeyValueList
              items={[
                { id: "car", label: "Car", value: "Gray hatchback" },
                { id: "plate", label: "Plate", value: "RFY 2C35" },
                { id: "pickup", label: "Pickup", value: PICKUP },
                { id: "price", label: "Price", value: money.format(ride.price) },
              ]}
            />
          </div>
        )}
      </Drawer>
    </div>
  );
}
