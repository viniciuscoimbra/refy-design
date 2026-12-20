"use client";
import { useState } from "react";
import { Badge, Button, Drawer, EmptyState, FilterBar, Gantt, PageHeader, ProgressBar, Segmented, useLocale } from "../index";
import type { BadgeTone, FilterBarItem, GanttItem, GanttStatus } from "../index";
import styles from "./RoadmapBlock.module.css";

// A fictitious product team planning one quarter. Dates are fixed so the roadmap reads the same any day.
const QUARTER = { start: "2027-01-01", end: "2027-03-31" };
const TODAY = "2027-02-17";

interface Area {
  id: string;
  label: string;
}
const areas: Area[] = [
  { id: "design", label: "Design" },
  { id: "engineering", label: "Engineering" },
  { id: "growth", label: "Growth" },
];

interface RoadmapItem {
  id: string;
  /** Id of the area, used by the filter. */
  area: string;
  label: string;
  owner: string;
  start: string;
  end: string;
  status: GanttStatus;
  progress?: number;
  milestone?: boolean;
  dependsOn?: string[];
  goal: string;
}

const roadmap: RoadmapItem[] = [
  { id: "interviews", area: "design", label: "Customer interviews", owner: "Ana Lima", start: "2027-01-04", end: "2027-01-22", status: "done", progress: 100, goal: "Talk to 12 teams about how they plan their week." },
  { id: "onboarding-design", area: "design", label: "New onboarding flow", owner: "Bruno Reis", start: "2027-01-18", end: "2027-02-12", status: "done", progress: 100, dependsOn: ["interviews"], goal: "Get a new account to its first project in under five minutes." },
  { id: "design-system", area: "design", label: "Design system update", owner: "Clara Nunes", start: "2027-02-01", end: "2027-03-05", status: "at-risk", progress: 55, goal: "Move every screen to the new color and spacing tokens." },
  { id: "billing", area: "engineering", label: "Billing service", owner: "Diego Alves", start: "2027-01-11", end: "2027-02-26", status: "on-track", progress: 70, goal: "Charge by seat and send invoices without manual steps." },
  { id: "onboarding-build", area: "engineering", label: "Onboarding build", owner: "Eva Torres", start: "2027-02-08", end: "2027-03-12", status: "late", progress: 20, dependsOn: ["onboarding-design"], goal: "Ship the new onboarding flow behind a feature flag." },
  { id: "offline", area: "engineering", label: "Offline mode", owner: "Fábio Melo", start: "2027-02-22", end: "2027-03-26", status: "planned", progress: 0, goal: "Let the mobile app keep working on a weak connection." },
  { id: "pricing", area: "growth", label: "Pricing page", owner: "Gabi Rocha", start: "2027-02-08", end: "2027-03-03", status: "on-track", progress: 60, dependsOn: ["billing"], goal: "Explain the three plans on one page, with a yearly discount." },
  { id: "beta", area: "growth", label: "Beta invites", owner: "Gabi Rocha", start: "2027-03-15", end: "2027-03-15", status: "planned", milestone: true, dependsOn: ["onboarding-build"], goal: "Open the new onboarding to the first 200 teams on the waitlist." },
  { id: "campaign", area: "growth", label: "Launch campaign", owner: "Helena Prado", start: "2027-03-08", end: "2027-03-31", status: "planned", progress: 0, dependsOn: ["pricing"], goal: "Email, blog post and webinar for the new plans." },
];

const statusLabel: Record<GanttStatus, string> = {
  planned: "Planned",
  "on-track": "On track",
  "at-risk": "At risk",
  late: "Late",
  done: "Done",
};
const statusTone: Record<GanttStatus, BadgeTone> = { planned: "neutral", "on-track": "info", "at-risk": "warn", late: "danger", done: "success" };
const statusOrder: GanttStatus[] = ["on-track", "at-risk", "late", "planned", "done"];

