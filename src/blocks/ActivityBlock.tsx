"use client";
import { useState } from "react";
import type { Column } from "../index";
import { Avatar, Button, Card, LineChart, Segmented, Stat, Table, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./ActivityBlock.module.css";

// A run already recorded, laid out the way running apps show one: the route first, on a map, then
// the three numbers that sum it up, the pace of each kilometer as bars, the elevation and the ranking
// of a climb inside the route. The map is a drawing of a made-up town; the runner, the people and the
// times are invented.
interface Split {
  km: number;
  seconds: number;
  climb: number;
}
interface Effort {
  id: string;
  name: string;
  photo?: string;
  seconds: number;
  following: boolean;
  you?: boolean;
}

const paces = [318, 312, 309, 315, 311, 306, 320, 328, 312, 305, 301, 295];
const climbs = [4, 12, -3, 18, 6, -8, 22, 9, -14, -6, -11, -15];
// The first kilometers tell the story on a phone; the fastest always shows, and the rest opens on request.
const SPLITS_SHOWN = 5;
const splits: Split[] = paces.map((seconds, index) => ({ km: index + 1, seconds, climb: climbs[index] }));
const totalSeconds = paces.reduce((sum, value) => sum + value, 0);
const gain = climbs.filter((value) => value > 0).reduce((sum, value) => sum + value, 0);
// Altitude at the end of each kilometer, from 20 m at the start.
const altitude = climbs.reduce<number[]>((list, value) => [...list, (list[list.length - 1] ?? 20) + value], []);
const fastest = splits.reduce((best, split) => (split.seconds < best.seconds ? split : best));
const slowest = Math.max(...paces);

const efforts: Effort[] = [
  { id: "marta", name: "Marta Ruiz", seconds: 252, following: false },
  { id: "kenji", name: "Kenji Sato", seconds: 259, following: false },
  { id: "ana", name: "Ana Lima", photo: photos.personAna, seconds: 265, following: true },
  { id: "tom", name: "Tom Becker", seconds: 271, following: false },
  { id: "lia", name: "Lia Okafor", seconds: 280, following: false },
  { id: "you", name: "You", photo: photos.personBruno, seconds: 301, following: true, you: true },
  { id: "rui", name: "Rui Prado", seconds: 312, following: true },
  { id: "clara", name: "Clara Nunes", photo: photos.personClara, seconds: 334, following: true },
];

const clock = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};

// A loop that starts by the river, climbs the park hill and comes back along the avenue.
const ROUTE = "M150 300C250 318 330 320 420 300S560 270 610 240C650 215 690 160 660 110C600 95 480 125 380 118S220 105 170 140C150 190 140 250 150 300Z";
const CLIMB = "M610 240C650 215 690 160 660 110";
const shortSplits = splits.filter((split, index) => index < SPLITS_SHOWN || split === fastest);

const MARKERS = [
  { km: 3, x: 418, y: 301 },
  { km: 6, x: 646, y: 190 },
  { km: 9, x: 382, y: 118 },
];

