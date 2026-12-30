"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Checkbox, IconButton, WeekCalendar, useLocale } from "../index";
import type { WeekCalendarEvent, WeekCalendarTone } from "../index";
import styles from "./WeekBlock.module.css";

// Fixed week and clock, so the "now" line and the header read the same in the preview and in its tests.
// Dates have no time zone on purpose: the calendar shows them in local time.
const FIRST_MONDAY = { year: 2027, month: 0, day: 11 };
const NOW = "2027-01-13T10:40";

type CalendarId = "work" | "team" | "personal";

const calendars: { id: CalendarId; name: string; tone: WeekCalendarTone }[] = [
  { id: "work", name: "Work", tone: "primary" },
  { id: "team", name: "Team", tone: "info" },
  // Work is the primary color, which is green in some themes: personal takes orange so no two calendars share a hue.
  { id: "personal", name: "Personal", tone: "warning" },
];

// One week of plans. `day` counts from Monday; times are "HH:MM". The same plans repeat every week.
type Plan = { id: string; calendar: CalendarId; title: string; detail?: string; day: number; from: string; to: string; tone?: WeekCalendarTone; locked?: boolean };

const plans: Plan[] = [
  { id: "standup-1", calendar: "team", title: "Standup", day: 0, from: "09:00", to: "09:30" },
  { id: "review", calendar: "work", title: "Design review", detail: "Room 2", day: 0, from: "10:00", to: "11:30" },
  { id: "gym-1", calendar: "personal", title: "Gym", day: 0, from: "18:00", to: "19:00" },
  { id: "standup-2", calendar: "team", title: "Standup", day: 1, from: "09:00", to: "09:30" },
  { id: "lunch", calendar: "personal", title: "Lunch with Ana", day: 1, from: "12:00", to: "13:00" },
  { id: "focus-1", calendar: "work", title: "Focus time", day: 1, from: "14:00", to: "16:30", tone: "neutral" },
  { id: "standup-3", calendar: "team", title: "Standup", day: 2, from: "09:00", to: "09:30" },
  // Two plans at the same time on Wednesday: the calendar puts them side by side.
  { id: "interview", calendar: "work", title: "Interview", detail: "Video call", day: 2, from: "10:00", to: "11:00" },
  { id: "planning", calendar: "team", title: "Planning", detail: "Room 1", day: 2, from: "10:30", to: "12:00" },
  { id: "dentist", calendar: "personal", title: "Dentist", day: 2, from: "16:00", to: "17:00" },
  { id: "standup-4", calendar: "team", title: "Standup", day: 3, from: "09:00", to: "09:30" },
  { id: "release", calendar: "work", title: "Release", detail: "Whole team", day: 3, from: "15:00", to: "17:00", tone: "critical", locked: true },
  { id: "standup-5", calendar: "team", title: "Standup", day: 4, from: "09:00", to: "09:30" },
  { id: "demo", calendar: "work", title: "Client demo", day: 4, from: "11:00", to: "12:00" },
  { id: "retro", calendar: "team", title: "Retro", day: 4, from: "15:00", to: "16:00" },
  { id: "hike", calendar: "personal", title: "Hike", day: 5, from: "09:00", to: "12:00" },
];

const arrow = (d: string) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** Monday of the week `offset` weeks after the first one, at midnight local time. */
function mondayOf(offset: number) {
  return new Date(FIRST_MONDAY.year, FIRST_MONDAY.month, FIRST_MONDAY.day + offset * 7);
}

function at(monday: Date, day: number, time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + day, hours, minutes);
}

const TODAY = 2;