const areaLabel = (id: string) => areas.find((area) => area.id === id)?.label ?? id;
const byId = new Map(roadmap.map((item) => [item.id, item]));
// "YYYY-MM-DD" as local midnight, so the day does not move with the time zone.
const day = (value: string) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export function RoadmapBlock() {
  const locale = useLocale();
  const dates = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  const longDate = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" });
  const [area, setArea] = useState("all");
  const [statuses, setStatuses] = useState<GanttStatus[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  // The last item shown stays in the drawer while it slides out, so the panel never goes blank.
  const [shownId, setShownId] = useState<string | null>(null);
  const show = (id: string) => {
    setOpenId(id);
    setShownId(id);
  };

  const shown = roadmap.filter((item) => (area === "all" || item.area === area) && (statuses.length === 0 || statuses.includes(item.status)));
  const attention = shown.filter((item) => item.status === "at-risk" || item.status === "late").length;
  const items: GanttItem[] = shown.map((item) => ({
    id: item.id,
    label: item.label,
    start: item.start,
    end: item.end,
    group: areaLabel(item.area),
    owner: item.owner,
    status: item.status,
    progress: item.progress,
    milestone: item.milestone,
    dependsOn: item.dependsOn,
  }));
  const open = shownId ? byId.get(shownId) ?? null : null;

  const toggle = (id: string) =>
    setStatuses((list) => (list.includes(id as GanttStatus) ? list.filter((s) => s !== id) : [...list, id as GanttStatus]));
  const clear = () => {
    setArea("all");
    setStatuses([]);
  };
  const filters: FilterBarItem[] = statusOrder.map((status) => ({ id: status, label: statusLabel[status], active: statuses.includes(status) }));
  const range = (item: RoadmapItem) => (item.milestone ? longDate.format(day(item.end)) : `${dates.format(day(item.start))} – ${dates.format(day(item.end))}`);
  const blocks = (item: RoadmapItem) => roadmap.filter((other) => other.dependsOn?.includes(item.id));

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Product team · first quarter"
        title="Roadmap"
        lead={`Updated ${longDate.format(day(TODAY))}. Open an item to see its owner, progress and what it waits on.`}
      />
      <div className={styles.filters}>
        <Segmented
          label="Area"
          value={area}
          onChange={setArea}
          options={[{ value: "all", label: "All" }, ...areas.map((a) => ({ value: a.id, label: a.label }))]}
        />
        <FilterBar label="Filter by status" filters={filters} onToggle={toggle} onClear={statuses.length || area !== "all" ? clear : undefined} />
      </div>
      <p className={styles.count} aria-live="polite">
        {shown.length === 1 ? "1 item" : `${shown.length} items`}
        {" · "}
        {attention === 1 ? "1 needs attention" : `${attention} need attention`}
      </p>
      {shown.length === 0 ? (
        <EmptyState
          title="No items match these filters"
          message="Try another area or turn off a status."
          action={<Button variant="secondary" onClick={clear}>Clear filters</Button>}
        />
      ) : (
        <Gantt
          className={styles.gantt}
          items={items}
          range={QUARTER}
          today={TODAY}
          scale="month"
          label="Product roadmap"
          onItemClick={(item) => show(item.id)}
          selectedId={openId ?? undefined}
        />
      )}
      <Drawer open={openId !== null} onOpenChange={(next) => !next && setOpenId(null)} title={open?.label} width={400}>
        {open && (
          <div className={styles.detail}>
            <div className={styles.badges}>
              <Badge tone={statusTone[open.status]} dot>{statusLabel[open.status]}</Badge>
              <Badge tone="neutral">{areaLabel(open.area)}</Badge>
            </div>
            <p className={styles.goal}>{open.goal}</p>
            <dl className={styles.facts}>
              <div>
                <dt>Owner</dt>
                <dd>{open.owner}</dd>
              </div>
              <div>
                <dt>{open.milestone ? "Date" : "Dates"}</dt>
                <dd>{range(open)}</dd>
              </div>
              {!open.milestone && open.progress != null && (
                <div className={styles.progress}>
                  <dt id="roadmap-progress">Progress</dt>
                  <dd>
                    <ProgressBar value={open.progress} tone={open.status === "late" || open.status === "at-risk" ? "warn" : "primary"} aria-labelledby="roadmap-progress" />
                    <span>{new Intl.NumberFormat(locale, { style: "percent" }).format(open.progress / 100)}</span>
                  </dd>
                </div>
              )}
            </dl>
            <section className={styles.links} aria-labelledby="roadmap-waits">
              <h3 id="roadmap-waits">Waits on</h3>
              {open.dependsOn?.length ? (
                <ul>
                  {open.dependsOn.map((id) => {
                    const other = byId.get(id)!;
                    return (
                      <li key={id}>
                        <Button variant="ghost" size="sm" onClick={() => show(id)}>{other.label}</Button>
                        <Badge tone={statusTone[other.status]}>{statusLabel[other.status]}</Badge>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className={styles.muted}>Nothing. It can start any time.</p>
              )}
            </section>
            <section className={styles.links} aria-labelledby="roadmap-unblocks">
              <h3 id="roadmap-unblocks">Unblocks</h3>
              {blocks(open).length ? (
                <ul>
                  {blocks(open).map((other) => (
                    <li key={other.id}>
                      <Button variant="ghost" size="sm" onClick={() => show(other.id)}>{other.label}</Button>
                      <Badge tone={statusTone[other.status]}>{statusLabel[other.status]}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.muted}>No other item waits on this one.</p>
              )}
            </section>
          </div>
        )}
      </Drawer>
    </div>
  );
}
