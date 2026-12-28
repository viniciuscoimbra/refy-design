"use client";
import { useEffect, useState } from "react";
import { Avatar, Badge, Button, Item, KeyValueList, Segmented, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./RideHistoryBlock.module.css";

// Past rides by month: where, when, what kind of car and how much, with the cancelled ones marked.
// Choosing a ride opens it beside the list on a wide screen, and as the next screen on a phone, with
// the route, the driver, the fare and the receipt. Rides, drivers and prices are invented.
type Profile = "all" | "personal" | "business";
interface Ride {
  id: string;
  month: string;
  date: string;
  from: string;
  to: string;
  ride: "Economy" | "Comfort" | "XL";
  price: number;
  profile: "personal" | "business";
  driver?: { name: string; initials: string; photo?: string; stars: number };
  km?: number;
  minutes?: number;
  cancelled?: boolean;
  /** The route on the small map, in units of its 120 × 120 view box. */
  path: string;
}
const rides: Ride[] = [
  { id: "r1", month: "December 2026", date: "Dec 27 · 9:14 pm", from: "120 Acacia Street", to: "410 Linden Avenue", ride: "Economy", price: 18.9, profile: "personal", driver: { name: "Marta Silveira", initials: "MS", photo: photos.personAna, stars: 5 }, km: 2.9, minutes: 12, path: "M24 96V60H84V24" },
  { id: "r2", month: "December 2026", date: "Dec 22 · 8:02 am", from: "88 Olive Street", to: "2 Harbor Square", ride: "Comfort", price: 31.6, profile: "business", driver: { name: "Bruno Lima", initials: "BL", photo: photos.personBruno, stars: 4 }, km: 7.4, minutes: 21, path: "M16 30H70V90H104" },
  { id: "r3", month: "December 2026", date: "Dec 19 · 11:40 pm", from: "9 Pier Street", to: "120 Acacia Street", ride: "Economy", price: 0, profile: "personal", cancelled: true, path: "M100 96H50V40" },
  { id: "r4", month: "December 2026", date: "Dec 12 · 6:25 pm", from: "300 Maple Avenue", to: "88 Olive Street", ride: "XL", price: 42.3, profile: "personal", driver: { name: "Ana Costa", initials: "AC", stars: 5 }, km: 9.8, minutes: 26, path: "M100 20V64H20V100" },
  { id: "r5", month: "November 2026", date: "Nov 28 · 7:50 am", from: "88 Olive Street", to: "410 Linden Avenue", ride: "Economy", price: 22.4, profile: "business", driver: { name: "Rafael Souza", initials: "RS", stars: 5 }, km: 5.2, minutes: 17, path: "M20 100V44H96V20" },
  { id: "r6", month: "November 2026", date: "Nov 15 · 10:05 pm", from: "77 Birch Road", to: "88 Olive Street", ride: "Comfort", price: 27.8, profile: "personal", driver: { name: "Clara Mendes", initials: "CM", photo: photos.personClara, stars: 4 }, km: 6.0, minutes: 19, path: "M90 18H40V80H96" },
];

function RouteMap({ path, size, cancelled }: { path: string; size: "thumb" | "large"; cancelled?: boolean }) {
  const start = path.match(/^M(\d+) (\d+)/);
  const points = path.match(/[MHV]\s?\d+(?:\s\d+)?/g) ?? [];
  // Walk the H and V steps to find where the route ends.
  let x = Number(start?.[1]);
  let y = Number(start?.[2]);
  for (const step of points.slice(1)) {
    if (step.startsWith("H")) x = Number(step.slice(1));
    if (step.startsWith("V")) y = Number(step.slice(1));
  }
  return (
    <svg className={size === "thumb" ? styles.thumb : styles.large} viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-cancelled={cancelled ? "" : undefined}>
      <rect width="120" height="120" className={styles.ground} />
      {[20, 50, 80, 110].map((v) => (
        <g key={v}>
          <path className={styles.street} d={`M-5 ${v}H125`} />
          <path className={styles.street} d={`M${v} -5V125`} />
        </g>
      ))}
      {/* The street at x = 110 is the one no route in the list runs along, so its name never sits under a line. */}
      {size === "large" && (
        <text className={styles.streetName} x="110" y="60" textAnchor="middle" dominantBaseline="central" transform="rotate(-90 110 60)">Maple Avenue</text>
      )}
      <path className={styles.route} d={path} />
      <circle className={styles.pickup} cx={start?.[1]} cy={start?.[2]} r="5" />
      <rect className={styles.destination} x={x - 5} y={y - 5} width="10" height="10" rx="2" />
    </svg>
  );
}

export function RideHistoryBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const [profile, setProfile] = useState<Profile>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const shown = rides.filter((ride) => profile === "all" || ride.profile === profile);
  const months = [...new Set(shown.map((ride) => ride.month))];
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 861px)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const open = shown.find((ride) => ride.id === openId) ?? null;
  // On a wide screen the first ride is open beside the list; a phone opens one only when chosen.
  const detail = open ?? (wide ? shown[0] : null) ?? null;

  const select = (id: string) => {
    setOpenId(id);
    setNotice("");
  };

  return (
    <div className={styles.page} data-open={open ? "" : undefined}>
      <section className={styles.list} aria-labelledby="rides-title">
        <header className={styles.header}>
          <h1 id="rides-title" className={styles.title}>
            Your rides
          </h1>
          <Segmented
            label="Profile"
            value={profile}
            onChange={(value) => {
              setProfile(value as Profile);
              setOpenId(null);
            }}
            options={[
              { value: "all", label: "All" },
              { value: "personal", label: "Personal" },
              { value: "business", label: "Business" },
            ]}
          />
        </header>
        {months.map((month) => {
          const inMonth = shown.filter((ride) => ride.month === month);
          const spent = inMonth.reduce((sum, ride) => sum + ride.price, 0);
          return (
            <section key={month} className={styles.month} aria-label={month}>
              <h2 className={styles.monthTitle}>
                <span>{month}</span>
                <span className={styles.muted}>{`${inMonth.length === 1 ? "1 ride" : `${inMonth.length} rides`} · ${money.format(spent)}`}</span>
              </h2>
              <ul className={styles.items}>
                {inMonth.map((ride) => (
                  <li key={ride.id}>
                    <Item
                      variant="plain"
                      title={ride.to}
                      description={`${ride.date} · ${ride.ride}`}
                      media={<span className={styles.thumbBox}><RouteMap path={ride.path} size="thumb" cancelled={ride.cancelled} /></span>}
                      actions={
                        ride.cancelled ? (
                          <Badge tone="neutral">Cancelled</Badge>
                        ) : (
                          <span className={styles.price}>{money.format(ride.price)}</span>
                        )
                      }
                      selected={detail?.id === ride.id}
                      onClick={() => select(ride.id)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </section>

      {detail && (
        <section className={styles.detail} aria-labelledby="ride-detail-title">
          <Button size="sm" variant="ghost" className={styles.back} onClick={() => setOpenId(null)}>
            All rides
          </Button>
          <RouteMap path={detail.path} size="large" cancelled={detail.cancelled} />
          <header className={styles.detailHead}>
            <p className={styles.muted}>{`${detail.date} · ${detail.ride}`}</p>
            <h2 id="ride-detail-title" className={styles.detailTitle}>
              {detail.to}
            </h2>
            {detail.cancelled && <Badge tone="neutral">Cancelled by you · no fee</Badge>}
          </header>

          {detail.driver && (
            <div className={styles.driver}>
              <Avatar size="md" src={detail.driver.photo} alt="" initials={detail.driver.initials} />
              <div>
                <p className={styles.name}>{detail.driver.name}</p>
                <p className={styles.muted}>{`You gave ${detail.driver.stars} stars`}</p>
              </div>
            </div>
          )}

          <KeyValueList
            items={[
              { id: "from", label: "Pickup", value: detail.from },
              { id: "to", label: "Drop-off", value: detail.to },
              ...(detail.km ? [{ id: "trip", label: "Trip", value: `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(detail.km)} km · ${detail.minutes} min` }] : []),
              { id: "paid", label: "Paid", value: `${money.format(detail.price)} · card ending in 4242` },
              { id: "profile", label: "Profile", value: detail.profile === "business" ? "Business" : "Personal" },
            ]}
          />

          <div className={styles.actions}>
            {!detail.cancelled && (
              <Button variant="secondary" onClick={() => setNotice(`Receipt for ${detail.date} sent to your email.`)}>
                Email the receipt
              </Button>
            )}
            <Button variant="secondary" onClick={() => setNotice(`New ride to ${detail.to}: confirm the pickup to request it.`)}>
              Ride there again
            </Button>
          </div>
          <p className={styles.notice} role="status">
            {notice}
          </p>
        </section>
      )}
    </div>
  );
}