function RouteMap({ km }: { km: number }) {
  return (
    <svg className={styles.map} viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Route of ${km} km: out along the river, up the park hill and back along the avenue`}>
      <rect width="800" height="420" className={styles.ground} />
      {/* Blocks of the town, a shade off the ground, so the streets read as streets. */}
      <path className={styles.blocks} d="M20 20h100v80H20zM200 30h150v70H200zM20 170h100v100H20zM200 150h140v120H200zM450 150h120v70H450zM760 140h60v120h-60z" />
      <path className={styles.park} d="M500 60C560 30 680 40 725 90S745 205 660 222 520 212 490 160 450 90 500 60Z" />
      <path className={styles.contour} d="M545 95C590 75 660 82 685 115S680 185 630 190 545 175 530 145 515 110 545 95ZM580 118C610 105 645 112 652 132S640 162 615 162 572 150 570 136 565 125 580 118Z" />
      <path className={styles.water} d="M-20 330C120 300 220 360 360 330S600 282 820 312V384C600 352 420 402 300 396S80 372-20 402Z" />
      <path className={styles.minor} d="M-20 140H140M-20 280H130M240 120V140M180 290C260 280 330 285 380 270M470 120V230M740 120V280M420 230H600" />
      <path className={styles.major} d="M-20 124C200 104 420 144 820 112M160 -20C170 120 130 260 176 440M384 -20C404 140 364 250 424 440" />
      <text className={styles.place} x="545" y="178" textAnchor="middle">Park Hill</text>
      <text className={styles.place} x="240" y="378">Riverside</text>
      <path className={styles.halo} d={ROUTE} />
      <path className={styles.route} d={ROUTE} />
      <path className={styles.climbPath} d={CLIMB} />
      {MARKERS.map((marker) => (
        <g key={marker.km} className={styles.marker}>
          <circle cx={marker.x} cy={marker.y} r="13" />
          <text x={marker.x} y={marker.y + 4.5} textAnchor="middle">
            {marker.km}
          </text>
        </g>
      ))}
      <circle className={styles.start} cx="150" cy="300" r="10" />
    </svg>
  );
}

export function ActivityBlock() {
  const locale = useLocale();
  const decimal = (value: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
  const [kudos, setKudos] = useState(false);
  const [board, setBoard] = useState("everyone");
  const [allSplits, setAllSplits] = useState(false);
  const ranked = efforts
    .filter((effort) => board === "everyone" || effort.following)
    .map((effort, index) => ({ ...effort, rank: index + 1 }));
  const mine = ranked.find((effort) => effort.you);

  const boardColumns: Column<(typeof ranked)[number]>[] = [
    { key: "rank", header: "Rank", align: "num", width: "4.5rem", cell: (row) => row.rank },
    {
      key: "name",
      header: "Runner",
      cell: (row) => (
        <span className={styles.runner}>
          <Avatar size="sm" src={row.photo} alt="" initials={row.name.split(" ").map((part) => part[0]).join("").slice(0, 2)} tone="auto" seed={row.name} />
          {row.name}
        </span>
      ),
    },
    { key: "time", header: "Time", align: "num", cell: (row) => clock(row.seconds) },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.mapArea}>
        <RouteMap km={splits.length} />
        <p className={styles.legend}>
          {/* Each swatch travels with its own words when the legend wraps on a phone. */}
          <span className={styles.key}>
            <span className={styles.keyRoute} aria-hidden="true" />
            Route
          </span>
          <span className={styles.key}>
            <span className={styles.keyClimb} aria-hidden="true" />
            Park Hill climb
          </span>
        </p>
      </div>

      <header className={styles.head}>
        <div className={styles.byline}>
          <Avatar size="sm" src={photos.personBruno} alt="" initials="YO" />
          <p className={styles.meta}>Sun, Jan 10 at 7:12 · Riverside and Park Hill</p>
          <Button size="sm" variant={kudos ? "primary" : "secondary"} aria-pressed={kudos} onClick={() => setKudos((value) => !value)}>
            {`Kudos · ${kudos ? 13 : 12}`}
          </Button>
        </div>
        <h1 className={styles.title}>Sunday long run</h1>
      </header>

      {/* Three numbers sum up a run; the rest is detail. No boxes around them. */}
      <div className={styles.stats}>
        <Stat label="Distance" value={decimal(splits.length)} unit="km" size="lg" />
        <Stat label="Average pace" value={clock(Math.round(totalSeconds / splits.length))} unit="/km" size="lg" />
        <Stat label="Moving time" value={clock(totalSeconds)} size="lg" />
        <dl className={styles.more}>
          <div>
            <dt>Elevation gain</dt>
            <dd>{`${gain} m`}</dd>
          </div>
          <div>
            <dt>Fastest km</dt>
            <dd>{`${clock(fastest.seconds)} /km`}</dd>
          </div>
        </dl>
      </div>

      <Card className={styles.splitsCard}>
        <h2 className={styles.heading}>Splits</h2>
        <ol className={styles.splits} aria-label="Pace and climb of each kilometer">
          {(allSplits ? splits : shortSplits).map((split) => (
            <li key={split.km} data-fastest={split === fastest ? "" : undefined} data-gap={!allSplits && split.km > SPLITS_SHOWN + 1 ? "" : undefined}>
              <span className={styles.splitKm}>{split.km}</span>
              <span className={styles.track}>
                <span className={styles.bar} style={{ inlineSize: `${Math.round(100 - ((split.seconds - fastest.seconds) / (slowest - fastest.seconds)) * 40)}%` }}>
                  {split === fastest && <span className={styles.barLabel}>Fastest</span>}
                </span>
              </span>
              <span className={styles.splitPace}>{`${clock(split.seconds)} /km`}</span>
              <span className={styles.splitClimb}>{`${split.climb > 0 ? "+" : ""}${split.climb} m`}</span>
            </li>
          ))}
        </ol>
        {!allSplits && (
          <Button className={styles.showAll} variant="ghost" size="sm" onClick={() => setAllSplits(true)}>
            {`Show all ${splits.length} km`}
          </Button>
        )}
      </Card>

      <Card className={styles.elevation}>
        <h2 className={styles.heading}>Elevation</h2>
        <LineChart
          title="Elevation"
          showTitle={false}
          label="Altitude in meters at the end of each kilometer"
          data={altitude}
          area
          xLabels={altitude.map((_, index) => (index % 3 === 0 || index === altitude.length - 1 ? `${index + 1}` : ""))}
          pointLabels={altitude.map((_, index) => `Km ${index + 1}`)}
          xTitle="Km"
          formatY={(value) => `${Math.round(value)} m`}
          curve="smooth"
        />
      </Card>

      <section className={styles.board} aria-labelledby="climb-title">
        <div className={styles.boardHead}>
          <div>
            <h2 id="climb-title" className={styles.heading}>Park Hill climb · 1.2 km</h2>
            {mine && <p className={styles.note}>{`You placed ${mine.rank} of ${ranked.length} in ${clock(mine.seconds)}.`}</p>}
          </div>
          <Segmented
            label="Ranking"
            value={board}
            onChange={setBoard}
            options={[
              { value: "everyone", label: "Everyone" },
              { value: "following", label: "Following" },
            ]}
          />
        </div>
        <Table
          caption="Best times on the Park Hill climb"
          columns={boardColumns}
          rows={ranked}
          rowKey={(row) => row.id}
          rowTone={(row) => (row.you ? "info" : undefined)}
        />
      </section>
    </div>
  );
}