export function WeekBlock() {
  const locale = useLocale();
  // On a phone the grid shows one day, starting today, like the day view of a phone calendar: a whole
  // week in 356 px gave a day and a half, scrolled sideways with no sign, and two or three days left
  // meetings at the same hour too narrow for their names.
  // Between the phone and 1280 px the grid shows three days from today: seven columns there scrolled
  // sideways with no sign, and Sunday stayed hidden at 1100 px.
  const [narrow, setNarrow] = useState(false);
  const [mid, setMid] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const phone = window.matchMedia("(max-width: 760px)");
    const tablet = window.matchMedia("(min-width: 761px) and (max-width: 1279px)");
    const sync = () => {
      setNarrow(phone.matches);
      setMid(tablet.matches);
    };
    sync();
    phone.addEventListener?.("change", sync);
    tablet.addEventListener?.("change", sync);
    return () => {
      phone.removeEventListener?.("change", sync);
      tablet.removeEventListener?.("change", sync);
    };
  }, []);
  const days = narrow || mid;
  // Days counted from the first Monday. The week view starts on the Monday of `start`'s week.
  const [start, setStart] = useState(0);
  useEffect(() => setStart(days ? TODAY : 0), [days]);
  const offset = Math.floor(start / 7);
  const span = narrow ? 1 : mid ? 3 : 7;
  const [shown, setShown] = useState<CalendarId[]>(["work", "team", "personal"]);
  // Moves and new events, by event id. Ids carry the week, so each week keeps its own changes.
  const [moved, setMoved] = useState<Record<string, { start: Date; end: Date }>>({});
  const [added, setAdded] = useState<(WeekCalendarEvent & { calendar: CalendarId })[]>([]);
  const [picked, setPicked] = useState("");
  const rangeRef = useRef<HTMLParagraphElement>(null);

  const first = days ? new Date(FIRST_MONDAY.year, FIRST_MONDAY.month, FIRST_MONDAY.day + start) : mondayOf(offset);
  const last = new Date(first.getFullYear(), first.getMonth(), first.getDate() + span - 1);
  const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  const monthText = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(first);
  // Some languages write the month in lower case ("janeiro de 2027"); a title starts with a capital.
  const month = monthText.charAt(0).toLocaleUpperCase(locale) + monthText.slice(1);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "short" });
  const range = narrow ? weekday.format(first) : `${day.format(first)} – ${day.format(last)}`;
  const home = days ? TODAY : 0;

  const events = useMemo(() => {
    const weeks = days ? [...new Set(Array.from({ length: span }, (_, i) => Math.floor((start + i) / 7)))] : [offset];
    const week: (WeekCalendarEvent & { calendar: CalendarId })[] = weeks.flatMap((w) =>
      plans.map((plan) => {
        const monday = mondayOf(w);
        const id = `${plan.id}-w${w}`;
        const calendar = calendars.find((item) => item.id === plan.calendar)!;
        return {
          id,
          calendar: plan.calendar,
          title: plan.title,
          detail: plan.detail,
          tone: plan.tone ?? calendar.tone,
          locked: plan.locked,
          start: moved[id]?.start ?? at(monday, plan.day, plan.from),
          end: moved[id]?.end ?? at(monday, plan.day, plan.to),
        };
      }),
    );
    const mine = added.filter((event) => weeks.some((w) => event.id.endsWith(`-w${w}`))).map((event) => ({ ...event, ...moved[event.id] }));
    return [...week, ...mine].filter((event) => shown.includes(event.calendar));
  }, [days, span, start, offset, moved, added, shown]);

  const toggle = (id: CalendarId) => setShown((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));
  const time = new Intl.DateTimeFormat(locale, { weekday: "long", hour: "numeric", minute: "2-digit" });

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <div className={styles.heading}>
          <h1 className={styles.title}>{month}</h1>
          <p ref={rangeRef} tabIndex={-1} className={styles.range} aria-live="polite">
            {range}
          </p>
        </div>
        <nav className={styles.nav} aria-label="Week">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              // The button turns off once on today; the focus goes to the dates it brought back, not to the page.
              setStart(home);
              rangeRef.current?.focus();
            }}
            disabled={start === home}
          >
            Today
          </Button>
          <IconButton aria-label={narrow ? "Previous day" : mid ? "Previous days" : "Previous week"} icon={arrow("M15 18l-6-6 6-6")} variant="ghost" onClick={() => setStart((value) => value - span)} />
          <IconButton aria-label={narrow ? "Next day" : mid ? "Next days" : "Next week"} icon={arrow("M9 18l6-6-6-6")} variant="ghost" onClick={() => setStart((value) => value + span)} />
        </nav>
      </header>

      <div className={styles.layout}>
        {narrow ? (
          // On a phone the calendars fold into a button-like row instead of disappearing.
          <details className={styles.filtersPhone}>
            <summary>{`Calendars · ${shown.length} of ${calendars.length}`}</summary>
          <ul className={styles.calendarList}>
            {calendars.map((calendar) => (
              <li key={calendar.id} className={styles.calendar} data-tone={calendar.tone}>
                <Checkbox label={calendar.name} checked={shown.includes(calendar.id)} onChange={() => toggle(calendar.id)} />
              </li>
            ))}
          </ul>
          </details>
        ) : (
          <aside className={styles.filters} aria-label="Calendars">
            <h2 className={styles.filtersTitle}>My calendars</h2>
          <ul className={styles.calendarList}>
            {calendars.map((calendar) => (
              <li key={calendar.id} className={styles.calendar} data-tone={calendar.tone}>
                <Checkbox label={calendar.name} checked={shown.includes(calendar.id)} onChange={() => toggle(calendar.id)} />
              </li>
            ))}
          </ul>
          </aside>
        )}

        <main className={styles.main}>
          <WeekCalendar
            className={styles.calendarGrid}
            label="Week calendar"
            events={events}
            weekStart={first}
            dayCount={span}
            startHour={8}
            endHour={20}
            step={15}
            now={NOW}
            onEventChange={(event, change) => setMoved((list) => ({ ...list, [event.id]: { start: change.start, end: change.end } }))}
            onEventSelect={(event) => {
              const calendar = calendars.find((item) => item.id === (event as { calendar?: CalendarId }).calendar);
              const when = time.format(new Date(event.start));
              setPicked(calendar ? `${event.title}, ${when} · ${calendar.name}` : `${event.title}, ${when}`);
            }}
            onSlotSelect={(slot) => {
              const id = `new-${added.length + 1}-w${Math.floor((slot.start.getTime() - mondayOf(0).getTime()) / 604800000)}`;
              setAdded((list) => [...list, { id, calendar: "work", title: "New event", start: slot.start, end: slot.end, tone: "primary" }]);
              setShown((list) => (list.includes("work") ? list : [...list, "work"]));
              setPicked(`New event, ${time.format(slot.start)}`);
            }}
          />
          <p className={styles.picked} role="status">
            {picked}
          </p>
        </main>
      </div>
    </div>
  );
}
