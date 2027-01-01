"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Button,
  Callout,
  IconButton,
  PageHeader,
  Switch,
  useCurrency,
  useLocale,
} from "../index";
import { photos } from "./photos";
import styles from "./CompareHomesBlock.module.css";

// Saved rentals side by side: one column per home, one row per fact that decides, grouped by cost,
// space and building. The best value of each row is named under it, a switch hides the rows where
// the homes are the same, and a home can leave the comparison and come back. On a phone the three
// columns stay, narrower, so the eye still reads across. Addresses and prices are made up.
type Home = {
  id: string;
  name: string;
  /** Street and number only, for the strip that stays on top on a phone. */
  short: string;
  area: string;
  photo: string;
  alt: string;
  rent: number;
  fee: number;
  tax: number;
  insurance: number;
  size: number;
  bedrooms: number;
  baths: number;
  parking: number;
  floor: string;
  pets: boolean;
  doorman: boolean;
  furnished: boolean;
  subway: number;
};
const homes: Home[] = [
  {
    id: "linden",
    name: "214 Linden Street",
    short: "214 Linden",
    area: "Pinheiros",
    photo: photos.homeQuiet,
    alt: "Living room with large windows facing the trees",
    rent: 3200,
    fee: 640,
    tax: 118,
    insurance: 42,
    size: 78,
    bedrooms: 2,
    baths: 2,
    parking: 1,
    floor: "6th of 12",
    pets: true,
    doorman: true,
    furnished: false,
    subway: 6,
  },
  {
    id: "aroeira",
    name: "88 Aroeira Street",
    short: "88 Aroeira",
    area: "Vila Madalena",
    photo: photos.homeStudio,
    alt: "Living room with a gray sofa and a large plant",
    rent: 2900,
    fee: 820,
    tax: 96,
    insurance: 38,
    size: 64,
    bedrooms: 2,
    baths: 1,
    parking: 0,
    floor: "3rd of 4",
    pets: true,
    doorman: false,
    furnished: true,
    subway: 14,
  },
  {
    id: "ipe",
    name: "1020 Ipê Avenue",
    short: "1020 Ipê",
    area: "Pinheiros",
    photo: photos.stayLoft,
    alt: "Brick loft with tall windows",
    rent: 3600,
    fee: 560,
    tax: 140,
    insurance: 46,
    size: 85,
    bedrooms: 2,
    baths: 2,
    parking: 1,
    floor: "11th of 15",
    pets: false,
    doorman: true,
    furnished: false,
    subway: 9,
  },
];
const total = (home: Home) => home.rent + home.fee + home.tax + home.insurance;

type Row = {
  id: string;
  label: string;
  value: (home: Home) => number | boolean | string;
  // Which end of the row is better, and the word that says so under the winning value.
  best?: { pick: "low" | "high"; word: string };
  // The win has to be worth saying: 51.1 against 51.3 per m² is a tie to anyone reading.
  margin?: number;
};
type Group = { id: string; title: string; rows: Row[] };

