"use client";
import { useEffect, useRef, useState } from "react";
import { Badge, Button, Drawer, EmptyState, FilterBar, Gantt, PageHeader, ProgressBar, Segmented, useLocale } from "../index";
import type { BadgeTone, FilterBarItem, GanttItem, GanttStatus } from "../index";
import styles from "./RoadmapBlock.module.css";

// A fictitious product team planning one quarter. Dates are fixed so the roadmap reads the same any day;
// today is December 29, 2026, so what is done ended before it and what is planned starts after it.
const QUARTER = { start: "2026-11-01", end: "2027-01-31" };
const TODAY = "2026-12-29";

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
  { id: "interviews", area: "design", label: "Customer interviews", owner: "Ana Lima", start: "2026-11-04", end: "2026-11-22", status: "done", progress: 100, goal: "Talk to 12 teams about how they plan their week." },
  { id: "onboarding-design", area: "design", label: "New onboarding flow", owner: "Bruno Reis", start: "2026-11-18", end: "2026-12-13", status: "done", progress: 100, dependsOn: ["interviews"], goal: "Get a new account to its first project in under five minutes." },
  { id: "design-system", area: "design", label: "Design system update", owner: "Clara Nunes", start: "2026-12-02", end: "2027-01-03", status: "at-risk", progress: 55, goal: "Move every screen to the new color and spacing tokens." },
  { id: "billing", area: "engineering", label: "Billing service", owner: "Diego Alves", start: "2026-11-11", end: "2027-01-08", status: "on-track", progress: 80, goal: "Charge by seat and send invoices without manual steps." },
  { id: "onboarding-build", area: "engineering", label: "Onboarding build", owner: "Eva Torres", start: "2026-12-09", end: "2027-01-10", status: "late", progress: 20, dependsOn: ["onboarding-design"], goal: "Ship the new onboarding flow behind a feature flag." },
  { id: "offline", area: "engineering", label: "Offline mode", owner: "Fábio Melo", start: "2026-12-23", end: "2027-01-24", status: "on-track", progress: 10, goal: "Let the mobile app keep working on a weak connection." },
  { id: "pricing", area: "growth", label: "Pricing page", owner: "Gabi Rocha", start: "2026-12-09", end: "2027-01-01", status: "on-track", progress: 90, dependsOn: ["billing"], goal: "Explain the three plans on one page, with a yearly discount." },
  { id: "beta", area: "growth", label: "Beta invites", owner: "Gabi Rocha", start: "2027-01-13", end: "2027-01-13", status: "planned", milestone: true, dependsOn: ["onboarding-build"], goal: "Open the new onboarding to the first 200 teams on the waitlist." },
  { id: "campaign", area: "growth", label: "Launch campaign", owner: "Helena Prado", start: "2027-01-06", end: "2027-01-29", status: "planned", progress: 0, dependsOn: ["pricing"], goal: "Email, blog post and webinar for the new plans." },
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
  // Inside the drawer the clicked link leaves with the old item and the focus fell to the page:
  // it goes to the drawer's title, which now names the item shown.
  const jump = (id: string) => {
    show(id);
    window.requestAnimationFrame(() => {
      const title = document.querySelector<HTMLElement>('[role="dialog"] h2');
      if (!title) return;
      title.tabIndex = -1;
      title.focus();
    });
  };
  // Below 600 px the chart showed one month of three with no sign of the rest: the plan becomes a list.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(max-width: 600px)");
    const sync = () => setNarrow(query.matches);
    sync();
    query.addEventListener?.("change", sync);
    return () => query.removeEventListener?.("change", sync);
  }, []);
  // Closing the drawer brings the focus back to the item it showed, not to its area. The drawer hands the
  // focus back as it leaves, so the item waits for it.
  const planRef = useRef<HTMLDivElement>(null);
  const [returnTo, setReturnTo] = useState<string | null>(null);
  useEffect(() => {
    if (!returnTo) return;
    let frames = 0;
    let frame = 0;
    const back = () => {
      if (document.querySelector("[role=dialog]") && frames++ < 90) {
        frame = window.requestAnimationFrame(back);
        return;
      }
      planRef.current?.querySelector<HTMLElement>(`[data-key="i:${returnTo}"], [data-item="${returnTo}"]`)?.focus();
      setReturnTo(null);
    };
    frame = window.requestAnimationFrame(back);
    return () => window.cancelAnimationFrame(frame);
  }, [returnTo]);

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
        eyebrow="Product team · roadmap"
        title="Quarter plan"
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
      ) : narrow ? (
        <div ref={planRef} className={styles.phonePlan}>
          {areas
            .filter((a) => shown.some((item) => item.area === a.id))
            .map((a) => (
              <section key={a.id} className={styles.phoneArea} aria-label={a.label}>
                <h2>{a.label}</h2>
                <ul>
                  {shown
                    .filter((item) => item.area === a.id)
                    .map((item) => (
                      <li key={item.id}>
                        <button type="button" className={styles.phoneItem} data-item={item.id} onClick={() => show(item.id)}>
                          <span className={styles.phoneItemHead}>
                            <strong>{item.label}</strong>
                            <Badge tone={statusTone[item.status]} dot>{statusLabel[item.status]}</Badge>
                          </span>
                          <span className={styles.muted}>
                            {`${range(item)} · ${item.owner}`}
                            {!item.milestone && item.progress != null ? ` · ${item.progress}%` : ""}
                          </span>
                          {!item.milestone && item.progress != null && (
                            <span className={styles.phoneBar} data-tone={item.status === "late" ? "critical" : item.status === "at-risk" ? "warn" : "primary"} aria-hidden="true">
                              <span style={{ inlineSize: `${item.progress}%` }} />
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
        </div>
      ) : (
        <div ref={planRef}>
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
        </div>
      )}
      <Drawer
        open={openId !== null}
        onOpenChange={(next) => {
          if (next) return;
          setOpenId(null);
          setReturnTo(shownId);
        }} title={open?.label} width={400}>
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
                        <Button variant="ghost" size="sm" onClick={() => jump(id)}>{other.label}</Button>
                        <Badge tone={statusTone[other.status]}>{statusLabel[other.status]}</Badge>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className={styles.muted}>It does not wait on any item.</p>
              )}
            </section>
            <section className={styles.links} aria-labelledby="roadmap-unblocks">
              <h3 id="roadmap-unblocks">Unblocks</h3>
              {blocks(open).length ? (
                <ul>
                  {blocks(open).map((other) => (
                    <li key={other.id}>
                      <Button variant="ghost" size="sm" onClick={() => jump(other.id)}>{other.label}</Button>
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
