import { useState } from "react";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { useLocale } from "../../lib/locale";
import { LocaleProvider } from "../../lib/localeProvider";
import type { WeekCalendarEvent } from "./WeekCalendar";
import { WeekCalendar } from "./WeekCalendar";

const week: WeekCalendarEvent[] = [
  { id: "standup-mon", title: "Team standup", start: "2027-01-11T09:00", end: "2027-01-11T09:30", tone: "info" },
  { id: "review", title: "Design review", start: "2027-01-11T10:00", end: "2027-01-11T11:30", detail: "Room 2" },
  { id: "lunch", title: "Lunch with Ana", start: "2027-01-12T12:00", end: "2027-01-12T13:00", tone: "good" },
  { id: "interview", title: "Interview", start: "2027-01-13T10:00", end: "2027-01-13T11:00", tone: "warning", detail: "Video call" },
  { id: "planning", title: "Sprint planning", start: "2027-01-13T10:30", end: "2027-01-13T12:00" },
  { id: "one-on-one", title: "One-on-one", start: "2027-01-13T11:00", end: "2027-01-13T11:30", tone: "neutral" },
  { id: "deploy", title: "Release window", start: "2027-01-14T15:00", end: "2027-01-14T17:00", tone: "critical", locked: true },
  { id: "focus", title: "Focus time", start: "2027-01-15T14:00", end: "2027-01-15T16:30", tone: "neutral" },
  { id: "demo", title: "Customer demo", start: "2027-01-15T09:30", end: "2027-01-15T10:15", tone: "info" },
];

const meta = {
  id: "components-organisms-weekcalendar",
  title: "Components/Organisms/WeekCalendar",
  component: WeekCalendar,
  tags: ["autodocs"],
  args: { label: "Team calendar", events: week, weekStart: "2027-01-11", now: "2027-01-13T10:40", startHour: 8, endHour: 18, step: 15 },
} satisfies Meta<typeof WeekCalendar>;
export default meta;
type Story = StoryObj<typeof WeekCalendar>;

function EditableWeek(props: Partial<ComponentProps<typeof WeekCalendar>>) {
  const [events, setEvents] = useState(week);
  const locale = useLocale();
  const [last, setLast] = useState("Drag an event, or focus it and use the arrow keys");
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <WeekCalendar
        label="Team calendar"
        weekStart="2027-01-11"
        now="2027-01-13T10:40"
        startHour={8}
        endHour={18}
        step={15}
        {...props}
        events={events}
        onEventChange={(event, change) => {
          setEvents((list) => list.map((e) => (e.id === event.id ? { ...e, start: change.start, end: change.end } : e)));
          setLast(`Changed: ${event.title}`);
        }}
        onEventSelect={(event) => setLast(`Opened: ${event.title}`)}
        onSlotSelect={(slot) => setLast(`New event at ${new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(slot.start)}`)}
      />
      <p data-testid="week-calendar-log" style={{ margin: 0, color: "var(--ink-2)", fontSize: "var(--text-sm)" }}>{last}</p>
    </div>
  );
}

/** A work week with overlapping events side by side, the "now" line on Wednesday and drag to move or resize. */
export const Padrao: Story = { name: "Default", render: () => <EditableWeek /> };

/** Read only: without `onEventChange`, events open but do not move. */
export const SomenteLeitura: Story = { name: "Read only" };

/** Five days, 7 AM to 7 PM, in 30-minute steps. */
export const DiasUteis: Story = {
  name: "Work days, 30-minute steps",
  render: () => <EditableWeek dayCount={5} startHour={7} endHour={19} step={30} />,
};

/** On a phone: the days scroll sideways with the hours and the day names fixed. */
export const Celular: Story = {
  name: "Phone",
  render: () => <EditableWeek />,
  parameters: { viewport: { defaultViewport: "mobile1" } },
};

/** Inside `LocaleProvider` with "pt-BR": day names, hours and announcements follow the page locale. */
export const Localizado: Story = {
  name: "Page locale (pt-BR)",
  render: () => (
    <LocaleProvider locale="pt-BR">
      <EditableWeek label={undefined} />
    </LocaleProvider>
  ),
};
