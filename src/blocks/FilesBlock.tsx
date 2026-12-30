"use client";
import { useEffect, useRef, useState } from "react";
import { Breadcrumb, BulkActionBar, Button, Checkbox, EmptyState, Table, TreeView, useLocale } from "../index";
import type { TreeNode } from "../index";
import styles from "./FilesBlock.module.css";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);
const uploadIcon = icon("M12 16V4M7 9l5-5 5 5M4 20h16");
const downloadIcon = icon("M12 4v12M7 11l5 5 5-5M4 20h16");
const moveIcon = icon("M3 7h6l2 2h10v10H3zM12 13h5M15 11l2 2-2 2");
const shareIcon = icon("M16 6l-8 5 8 5M18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z");
const trashIcon = icon("M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13");

interface FileRow {
  id: string;
  name: string;
  kind: "pdf" | "sheet" | "doc" | "image" | "design";
  owner: string;
  /** "Today, 09:12" and "Yesterday" are shown as written; an ISO date is formatted in the page locale. */
  modified: string;
  /** Size in kilobytes, formatted in the page locale. */
  size: number;
}

const folders: TreeNode[] = [
  {
    id: "drive",
    label: "My files",
    children: [
      {
        id: "projects",
        label: "Projects",
        children: [
          { id: "launch", label: "Spring launch", meta: "4" },
          { id: "rebrand", label: "Rebrand", meta: "3" },
        ],
      },
      { id: "finance", label: "Finance", meta: "4" },
      { id: "photos", label: "Photos", meta: "3" },
    ],
  },
  { id: "shared", label: "Shared with me", meta: "2" },
];

const initialFiles: Record<string, FileRow[]> = {
  launch: [
    { id: "l1", name: "Launch plan.docx", kind: "doc", owner: "Ana Souza", modified: "Today, 09:12", size: 120 },
    { id: "l2", name: "Press kit.pdf", kind: "pdf", owner: "Bruno Lima", modified: "Yesterday", size: 4200 },
    { id: "l3", name: "Budget.xlsx", kind: "sheet", owner: "Ana Souza", modified: "2026-12-12", size: 86 },
    { id: "l4", name: "Hero banner.png", kind: "image", owner: "Clara Reis", modified: "2026-12-10", size: 2100 },
  ],
  rebrand: [
    { id: "r1", name: "Brand guide.fig", kind: "design", owner: "Clara Reis", modified: "2026-12-15", size: 18000 },
    { id: "r2", name: "Logo files.zip", kind: "image", owner: "Clara Reis", modified: "2026-12-11", size: 9600 },
    { id: "r3", name: "Naming research.docx", kind: "doc", owner: "Bruno Lima", modified: "2026-11-30", size: 64 },
  ],
  finance: [
    { id: "f1", name: "Invoices 2026.xlsx", kind: "sheet", owner: "Ana Souza", modified: "Today, 08:40", size: 640 },
    { id: "f2", name: "Q4 report.pdf", kind: "pdf", owner: "Ana Souza", modified: "2026-12-14", size: 2400 },
    { id: "f3", name: "Taxes.pdf", kind: "pdf", owner: "Bruno Lima", modified: "2026-12-02", size: 1100 },
    { id: "f4", name: "Payroll.xlsx", kind: "sheet", owner: "Ana Souza", modified: "2026-11-28", size: 210 },
  ],
  photos: [
    { id: "p1", name: "Team offsite.jpg", kind: "image", owner: "Bruno Lima", modified: "2026-12-09", size: 4100 },
    { id: "p2", name: "Office.jpg", kind: "image", owner: "Clara Reis", modified: "2026-11-21", size: 3300 },
    { id: "p3", name: "Product shots.zip", kind: "image", owner: "Clara Reis", modified: "2026-11-18", size: 48000 },
  ],
  shared: [
    { id: "s1", name: "Contract draft.pdf", kind: "pdf", owner: "Legal team", modified: "2026-12-16", size: 380 },
    { id: "s2", name: "Roadmap 2027.docx", kind: "doc", owner: "Diego Alves", modified: "2026-12-13", size: 92 },
  ],
};

