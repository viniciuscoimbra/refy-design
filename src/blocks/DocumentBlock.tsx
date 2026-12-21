"use client";
import { useEffect, useRef, useState } from "react";
import { AvatarGroup, Badge, Button, RichTextEditor, useLocale } from "../index";
import type { MentionOption, SlashMenuItem } from "../index";
import styles from "./DocumentBlock.module.css";

// Fixed date and zone, so "Edited Dec 18, 4:20 PM" reads the same in the preview and in its tests.
const EDITED_AT = "2026-12-18T16:20:00-03:00";
const TIME_ZONE = "America/Sao_Paulo";

const people: MentionOption[] = [
  { id: "ana", label: "Ana Souza", description: "Design" },
  { id: "bruno", label: "Bruno Lima", description: "Engineering" },
  { id: "clara", label: "Clara Reis", description: "Product" },
  { id: "diego", label: "Diego Martins", description: "Marketing" },
];

const blocks: SlashMenuItem[] = [
  { id: "text", label: "Text", description: "Plain paragraph", block: "paragraph", group: "Basic" },
  { id: "heading", label: "Heading", description: "Big section title", block: "heading", keywords: "title h2", group: "Basic" },
  { id: "subheading", label: "Subheading", description: "Smaller title", block: "subheading", keywords: "title h3", group: "Basic" },
  { id: "bullets", label: "Bulleted list", description: "List with dots", block: "bulletList", group: "Lists" },
  { id: "numbers", label: "Numbered list", description: "List with numbers", block: "orderedList", group: "Lists" },
  { id: "quote", label: "Quote", description: "Highlighted citation", block: "quote", group: "Other" },
  { id: "divider", label: "Divider", description: "Line between sections", block: "divider", group: "Other" },
];

// The document as clean HTML, one block per entry. Mentions are spans with the person's id.
const initial = [
  "<h2>Goal</h2>",
  "<p>Open the new reports page to every team on <strong>March 3</strong>, with a short tour on the first visit.</p>",
  "<h2>Owners</h2>",
  '<ul><li>Design review: <span data-mention-id="ana">@Ana Souza</span></li><li>Release and rollout: <span data-mention-id="bruno">@Bruno Lima</span></li></ul>',
  "<h2>Open questions</h2>",
  "<p>Should the old page stay available for a month after the launch?</p>",
].join("");

export function DocumentBlock() {
  const locale = useLocale();
  const [saving, setSaving] = useState(false);
  const [words, setWords] = useState(() => countWords(initial));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const edited = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: TIME_ZONE }).format(new Date(EDITED_AT));

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <p className={styles.path}>Product team · Plans</p>
        <div className={styles.barEnd}>
          <p className={styles.save} role="status">
            <Badge tone={saving ? "neutral" : "success"} dot>
              {saving ? "Saving…" : "Saved"}
            </Badge>
          </p>
          <AvatarGroup size="sm" max={3} items={people.map((person) => ({ name: person.label }))} />
          <Button size="sm" variant="secondary">
            Share
          </Button>
        </div>
      </header>

      <main className={styles.main}>
        <h1 className={styles.title}>Reports page launch</h1>
        <p className={styles.meta}>
          <span>{`Edited ${edited}`}</span>
          <span aria-hidden="true">·</span>
          <span>{words === 1 ? "1 word" : `${words} words`}</span>
        </p>
        <RichTextEditor
          className={styles.editor}
          label="Page content"
          defaultValue={initial}
          rows={12}
          mentionOptions={people}
          slashItems={blocks}
          placeholder="Type / for blocks or @ to mention someone"
          hint="Type / at the start of a line for a heading, list or quote, and @ to mention a teammate."
          onChange={(value) => {
            setWords(countWords(value.html));
            setSaving(true);
            clearTimeout(timer.current);
            // Stands in for the request that would store the document.
            timer.current = setTimeout(() => setSaving(false), 700);
          }}
        />
      </main>
    </div>
  );
}

/** Words in the document, from its HTML. */
function countWords(html: string) {
  const text = html.replace(/<[^>]+>/g, " ").trim();
  return text ? text.split(/\s+/).length : 0;
}
