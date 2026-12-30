"use client";
import { useEffect, useId, useMemo, useState } from "react";
import type { CalendarDayInfo, FilterBarItem } from "../index";
import { Badge, Button, Calendar, Checkbox, Drawer, EmptyState, FilterBar, LineChart, Segmented, Select, useCurrency, useLocale } from "../index";
import styles from "./FlightSearchBlock.module.css";

// One-way flights between two made-up cities. Airlines, cities and prices are invented; there are no
// airport codes or flight numbers. The fare of each day comes from one function, so the calendar,
// the chart and the cards always agree.
type Stops = 0 | 1 | 2;
interface Flight {
  id: string;
  airline: string;
  /** Departure, in minutes after midnight. */
  departs: number;
  /** Travel time, in minutes. */
  duration: number;
  stops: Stops;
  via?: string;
  /** Fare on an ordinary day, in the page currency. */
  base: number;
  bag: boolean;
}
const flights: Flight[] = [
  { id: "f1", airline: "Aster Air", departs: 7 * 60 + 10, duration: 115, stops: 0, base: 640, bag: true },
  { id: "f2", airline: "Lumen Airways", departs: 6 * 60, duration: 340, stops: 1, via: "Campo Sereno", base: 410, bag: false },
  { id: "f3", airline: "Pinewing", departs: 13 * 60 + 25, duration: 125, stops: 0, base: 590, bag: false },
  { id: "f4", airline: "Halden Air", departs: 18 * 60 + 40, duration: 110, stops: 0, base: 720, bag: true },
  { id: "f5", airline: "Aster Air", departs: 10 * 60 + 15, duration: 275, stops: 1, via: "Ilha Clara", base: 480, bag: true },
  { id: "f6", airline: "Lumen Airways", departs: 20 * 60 + 50, duration: 735, stops: 2, via: "Campo Sereno, Ilha Clara", base: 430, bag: false },
  { id: "f7", airline: "Pinewing", departs: 15 * 60 + 40, duration: 255, stops: 1, via: "Campo Sereno", base: 520, bag: true },
  { id: "f8", airline: "Halden Air", departs: 5 * 60 + 30, duration: 115, stops: 0, base: 690, bag: false },
];
const airlines = ["Aster Air", "Halden Air", "Lumen Airways", "Pinewing"];

// Sample season: February and March 2027. Fridays and Sundays cost more, Tuesdays and Wednesdays less.
const firstDay = new Date(2027, 1, 1);
const lastDay = new Date(2027, 2, 31);
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayFactor = (date: Date) => {
  const weekday = date.getDay();
  const week = weekday === 5 || weekday === 0 ? 1.25 : weekday === 2 || weekday === 3 ? 0.85 : 1;
  return week + ((date.getDate() * 7) % 5) * 0.02;
};
const fareOf = (flight: Flight, date: Date) => Math.round((flight.base * dayFactor(date)) / 10) * 10;
/** Best: a real ranking, said on screen. One real per minute of travel and 80 per stop on top of the fare. */
const scoreOf = (flight: Flight, date: Date) => fareOf(flight, date) + flight.duration + flight.stops * 80;

type Sort = "best" | "price" | "duration" | "departure";
type Window = "any" | "morning" | "afternoon" | "evening";
const windowOf = (minutes: number): Window => (minutes < 12 * 60 ? "morning" : minutes < 18 * 60 ? "afternoon" : "evening");