export function CompareHomesBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (n: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(n);
  const [ids, setIds] = useState(homes.map((home) => home.id));
  const [onlyDiff, setOnlyDiff] = useState(false);
  const [removed, setRemoved] = useState<Home | null>(null);
  const [offer, setOffer] = useState<Home | null>(null);
  const shown = homes.filter((home) => ids.includes(home.id));

  const groups: Group[] = [
    {
      id: "cost",
      title: "Monthly cost",
      rows: [
        {
          id: "total",
          label: "Total per month",
          value: total,
          best: { pick: "low", word: "Lowest" },
        },
        {
          id: "rent",
          label: "Rent",
          value: (home) => home.rent,
          best: { pick: "low", word: "Lowest" },
        },
        {
          id: "fee",
          label: "Building fee",
          value: (home) => home.fee,
          best: { pick: "low", word: "Lowest" },
        },
        {
          id: "tax",
          label: "Property tax",
          value: (home) => home.tax,
          best: { pick: "low", word: "Lowest" },
        },
        {
          id: "perArea",
          label: "Total per m²",
          value: (home) => Math.round((total(home) / home.size) * 10) / 10,
          best: { pick: "low", word: "Lowest" },
          // R$ 51,1 against R$ 51,3 is a tie for whoever reads it: under 2% apart, no home is marked.
          margin: 0.02,
        },
      ],
    },
    {
      id: "space",
      title: "Space",
      rows: [
        {
          id: "size",
          label: "Size",
          value: (home) => home.size,
          best: { pick: "high", word: "Largest" },
        },
        { id: "bedrooms", label: "Bedrooms", value: (home) => home.bedrooms },
        {
          id: "baths",
          label: "Bathrooms",
          value: (home) => home.baths,
          best: { pick: "high", word: "Most" },
        },
        {
          id: "parking",
          label: "Parking",
          value: (home) => home.parking,
          best: { pick: "high", word: "Most" },
        },
      ],
    },
    {
      id: "building",
      title: "Building and street",
      rows: [
        { id: "floor", label: "Floor", value: (home) => home.floor },
        { id: "pets", label: "Pets allowed", value: (home) => home.pets },
        { id: "doorman", label: "Doorman 24 h", value: (home) => home.doorman },
        {
          id: "furnished",
          label: "Furnished",
          value: (home) => home.furnished,
        },
        {
          id: "subway",
          label: "Walk to the subway",
          value: (home) => home.subway,
          best: { pick: "low", word: "Closest" },
        },
      ],
    },
  ];

  const text = (row: Row, value: number | boolean | string): ReactNode => {
    if (typeof value === "boolean")
      return value ? (
        <span className={styles.yes}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          Yes
        </span>
      ) : (
        <span className={styles.no}>No</span>
      );
    if (typeof value === "string") return value;
    if (
      row.id === "total" ||
      row.id === "rent" ||
      row.id === "fee" ||
      row.id === "tax"
    )
      return money(value);
    if (row.id === "perArea")
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 1,
        minimumFractionDigits: 1,
      }).format(value);
    if (row.id === "size") return `${value} m²`;
    if (row.id === "parking")
      return value === 0 ? "None" : value === 1 ? "1 space" : `${value} spaces`;
    if (row.id === "subway") return `${value} min`;
    return String(value);
  };
  const same = (row: Row) =>
    new Set(shown.map((home) => String(row.value(home)))).size === 1;
  const winner = (row: Row) => {
    if (!row.best || same(row)) return null;
    const values = shown.map((home) => row.value(home) as number);
    const target =
      row.best.pick === "low" ? Math.min(...values) : Math.max(...values);
    // A tie names no one: "lowest" over two columns would read as a mistake.
    if (values.filter((value) => value === target).length !== 1) return null;
    const runnerUp =
      row.best.pick === "low"
        ? Math.min(...values.filter((value) => value !== target))
        : Math.max(...values.filter((value) => value !== target));
    if (row.margin && Math.abs(runnerUp - target) / target < row.margin)
      return null;
    return shown[values.indexOf(target)].id;
  };

  // The button pressed leaves the page with its column, so the focus goes where the next step is:
  // to Undo after removing, back to the returned home's X after undoing, to the notice after an offer.
  const rootRef = useRef<HTMLDivElement>(null);
  const [focusTo, setFocusTo] = useState<string | null>(null);
  useEffect(() => {
    if (!focusTo) return;
    rootRef.current?.querySelector<HTMLElement>(focusTo)?.focus();
    setFocusTo(null);
  }, [focusTo]);
  const remove = (home: Home) => {
    setIds((list) => list.filter((id) => id !== home.id));
    setRemoved(home);
    if (offer?.id === home.id) setOffer(null);
    setFocusTo("[data-undo] button");
  };
  const undo = () => {
    if (!removed) return;
    setIds((list) =>
      homes
        .filter((home) => list.includes(home.id) || home.id === removed.id)
        .map((home) => home.id),
    );
    setFocusTo(`[data-remove="${removed.id}"]`);
    setRemoved(null);
  };
  // A compact row with the addresses and totals stays at the top of the table once its header
  // scrolls away, so a value deep in the list still has its home named above it.
  const headRef = useRef<HTMLTableSectionElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const head = headRef.current;
    if (!head || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(([entry]) =>
      setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    watch.observe(head);
    return () => watch.disconnect();
  }, []);
  const hidden = onlyDiff
    ? groups.flatMap((group) => group.rows).filter(same).length
    : 0;
  const counter =
    onlyDiff && hidden === 1
      ? "1 equal row hidden"
      : onlyDiff && hidden > 1
        ? `${hidden} equal rows hidden`
        : shown.length <= 2
          ? "Two homes, the least to compare"
          : `${shown.length} homes`;

  return (
    <div className={styles.page} ref={rootRef}>
      <PageHeader
        eyebrow="Saved homes · for rent"
        title="Compare side by side"
        lead="Apartments in Pinheiros and Vila Madalena, with the costs of the month already added up."
      />
      <div className={styles.toolbar}>
        <Switch
          label="Only show differences"
          checked={onlyDiff}
          onValueChange={setOnlyDiff}
        />
        <p className={styles.muted} aria-live="polite">
          {counter}
        </p>
      </div>
      <div role="status">
        {removed && (
          <Callout
            data-undo=""
            tone="info"
            title={`${removed.name} left the comparison`}
            action={
              <Button size="sm" variant="secondary" onClick={undo}>
                Undo
              </Button>
            }
          >
            It stays in your saved homes.
          </Callout>
        )}
      </div>
      <div className={styles.frame}>
        {stuck && (
          <div
            className={styles.stuck}
            aria-hidden="true"
            style={{ ["--homes" as string]: shown.length }}
          >
            <span className={styles.stuckCorner} />
            {shown.map((home) => (
              <span key={home.id}>
                <strong className={styles.stuckName}>{home.name}</strong>
                <strong className={styles.stuckShort}>{home.short}</strong>
                <span className={styles.stuckLong}>{`${money(total(home))} per month`}</span>
                <span className={styles.stuckMoney}>{money(total(home))}</span>
              </span>
            ))}
          </div>
        )}
        <table
          className={styles.table}
          role="table"
          aria-label="Saved homes side by side"
          style={{ ["--homes" as string]: shown.length }}
        >
          {/* The roles are written out: on a phone the rows become grids, and a table element whose
              display changes loses its table semantics in some browsers. */}
          <thead role="rowgroup" ref={headRef}>
            <tr role="row">
              <td role="cell" className={styles.corner} />
              {shown.map((home) => (
                <th
                  key={home.id}
                  role="columnheader"
                  scope="col"
                  className={styles.home}
                >
                  <img
                    className={styles.photo}
                    src={home.photo}
                    alt={home.alt}
                  />
                  <span className={styles.name}>{home.name}</span>
                  <span className={styles.area}>{home.area}</span>
                  {shown.length > 2 && (
                    <IconButton
                      className={styles.remove}
                      data-remove={home.id}
                      size="sm"
                      variant="ghost"
                      aria-label={`Remove ${home.name} from the comparison`}
                      onClick={() => remove(home)}
                      icon={
                        <svg
                          viewBox="0 0 24 24"
                          width="18"
                          height="18"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          aria-hidden="true"
                        >
                          <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      }
                    />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group) => {
            const rows = onlyDiff
              ? group.rows.filter((row) => !same(row))
              : group.rows;
            if (rows.length === 0) return null;
            return (
              <tbody key={group.id} role="rowgroup">
                <tr role="row" className={styles.groupRow}>
                  <th
                    role="columnheader"
                    scope="colgroup"
                    colSpan={shown.length + 1}
                  >
                    {group.title}
                  </th>
                </tr>
                {rows.map((row) => {
                  const best = winner(row);
                  return (
                    <tr key={row.id} role="row">
                      <th role="rowheader" scope="row" className={styles.label}>
                        {row.label}
                      </th>
                      {shown.map((home) => (
                        <td
                          key={home.id}
                          role="cell"
                          className={best === home.id ? styles.best : undefined}
                        >
                          <span className={styles.value}>
                            {text(row, row.value(home))}
                          </span>
                          {best === home.id && row.best && (
                            <span className={styles.bestWord}>
                              {row.best.word}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
          <tfoot role="rowgroup">
            <tr role="row">
              <td role="cell" className={styles.corner} />
              {shown.map((home) => (
                <td key={home.id} role="cell">
                  <Button
                    block
                    size="sm"
                    className={styles.offerButton}
                    variant={offer?.id === home.id ? "primary" : "secondary"}
                    onClick={() => {
                      setOffer(home);
                      setFocusTo("[data-offer]");
                    }}
                  >
                    Make an offer
                    <span className={styles.sr}>{` for ${home.name}`}</span>
                  </Button>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      {/* Next to the buttons that open it, so on a phone the answer lands where the finger is. */}
      <div role="status">
        {offer && (
          <Callout
            data-offer=""
            tabIndex={-1}
            tone="success"
            title={`Offer for ${offer.name}`}
          >
            {`The offer form comes next, with this apartment: who will live there, the rent you propose and the move-in date. The asking total is ${money(total(offer))} per month.`}
          </Callout>
        )}
      </div>
    </div>
  );
}