// Fixed dates keep the demo stable; Intl writes them the way the page's language does ("Dec 12", "12 de dez.").
const formatModified = (value: string, locale: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`))
    : value;
const formatSize = (kilobytes: number, locale: string) =>
  new Intl.NumberFormat(locale, {
    style: "unit",
    unit: kilobytes < 1000 ? "kilobyte" : "megabyte",
    unitDisplay: "short",
    maximumFractionDigits: 1,
  }).format(kilobytes < 1000 ? kilobytes : kilobytes / 1000);

const kindLabel: Record<FileRow["kind"], string> = { pdf: "PDF", sheet: "Sheet", doc: "Doc", image: "Image", design: "Design" };
const folderPath = (id: string): string[] => {
  const walk = (nodes: TreeNode[], trail: string[]): string[] | null => {
    for (const node of nodes) {
      const next = [...trail, node.label];
      if (node.id === id) return next;
      const found = node.children && walk(node.children, next);
      if (found) return found;
    }
    return null;
  };
  return walk(folders, []) ?? [];
};

const kindOf = (name: string): FileRow["kind"] => {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return "pdf";
  if (["xls", "xlsx", "csv", "numbers"].includes(ext)) return "sheet";
  if (["png", "jpg", "jpeg", "gif", "webp", "heic", "zip"].includes(ext)) return "image";
  if (["fig", "sketch", "psd"].includes(ext)) return "design";
  return "doc";
};

export function FilesBlock() {
  const locale = useLocale();
  // Below 760 px each file is one list line (name, then owner, date and size) and the folders fold
  // into a picker: the table cut the size column and the tree pushed the files to the lower half.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(max-width: 760px)");
    const sync = () => setNarrow(query.matches);
    sync();
    query.addEventListener?.("change", sync);
    return () => query.removeEventListener?.("change", sync);
  }, []);
  const picker = useRef<HTMLInputElement>(null);
  // Delete can be undone for 8 s: it used to remove the files with no way back.
  const [trash, setTrash] = useState<{ folder: string; rows: FileRow[] } | null>(null);
  // Undo stays until the next action (another action, an upload or another folder): a fixed 8 s took
  // it away from someone still reading the notice or moving to the button.
  const undoRef = useRef<HTMLButtonElement>(null);
  const [trashFocus, setTrashFocus] = useState(0);
  useEffect(() => {
    if (trashFocus) undoRef.current?.focus();
  }, [trashFocus]);
  const [folder, setFolder] = useState("launch");
  const [files, setFiles] = useState(initialFiles);
  const [selected, setSelected] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const tableRef = useRef<HTMLDivElement>(null);
  const rows = files[folder] ?? [];
  const path = folderPath(folder);
  const all = rows.length > 0 && selected.length === rows.length;
  const toggle = (id: string) => setSelected((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const open = (id: string) => {
    if (!files[id]) return;
    setFolder(id);
    setSelected([]);
    setTrash(null);
    const name = folderPath(id).slice(-1)[0];
    const count = files[id].length;
    setNotice(`${name}, ${count === 1 ? "1 file" : `${count} files`}`);
  };
  const upload = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const added: FileRow[] = Array.from(list).map((file, index) => ({
      id: `u${Date.now()}-${index}`,
      name: file.name,
      kind: kindOf(file.name),
      owner: "You",
      modified: "Just now",
      size: Math.max(1, Math.round(file.size / 1000)),
    }));
    setFiles((map) => ({ ...map, [folder]: [...added, ...(map[folder] ?? [])] }));
    setTrash(null);
    setNotice(added.length === 1 ? `${added[0].name} uploaded.` : `${added.length} files uploaded.`);
    if (picker.current) picker.current.value = "";
  };
  const undoDelete = () => {
    if (!trash) return;
    setFiles((map) => ({ ...map, [trash.folder]: [...trash.rows, ...(map[trash.folder] ?? [])] }));
    setNotice(trash.rows.length === 1 ? "1 file restored." : `${trash.rows.length} files restored.`);
    setTrash(null);
    tableRef.current?.focus();
  };
  const act = (action: string) => {
    const count = selected.length;
    const one = count === 1;
    setTrash(null);
    if (action === "delete") {
      setFiles((map) => ({ ...map, [folder]: rows.filter((row) => !selected.includes(row.id)) }));
      setTrash({ folder, rows: rows.filter((row) => selected.includes(row.id)) });
      setTrashFocus((n) => n + 1);
      setNotice(one ? "1 file moved to the trash. Undo is available." : `${count} files moved to the trash. Undo is available.`);
    } else if (action === "download") {
      setNotice(one ? "Downloading 1 file." : `Downloading ${count} files.`);
    } else if (action === "move") {
      setNotice(one ? "Ready to move 1 file." : `Ready to move ${count} files.`);
    } else {
      setNotice(one ? "Sharing 1 file." : `Sharing ${count} files.`);
    }
    setSelected([]);
  };
  return (
    <div className={styles.page}>
      <aside className={styles.side}>
        <Button variant="primary" block leadingIcon={uploadIcon} onClick={() => picker.current?.click()}>New upload</Button>
        <input ref={picker} type="file" multiple hidden onChange={(event) => upload(event.currentTarget.files)} />
        {narrow ? (
          <details className={styles.folders}>
            <summary>{`Folder: ${path[path.length - 1]}`}</summary>
            <TreeView label="Folders" items={folders} defaultExpanded={["drive", "projects"]} selected={folder} onSelect={open} />
          </details>
        ) : (
          <TreeView label="Folders" items={folders} defaultExpanded={["drive", "projects"]} selected={folder} onSelect={open} />
        )}
        {!narrow && (
          <p className={styles.quota}>
            <span>6.4 GB of 15 GB used</span>
            <span className={styles.bar}><span style={{ width: "43%" }} /></span>
          </p>
        )}
      </aside>
      <main className={styles.main}>
        <header className={styles.head}>
          <Breadcrumb items={path.map((label) => ({ label }))} />
          <h1>{path[path.length - 1]}</h1>
        </header>
        <BulkActionBar
          count={selected.length}
          total={rows.length}
          onSelectAll={() => setSelected(rows.map((row) => row.id))}
          onClear={() => setSelected([])}
          onAction={act}
          maxVisible={4}
          returnFocusRef={tableRef}
          actions={[
            { id: "download", label: "Download", icon: downloadIcon },
            { id: "move", label: "Move", icon: moveIcon },
            { id: "share", label: "Share", icon: shareIcon },
            { id: "delete", label: "Delete", icon: trashIcon, tone: "danger" },
          ]}
        />
        <div className={styles.noticeRow}>
          <p className={styles.notice} role="status">{notice}</p>
          {trash && (
            <Button ref={undoRef} variant="secondary" className={styles.undo} onClick={undoDelete}>
              Undo
            </Button>
          )}
        </div>
        <div ref={tableRef} tabIndex={-1} className={styles.table}>
          {rows.length === 0 ? (
            <EmptyState title="This folder is empty" message="Files you upload here show up in this list." />
          ) : (
            <Table
              caption={`Files in ${path[path.length - 1]}`}
              rowKey={(row) => row.id}
              rows={rows}
              columns={[
                {
                  key: "pick",
                  width: "44px",
                  header: <Checkbox className={styles.pick} aria-label="Select all files" checked={all} onChange={() => setSelected(all ? [] : rows.map((row) => row.id))} />,
                  cell: (row) => <Checkbox className={styles.pick} aria-label={`Select ${row.name}`} checked={selected.includes(row.id)} onChange={() => toggle(row.id)} />,
                },
                {
                  key: "name",
                  header: "Name",
                  sortable: true,
                  sortValue: (row) => row.name,
                  cell: (row) => (
                    <span className={styles.name}>
                      <span className={styles.kind} data-kind={row.kind} aria-hidden="true">{kindLabel[row.kind].slice(0, 1)}</span>
                      <span className={styles.nameText}>
                        {row.name}
                        {narrow && <span className={styles.meta}>{`${row.owner} · ${formatModified(row.modified, locale)} · ${formatSize(row.size, locale)}`}</span>}
                      </span>
                    </span>
                  ),
                },
                ...(narrow
                  ? []
                  : [
                      { key: "owner", header: "Owner", cell: (row: FileRow) => row.owner },
                      { key: "modified", header: "Modified", cell: (row: FileRow) => formatModified(row.modified, locale) },
                      { key: "size", header: "Size", align: "num" as const, cell: (row: FileRow) => formatSize(row.size, locale) },
                    ]),
              ]}
            />
          )}
        </div>
      </main>
    </div>
  );
}