export function FlightSearchBlock() {
  const currency = useCurrency();
  const locale = useLocale();
  const money = useMemo(() => {
    const format = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
    return (value: number) => format.format(value);
  }, [locale]);
  const dayText = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }), [locale]);
  const shortDay = useMemo(() => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }), [locale]);
  const clock = useMemo(() => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }), [locale]);

  const [date, setDate] = useState(new Date(2027, 1, 10));
  const [stops, setStops] = useState("any");
  const [chosenAirlines, setChosenAirlines] = useState<string[]>([]);
  const [timeWindow, setTimeWindow] = useState<Window>("any");
  const [bag, setBag] = useState(false);
  const [sort, setSort] = useState<Sort>("best");
  const [datesOpen, setDatesOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [continued, setContinued] = useState(false);
  const [small, setSmall] = useState(false);
  const resultsId = useId();

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(max-width: 640px)");
    const update = () => setSmall(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  const matches = (flight: Flight) =>
    (stops === "any" || flight.stops <= Number(stops)) &&
    (chosenAirlines.length === 0 || chosenAirlines.includes(flight.airline)) &&
    (timeWindow === "any" || windowOf(flight.departs) === timeWindow) &&
    (!bag || flight.bag);
  const candidates = flights.filter(matches);
  const compare: Record<Sort, (a: Flight, b: Flight) => number> = {
    best: (a, b) => scoreOf(a, date) - scoreOf(b, date),
    price: (a, b) => fareOf(a, date) - fareOf(b, date) || a.duration - b.duration,
    duration: (a, b) => a.duration - b.duration || fareOf(a, date) - fareOf(b, date),
    departure: (a, b) => a.departs - b.departs,
  };
  const results = [...candidates].sort(compare[sort]);
  const bestId = [...candidates].sort(compare.best)[0]?.id;
  const cheapestId = [...candidates].sort(compare.price)[0]?.id;
  const fastestId = [...candidates].sort(compare.duration)[0]?.id;
  const activeCount = (stops !== "any" ? 1 : 0) + (chosenAirlines.length ? 1 : 0) + (timeWindow !== "any" ? 1 : 0) + (bag ? 1 : 0);
  const clear = () => {
    setStops("any");
    setChosenAirlines([]);
    setTimeWindow("any");
    setBag(false);
  };

  // Lowest fare of a day among the flights that match the filters; nothing when no flight matches.
  const lowest = (day: Date) => (candidates.length ? Math.min(...candidates.map((flight) => fareOf(flight, day))) : undefined);
  let cheapestOfSeason = Infinity;
  for (let day = firstDay; day <= lastDay; day = addDays(day, 1)) {
    const low = lowest(day);
    if (low !== undefined) cheapestOfSeason = Math.min(cheapestOfSeason, low);
  }
  const dayInfo = (day: Date): CalendarDayInfo | undefined => {
    if (day < firstDay || day > lastDay) return undefined;
    const low = lowest(day);
    if (low === undefined) return undefined;
    const text = money(low);
    return low === cheapestOfSeason ? { text, label: `${text}, cheapest day`, tone: "positive" } : { text, label: `${text}, lowest fare` };
  };

  // The chart shows the two weeks around the chosen day, inside the season.
  const start = (() => {
    const from = addDays(date, -6);
    if (from < firstDay) return firstDay;
    const until = addDays(lastDay, -13);
    return from > until ? until : from;
  })();
  const days = Array.from({ length: 14 }, (_, index) => addDays(start, index));
  const lows = days.map((day) => lowest(day));
  const cheapestIndex = candidates.length ? lows.indexOf(Math.min(...lows.map((low) => low ?? Infinity))) : -1;
  const cheapestDay = cheapestIndex >= 0 ? days[cheapestIndex] : undefined;

  const durationText = (minutes: number) => `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`;
  const stopsText = (flight: Flight) => (flight.stops === 0 ? "Nonstop" : flight.stops === 1 ? `1 stop in ${flight.via}` : `2 stops in ${flight.via}`);
  const timeOf = (minutes: number) => clock.format(new Date(2027, 1, 10, Math.floor(minutes / 60) % 24, minutes % 60));
  const nextDay = (flight: Flight) => flight.departs + flight.duration >= 24 * 60;
  const badgeOf = (flight: Flight) => (flight.id === bestId ? "Best option" : flight.id === cheapestId ? "Cheapest fare" : flight.id === fastestId ? "Fastest flight" : undefined);
  const pickedFlight = flights.find((flight) => flight.id === picked);

  const stopsLabel = stops === "0" ? "Nonstop" : stops === "1" ? "1 stop or fewer" : undefined;
  const airlinesLabel = chosenAirlines.length === 1 ? chosenAirlines[0] : chosenAirlines.length > 1 ? `${chosenAirlines.length} airlines` : undefined;
  const windowLabel = timeWindow === "morning" ? "Morning" : timeWindow === "afternoon" ? "Afternoon" : timeWindow === "evening" ? "Evening" : undefined;
  const toggleAirline = (name: string) => setChosenAirlines((list) => (list.includes(name) ? list.filter((row) => row !== name) : [...list, name]));
  const filters: FilterBarItem[] = [
    {
      id: "stops",
      label: "Stops",
      value: stopsLabel,
      content: (
        <div className={styles.popover}>
          <Segmented
            label="Stops"
            value={stops}
            onChange={setStops}
            options={[
              { value: "any", label: "Any" },
              { value: "0", label: "Nonstop" },
              { value: "1", label: "1 stop or fewer" },
            ]}
          />
        </div>
      ),
    },
    {
      id: "airlines",
      label: "Airlines",
      value: airlinesLabel,
      content: (
        <fieldset className={styles.popover}>
          <legend>Airlines</legend>
          {airlines.map((name) => (
            <Checkbox key={name} label={name} checked={chosenAirlines.includes(name)} onChange={() => toggleAirline(name)} />
          ))}
        </fieldset>
      ),
    },
    {
      id: "time",
      label: "Departure time",
      value: windowLabel,
      content: (
        <div className={styles.popover}>
          <Segmented
            label="Departure time"
            value={timeWindow}
            onChange={(next) => setTimeWindow(next as Window)}
            options={[
              { value: "any", label: "Any" },
              { value: "morning", label: "Morning" },
              { value: "afternoon", label: "Afternoon" },
              { value: "evening", label: "Evening" },
            ]}
          />
          <p className={styles.note}>Morning until noon, afternoon until 6 pm.</p>
        </div>
      ),
    },
    { id: "bag", label: "Checked bag", active: bag },
  ];

  // Best and Cheapest are shortcuts for the order. Ordering by duration or departure adds a third
  // option, so the group always has one choice checked and one stop for the Tab key.
  const quickOptions = [
    { value: "best", label: "Best" },
    { value: "price", label: "Cheapest" },
    ...(sort === "duration" ? [{ value: "duration", label: "Fastest" }] : []),
    ...(sort === "departure" ? [{ value: "departure", label: "Earliest" }] : []),
  ];
  const countText = results.length === 1 ? "1 flight" : `${results.length} flights`;

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <div>
          <p className={styles.eyebrow}>One way · 1 adult</p>
          <h1>Porto Lume to Vale Aurora</h1>
        </div>
        <Button variant="secondary" aria-haspopup="dialog" aria-expanded={datesOpen} onClick={() => setDatesOpen(true)}>
          {`Departure: ${dayText.format(date)}`}
        </Button>
      </header>
      <div className={styles.search} role="search" aria-label="Search flights">
        <FilterBar label="Filter flights" filters={filters} onToggle={(id) => id === "bag" && setBag((on) => !on)} activeCount={activeCount} resultCount={results.length} onClear={clear} />
      </div>
      <div className={styles.layout}>
        <section className={styles.results} aria-labelledby={resultsId}>
          <div className={styles.resultsHead}>
            <h2 id={resultsId} aria-live="polite">
              {countText}
            </h2>
            <div className={styles.order}>
              <Segmented label="Show first" value={sort} onChange={(next) => setSort(next as Sort)} options={quickOptions} />
              <Select label="Sort by" value={sort} onValueChange={(next) => setSort(next as Sort)} block={false}>
                <option value="best">Best</option>
                <option value="price">Price</option>
                <option value="duration">Duration</option>
                <option value="departure">Departure time</option>
              </Select>
            </div>
          </div>
          <p className={styles.note}>Best weighs the fare, the travel time and the stops. Fares are per adult, one way.</p>
          {results.length ? (
            <ul className={styles.list}>
              {results.map((flight) => {
                const badge = badgeOf(flight);
                return (
                  <li key={flight.id} data-flight={flight.id}>
                    {/* One row per flight, as fare sites show them: times and duration first, the fare large
                        on the right next to its button. The card stacked six lines with the fare in the middle. */}
                    <article className={styles.flight} data-picked={picked === flight.id || undefined}>
                      <div className={styles.flightTimes}>
                        <strong>{`${timeOf(flight.departs)} – ${timeOf((flight.departs + flight.duration) % (24 * 60))}${nextDay(flight) ? " (+1)" : ""}`}</strong>
                        <span>{`${durationText(flight.duration)} · ${stopsText(flight)}`}</span>
                      </div>
                      <div className={styles.flightInfo}>
                        <span className={styles.flightAirline}>{flight.airline}</span>
                        <span className={styles.note}>{nextDay(flight) ? (flight.bag ? "Arrives the next day · Checked bag included" : "Arrives the next day · Carry-on only") : flight.bag ? "Checked bag included" : "Carry-on only"}</span>
                        {badge && <Badge tone={flight.id !== bestId && flight.id === cheapestId ? "success" : "info"}>{badge}</Badge>}
                      </div>
                      <div className={styles.flightBuy}>
                        <strong className={styles.fare}>{money(fareOf(flight, date))}</strong>
                        <Button
                          size="sm"
                          variant={picked === flight.id ? "primary" : "secondary"}
                          aria-pressed={picked === flight.id}
                          aria-label={
                            picked === flight.id
                              ? `Picked ${flight.airline}, ${timeOf(flight.departs)}, ${money(fareOf(flight, date))}`
                              : `Pick flight ${flight.airline}, ${timeOf(flight.departs)}, ${money(fareOf(flight, date))}`
                          }
                          onClick={() => {
                            setPicked(flight.id);
                            setContinued(false);
                          }}
                        >
                          {picked === flight.id ? "Picked" : "Pick flight"}
                        </Button>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              title="No flights match these filters"
              message="Turn off a filter or pick another day."
              action={
                <Button variant="secondary" onClick={clear}>
                  Clear filters
                </Button>
              }
            />
          )}
          {pickedFlight && (
            <div className={styles.pickBar} data-continued={continued || undefined}>
              {/* The answer to Continue lands in the bar itself: below the list it was off the screen. */}
              <p role="status">
                {continued
                  ? `Next: passenger details for the ${timeOf(pickedFlight.departs)} ${pickedFlight.airline} flight open in your app.`
                  : `${pickedFlight.airline}, ${timeOf(pickedFlight.departs)} · ${money(fareOf(pickedFlight, date))}`}
              </p>
              {continued ? (
                <Button variant="secondary" onClick={() => setContinued(false)}>
                  Change flight
                </Button>
              ) : (
                <Button variant="primary" onClick={() => setContinued(true)}>
                  Continue
                </Button>
              )}
            </div>
          )}
        </section>
        <aside className={styles.side} aria-label="Fares by day">
          {candidates.length > 0 && (
          <LineChart
            title="Lowest fare by day"
            label={`Lowest fare of each day from ${shortDay.format(days[0])} to ${shortDay.format(days[13])}`}
            data={lows.map((low) => low ?? 0)}
            xLabels={days.map((day) => String(day.getDate()))}
            pointLabels={days.map((day) => dayText.format(day))}
            formatY={money}
            area
          />
          )}
          {cheapestDay ? (
            <div className={styles.cheapest}>
              <p>{`Cheapest in these two weeks: ${dayText.format(cheapestDay)}, ${money(lows[cheapestIndex]!)}`}</p>
              {!sameDay(cheapestDay, date) && (
                <Button variant="secondary" size="sm" onClick={() => setDate(cheapestDay)}>
                  {`Fly on ${shortDay.format(cheapestDay)}`}
                </Button>
              )}
            </div>
          ) : (
            <p className={styles.note}>No fares with these filters.</p>
          )}
        </aside>
      </div>
      <Drawer
        open={datesOpen}
        onOpenChange={setDatesOpen}
        side={small ? "bottom" : "right"}
        title="Departure date"
        width={440}
        footer={
          <div className={styles.datesFooter}>
            <p>{dayText.format(date)}</p>
            <Button variant="primary" onClick={() => setDatesOpen(false)}>
              {`Show ${countText}`}
            </Button>
          </div>
        }
      >
        <div className={styles.dates}>
          <p className={styles.note}>The fare under each day is the lowest among the flights that match the filters.</p>
          <Calendar
            value={date}
            onChange={(value) => value instanceof Date && setDate(value)}
            defaultMonth={new Date(2027, 1, 1)}
            min={firstDay}
            max={lastDay}
            dayInfo={dayInfo}
            monthLabelStyle="compact"
          />
        </div>
      </Drawer>
    </div>
  );
}
