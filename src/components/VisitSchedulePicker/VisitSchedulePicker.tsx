"use client";
import { useId, useMemo, useState } from "react";
import { Badge } from "../Badge";
import { Button } from "../Button";
import { Calendar } from "../Calendar";
import { ChoiceCard, ChoiceCardGroup } from "../ChoiceCard";
import { ToggleGroup } from "../ToggleGroup";
import { cn } from "../../lib/cn";
import styles from "./VisitSchedulePicker.module.css";
import { groupVisitTimes } from "./visitTimes";
export { groupVisitTimes };

import { useLocale, useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export type VisitAvailability = Record<string, string[]>;

export interface VisitSchedulePickerProps {
  value?: VisitAvailability;
  defaultValue?: VisitAvailability;
  onChange?: (value: VisitAvailability) => void;
  defaultActiveDate?: Date;
  minDate?: Date;
  maxDate?: Date;
  timezone?: string;
  unavailable?: VisitAvailability;
  disabled?: boolean;
  className?: string;
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function fromKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}


const allTimes = Array.from({ length: 23 }, (_, index) => {
  const minutes = 8 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
});

/** Escolha de disponibilidades para visita com resumo agrupado e timezone explícito. */
export function VisitSchedulePicker({
  value,
  defaultValue = {},
  onChange,
  defaultActiveDate = new Date(),
  minDate = new Date(),
  maxDate,
  timezone = "America/Sao_Paulo",
  unavailable = {},
  disabled = false,
  className,
}: VisitSchedulePickerProps) {
  const m = useComponentMessages("visitSchedulePicker", enMessages.visitSchedulePicker);
  const locale = useLocale();
  const summaryId = useId();
  const initialKey = dateKey(defaultActiveDate);
  const [internal, setInternal] = useState<VisitAvailability>(() => ({
    [initialKey]: [],
    ...defaultValue,
  }));
  const [activeKey, setActiveKey] = useState(
    () => Object.keys(defaultValue)[0] ?? initialKey,
  );
  const current = value ?? internal;
  const selectedDays = useMemo(() => Object.keys(current).sort(), [current]);

  function commit(next: VisitAvailability) {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  }

  function selectDate(date: Date) {
    const key = dateKey(date);
    setActiveKey(key);
    if (!(key in current)) commit({ ...current, [key]: [] });
  }

  // Takes the day out of the options: before, a day added by mistake could only be emptied, never removed.
  function removeDay() {
    const next = { ...current };
    delete next[activeKey];
    const rest = Object.keys(next).sort();
    setActiveKey(rest[0] ?? initialKey);
    commit(rest.length ? next : { [initialKey]: [] });
  }

  // The zone by its name in the person's language ("Brasilia Standard Time"), not the identifier.
  const zoneName = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, { timeZone: timezone, timeZoneName: "longGeneric" })
        .formatToParts(new Date(2027, 0, 1))
        .find((part) => part.type === "timeZoneName")?.value ?? timezone;
    } catch {
      return timezone;
    }
  }, [locale, timezone]);

  function selectTimes(times: string[]) {
    commit({ ...current, [activeKey]: times });
  }

  const timeOptions = allTimes.map((time) => ({
    value: time,
    label: time,
    disabled: unavailable[activeKey]?.includes(time),
  }));
  const chosenCount = selectedDays.filter((key) => current[key]?.length).length;

  return (
    <section
      className={cn(styles.root, className)}
      aria-label={m.label}
    >
      <div className={styles.main}>
        <fieldset disabled={disabled} className={styles.calendarWrap}>
          <h3>{m.chooseDays}</h3>
          <p>{m.chooseDaysHint}</p>
          <Calendar
            mode="single"
            value={fromKey(activeKey)}
            min={minDate}
            max={maxDate}
            onChange={(next) => selectDate(next as Date)}
            // Every chosen day shows how many times it has, so the choice reads at a glance on the calendar.
            dayInfo={(date) => {
              const count = current[dateKey(date)]?.length;
              return count ? { text: String(count), label: m.slots(count), tone: "positive" } : undefined;
            }}
          />
        </fieldset>

        <div className={styles.schedule}>
          <div className={styles.sectionHeading}>
            <div>
              <h3>{m.selectedDays}</h3>
              <p>{m.selectedDaysHint}</p>
            </div>
            <Badge tone="neutral">
              {m.days(selectedDays.length)}
            </Badge>
          </div>

          <ChoiceCardGroup
            mode="single"
            value={activeKey}
            onChange={(next) => setActiveKey(next as string)}
            label={m.editingDay}
            columns={Math.min(3, Math.max(1, selectedDays.length))}
            className={styles.days}
          >
            {selectedDays.map((key) => {
              const date = fromKey(key);
              return (
                <ChoiceCard
                  key={key}
                  disabled={disabled}
                  value={key}
                  title={new Intl.DateTimeFormat(locale, {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                  }).format(date)}
                  description={m.slots(current[key]?.length ?? 0)}
                />
              );
            })}
          </ChoiceCardGroup>

          <div className={styles.timesHeading}>
            <div>
              <h3>{m.times}</h3>
              <p>{m.timesHint}</p>
            </div>
            <Badge tone="info">{m.timezone(zoneName)}</Badge>
          </div>
          <ToggleGroup
            className={styles.times}
            label={m.timesOf(new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(fromKey(activeKey)))}
            options={timeOptions}
            value={current[activeKey] ?? []}
            onChange={selectTimes}
            disabled={disabled}
          />
          {selectedDays.length > 1 || current[activeKey]?.length ? (
            <Button className={styles.removeDay} variant="ghost" size="sm" disabled={disabled} onClick={removeDay}>
              {m.removeDay}
            </Button>
          ) : null}
        </div>
      </div>

      <aside className={styles.summary} aria-labelledby={summaryId}>
        <div className={styles.summaryHeading}>
          <div>
            <h3 id={summaryId}>{m.summary}</h3>
            <p>{m.summaryHint}</p>
          </div>
          <Badge tone={chosenCount ? "success" : "neutral"}>
            {m.withTime(chosenCount)}
          </Badge>
        </div>
        <div className={styles.summaryList}>
          {selectedDays.map((key) => {
            const ranges = groupVisitTimes(current[key] ?? []);
            return (
              <div key={key} className={styles.summaryDay}>
                <strong>
                  {new Intl.DateTimeFormat(locale, {
                    weekday: "long",
                    day: "2-digit",
                    month: "short",
                  }).format(fromKey(key))}
                </strong>
                <span>
                  {ranges.length ? ranges.join(" · ") : m.pickTimes}
                </span>
              </div>
            );
          })}
        </div>
      </aside>
    </section>
  );
}

export const SchedulePicker = VisitSchedulePicker;
export type SchedulePickerProps = VisitSchedulePickerProps;
