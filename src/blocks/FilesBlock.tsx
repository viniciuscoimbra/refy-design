"use client";
import { useRef, useState } from "react";
import { Breadcrumb, BulkActionBar, Button, Checkbox, EmptyState, Table, TreeView } from "../index";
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
  modified: string;
  size: string;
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
    { id: "l1", name: "Launch plan.docx", kind: "doc", owner: "Ana Souza", modified: "Today, 09:12", size: "120 KB" },
    { id: "l2", name: "Press kit.pdf", kind: "pdf", owner: "Bruno Lima", modified: "Yesterday", size: "4.2 MB" },
    { id: "l3", name: "Budget.xlsx", kind: "sheet", owner: "Ana Souza", modified: "Dec 12", size: "86 KB" },
    { id: "l4", name: "Hero banner.png", kind: "image", owner: "Clara Reis", modified: "Dec 10", size: "2.1 MB" },
  ],
  rebrand: [
    { id: "r1", name: "Brand guide.fig", kind: "design", owner: "Clara Reis", modified: "Dec 15", size: "18 MB" },
    { id: "r2", name: "Logo files.zip", kind: "image", owner: "Clara Reis", modified: "Dec 11", size: "9.6 MB" },
    { id: "r3", name: "Naming research.docx", kind: "doc", owner: "Bruno Lima", modified: "Nov 30", size: "64 KB" },
  ],
  finance: [
    { id: "f1", name: "Invoices 2026.xlsx", kind: "sheet", owner: "Ana Souza", modified: "Today, 08:40", size: "640 KB" },
    { id: "f2", name: "Q4 report.pdf", kind: "pdf", owner: "Ana Souza", modified: "Dec 14", size: "2.4 MB" },
    { id: "f3", name: "Taxes.pdf", kind: "pdf", owner: "Bruno Lima", modified: "Dec 02", size: "1.1 MB" },
    { id: "f4", name: "Payroll.xlsx", kind: "sheet", owner: "Ana Souza", modified: "Nov 28", size: "210 KB" },
  ],
  photos: [
    { id: "p1", name: "Team offsite.jpg", kind: "image", owner: "Bruno Lima", modified: "Dec 09", size: "4.1 MB" },
    { id: "p2", name: "Office.jpg", kind: "image", owner: "Clara Reis", modified: "Nov 21", size: "3.3 MB" },
    { id: "p3", name: "Product shots.zip", kind: "image", owner: "Clara Reis", modified: "Nov 18", size: "48 MB" },
  ],
  shared: [
    { id: "s1", name: "Contract draft.pdf", kind: "pdf", owner: "Legal team", modified: "Dec 16", size: "380 KB" },
    { id: "s2", name: "Roadmap 2027.docx", kind: "doc", owner: "Diego Alves", modified: "Dec 13", size: "92 KB" },
  ],
};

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

export function FilesBlock() {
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
    setNotice("");
  };
  const act = (action: string) => {
    const count = selected.length;
    const noun = count === 1 ? "file" : "files";
    if (action === "delete") {
      setFiles((map) => ({ ...map, [folder]: rows.filter((row) => !selected.includes(row.id)) }));
      setNotice(`${count} ${noun} moved to the trash.`);
    } else {
      const verb = { download: "Downloading", move: "Ready to move", share: "Sharing" }[action] ?? action;
      setNotice(`${verb} ${count} ${noun}. In this demo nothing leaves the page.`);
    }
    setSelected([]);
  };
  return (
    <div className={styles.page}>
      <aside className={styles.side}>
        <Button variant="primary" block leadingIcon={uploadIcon}>New upload</Button>
        <TreeView
          label="Folders"
          items={folders}
          defaultExpanded={["drive", "projects"]}
          selected={folder}
          onSelect={open}
        />
        <p className={styles.quota}>
          <span>6.4 GB of 15 GB used</span>
          <span className={styles.bar}><span style={{ width: "43%" }} /></span>
        </p>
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
        <p className={styles.notice} role="status">{notice}</p>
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
                  header: <Checkbox aria-label="Select all files" checked={all} onChange={() => setSelected(all ? [] : rows.map((row) => row.id))} />,
                  cell: (row) => <Checkbox aria-label={`Select ${row.name}`} checked={selected.includes(row.id)} onChange={() => toggle(row.id)} />,
                },
                {
                  key: "name",
                  header: "Name",
                  sortable: true,
                  sortValue: (row) => row.name,
                  cell: (row) => (
                    <span className={styles.name}>
                      <span className={styles.kind} data-kind={row.kind} aria-hidden="true">{kindLabel[row.kind].slice(0, 1)}</span>
                      {row.name}
                    </span>
                  ),
                },
                { key: "owner", header: "Owner", cell: (row) => row.owner },
                { key: "modified", header: "Modified", cell: (row) => row.modified },
                { key: "size", header: "Size", align: "num", cell: (row) => row.size },
              ]}
            />
          )}
        </div>
      </main>
    </div>
  );
}
