"use client";
import {
  AreaChart,
  AvatarGroup,
  Badge,
  Button,
  Card,
  PageHeader,
  Stat,
  Table,
} from "../index";
import { useEffect, useRef, useState } from "react";
import styles from "./blocks.module.css";
export interface DashboardProject {
  id: string;
  name: string;
  state: string;
  owner?: string;
  due?: string;
}
export const dashboardProjects: DashboardProject[] = [
  { id: "aurora", name: "Aurora project", state: "In progress", owner: "Ana Lima", due: "Jan 8" },
  { id: "horizonte", name: "Horizon project", state: "In review", owner: "Bruno Reis", due: "Jan 5" },
  { id: "origin", name: "Origin project", state: "Completed", owner: "Clara Dias", due: "Dec 18" },
  { id: "tide", name: "Tide project", state: "In progress", owner: "Clara Dias", due: "Jan 15" },
];
const monthDelta = "+1 this month";
const stateTone = (state: string) =>
  state === "Completed" ? "success" : state === "In review" ? "warn" : state === "In progress" ? "info" : "neutral";
export interface DashboardBlockProps {
  /** Hide the page title when a surrounding page already shows it. */
  showHeader?: boolean;
  /** Controlled list; without it the block keeps its own copy. */
  projects?: DashboardProject[];
  onProjectsChange?: (projects: DashboardProject[]) => void;
  /** A project the surrounding page just added: announced under the table, with the focus on its row. */
  added?: { id: string; name: string } | null;
}
export function DashboardBlock({
  showHeader = true,
  projects: controlled,
  onProjectsChange,
  added,
}: DashboardBlockProps = {}) {
  const [own, setOwn] = useState(dashboardProjects);
  const projects = controlled ?? own;
  const setProjects = (update: (rows: DashboardProject[]) => DashboardProject[]) => {
    const next = update(projects);
    if (!controlled) setOwn(next);
    onProjectsChange?.(next);
  };
  // The columns follow the width of the table, not of the window: next to a sidebar, a 768 px window
  // leaves the card about 400 px, and five columns hid the action behind the edge of the card.
  // Below 470 px owner and date move under the project name; below 320 px the state and the action
  // join them too, so nothing is left outside the card.
  const [narrow, setNarrow] = useState(false);
  const [tiny, setTiny] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = tableRef.current;
    if (!el) return;
    const sync = () => {
      const width = el.getBoundingClientRect().width;
      if (!width) return;
      setNarrow(width < 470);
      setTiny(width < 320);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const markDoneButton = (row: DashboardProject) =>
    row.state === "Completed" ? null : (
      <Button size="sm" variant="secondary" data-project={row.id} aria-label={`Mark done: ${row.name}`} onClick={() => markDone(row)}>
        Mark done
      </Button>
    );
  // Marking a project done says so and can be undone; the focus goes to Undo, not to the page.
  const [done, setDone] = useState<{ id: string; name: string; state: string } | null>(null);
  const [notice, setNotice] = useState("");
  const undoRef = useRef<HTMLButtonElement>(null);
  const [focusUndo, setFocusUndo] = useState(0);
  useEffect(() => {
    if (focusUndo) undoRef.current?.focus();
  }, [focusUndo]);
  // After Undo the button goes away: the focus returns to the row's Mark done, which comes back.
  const [focusRow, setFocusRow] = useState<string | null>(null);
  useEffect(() => {
    if (!focusRow) return;
    tableRef.current?.querySelector<HTMLElement>(`[data-project="${focusRow}"]`)?.focus();
    setFocusRow(null);
  }, [focusRow]);
  // A project created in the window shows up where it lands, so the person sees it without scrolling for it.
  // The window that created it gives the focus back to its button as it leaves, so the row waits for it.
  useEffect(() => {
    if (!added) return;
    setDone(null);
    setNotice(`${added.name} created.`);
    let frames = 0;
    let frame = 0;
    const wait = () => {
      if (document.querySelector("[role=dialog]") && frames++ < 90) frame = window.requestAnimationFrame(wait);
      else frame = window.requestAnimationFrame(() => setFocusRow(added.id));
    };
    frame = window.requestAnimationFrame(wait);
    return () => window.cancelAnimationFrame(frame);
  }, [added]);
  const markDone = (row: DashboardProject) => {
    setProjects((rows) => rows.map((item) => (item.id === row.id ? { ...item, state: "Completed" } : item)));
    setDone({ id: row.id, name: row.name, state: row.state });
    setNotice(`${row.name} marked done.`);
    setFocusUndo((n) => n + 1);
  };
  const undo = () => {
    if (!done) return;
    setProjects((rows) => rows.map((item) => (item.id === done.id ? { ...item, state: done.state } : item)));
    setNotice(`${done.name} is no longer marked done.`);
    setFocusRow(done.id);
    setDone(null);
  };
  return (
    <section className={styles.stack} aria-label="Projects dashboard">
      {showHeader && (
        <PageHeader
          title="Overview"
          lead="The team's projects, materials and activity."
        />
      )}
      <div className={styles.kpis}>
        <Card>
          <Stat label="Active projects" value={projects.filter((row) => row.state !== "Completed").length} delta={{ value: monthDelta, trend: "up" }} />
        </Card>
        <Card>
          <Stat label="In review" value={projects.filter((row) => row.state === "In review").length} description="Awaiting approval" />
        </Card>
        <Card>
          <Stat label="Completed" value={projects.filter((row) => row.state === "Completed").length} description="This quarter" />
        </Card>
      </div>
      <div className={styles.chartPanel}>
        <AreaChart
          title="Team deliveries"
          label="Deliveries completed per month"
          data={[15, 24, 28, 36, 31, 34]}
          xLabels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
        />
      </div>
      <Card className={styles.projects}>
        <div className={styles.projectsHeader}>
          <h3>Team projects</h3>
          <AvatarGroup
            items={[
              { name: "Ana Lima" },
              { name: "Bruno Reis" },
              { name: "Clara Dias" },
            ]}
          />
        </div>
        <div ref={tableRef} className={styles.projectsTable}>
        <Table
          caption="Team projects"
          rows={projects}
          rowKey={(row) => row.id}
          searchable
          columns={[
            {
              key: "name",
              header: "Project",
              sortable: true,
              cell: (row) =>
                narrow ? (
                  <span className={styles.projectCell}>
                    {row.name}
                    <span className={styles.projectMeta}>{`${row.owner ?? "No owner"} · ${row.due ?? "No date"}`}</span>
                    {tiny && (
                      <Badge tone={stateTone(row.state)} dot>
                        {row.state}
                      </Badge>
                    )}
                    {tiny && markDoneButton(row)}
                  </span>
                ) : (
                  row.name
                ),
            },
            ...(narrow
              ? []
              : [
                  {
                    key: "owner",
                    header: "Owner",
                    cell: (row: DashboardProject) => row.owner ?? "No owner",
                  },
                  {
                    key: "due",
                    header: "Delivery",
                    cell: (row: DashboardProject) => row.due ?? "No date",
                  },
                ]),
            ...(tiny
              ? []
              : [
                  {
                    key: "state",
                    header: "State",
                    cell: (row: DashboardProject) => (
                      <Badge tone={stateTone(row.state)} dot>
                        {row.state}
                      </Badge>
                    ),
                  },
                ]),
            ...(tiny
              ? []
              : [
                  {
                    key: "action",
                    header: "Action",
                    cell: (row: DashboardProject) => markDoneButton(row),
                  },
                ]),
          ]}
        />
        </div>
        <div className={styles.projectsNotice}>
          <p role="status">{notice}</p>
          {done && (
            <Button ref={undoRef} size="sm" variant="secondary" onClick={undo}>
              Undo
            </Button>
          )}
        </div>
      </Card>
    </section>
  );
}
