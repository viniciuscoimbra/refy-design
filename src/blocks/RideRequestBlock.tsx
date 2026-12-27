"use client";
import { useEffect, useMemo, useState } from "react";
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
const places = [
  { id: "office", name: "Office", address: "410 Linden Avenue" },
  { id: "station", name: "Central Station", address: "2 Harbor Square" },
  { id: "park", name: "North Park", address: "77 Birch Road" },
];
const PICKUP = "120 Acacia Street";

function MapDrawing({ label, route }: { label: string; route: boolean }) {
  return (
    <svg className={styles.map} viewBox="0 0 390 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <rect width="390" height="800" className={styles.ground} />
      <path className={styles.park} d="M250 90h120v150H250z" />
      <path className={styles.water} d="M0 560c80-30 140 10 210-10s120-60 180-40v290H0z" />
      {[60, 170, 290, 410, 520].map((y) => <path key={`h${y}`} className={styles.street} d={`M-10 ${y}H400`} />)}
      {[40, 150, 260, 350].map((x) => <path key={`v${x}`} className={styles.street} d={`M${x} -10V560`} />)}
      <path className={styles.avenue} d="M-10 330 400 250" />
      {route && <path className={styles.route} d="M150 410V290h110V170" />}
      <circle className={styles.pickup} cx="150" cy="410" r="9" />
      {route && <circle className={styles.destination} cx="260" cy="170" r="9" />}
    </svg>
  );
}

export function RideRequestBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);
  const [step, setStep] = useState<Step>("where");
  const [query, setQuery] = useState("");
  const [destination, setDestination] = useState<(typeof places)[number] | null>(null);
  const [rideId, setRideId] = useState(fastest);
  const [detent, setDetent] = useState<DrawerDetent>("medium");
  const [loading, setLoading] = useState(false);
  const ride = rides.find((item) => item.id === rideId) ?? rides[0];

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
    const timer = window.setTimeout(() => setStep(ride.noDrivers ? "none" : "driver"), 1600);
    return () => window.clearTimeout(timer);
  }, [step, ride.noDrivers]);

  const go = (next: Step, height: DrawerDetent = "medium") => {
    setStep(next);
    setDetent(height);
  };
  const matches = places.filter((place) => `${place.name} ${place.address}`.toLowerCase().includes(query.trim().toLowerCase()));
  const title = {
    where: "Where to?",
    options: "Choose a ride",
    pickup: "Confirm pickup",
    searching: "Finding a driver",
    none: "No drivers nearby",
    driver: "Your driver is on the way",
  }[step];

  const footer =
    step === "options" ? (
      <Button block disabled={loading} onClick={() => go("pickup")}>
        Choose {ride.name}
      </Button>
    ) : step === "pickup" ? (
      <Button block onClick={() => go("searching", "peek")}>
        Confirm pickup
      </Button>
    ) : step === "searching" ? (
      <Button block variant="secondary" onClick={() => go("options")}>
        Cancel search
      </Button>
    ) : step === "driver" ? (
      <Button block variant="secondary" onClick={() => go("where")}>
        Cancel ride
      </Button>
    ) : undefined;

  return (
    <div className={styles.screen}>
      <MapDrawing label={destination ? `Map: pickup at ${PICKUP}, destination ${destination.address}` : `Map: pickup at ${PICKUP}`} route={Boolean(destination) && step !== "where"} />
      <Drawer
        open
        onOpenChange={() => {}}
        side="bottom"
        modal={false}
        hideClose
        title={title}
        detents={["peek", "medium", "large"]}
        detent={detent}
        onDetentChange={setDetent}
        dismissible={false}
        footer={footer}
      >
        {step !== "where" && step !== "driver" && (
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
            {matches.length === 0 && <p className={styles.muted}>No place matches “{query}”.</p>}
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
                  description={`${item.seats} seats · ${item.eta} min away`}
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
              { id: "to", label: "Destination", value: destination?.address },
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
          <Callout
            tone="warn"
            title={`No ${ride.name} cars nearby`}
            action={
              <Button
                size="sm"
                onClick={() => {
                  setRideId(fastest);
                  go("options");
                }}
              >
                Try {fastestRide.name}
              </Button>
            }
          >
            Try another kind of car or wait a few minutes.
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
