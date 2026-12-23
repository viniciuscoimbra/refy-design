"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import { Badge } from "../Badge";
import { Button } from "../Button";
import { Callout } from "../Callout";
import { IconButton } from "../IconButton";
import { ProgressBar } from "../ProgressBar";
import { cn } from "../../lib/cn";
import styles from "./FileUpload.module.css";

import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export type FileUploadState = "idle" | "uploading" | "success" | "error";

export interface FileUploadProps {
  files?: File[];
  defaultFiles?: File[];
  onFilesChange?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  /** Largest size per file, in bytes. Default 10 MB. */
  maxSize?: number;
  /** With `multiple`, how many files the list accepts in total. Over it, nothing is added and the error states the limit; at the limit, the drop area hides. */
  maxFiles?: number;
  state?: FileUploadState;
  /** Overall progress from 0 to 100 during `uploading`; without it the bar is indeterminate. */
  progress?: number;
  /** Progress of each file, 0 to 100, in list order, during `uploading`. Each row shows its own bar; `undefined` at a position leaves that file's bar indeterminate. Without it, every row shows `progress`. */
  fileProgress?: (number | undefined)[];
  errorMessage?: string;
  disabled?: boolean;
  label?: string;
  hint?: string;
  className?: string;
}

const uploadIcon = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4m0 0L7 9m5-5 5 5M5 15v4h14v-4" /></svg>;
const removeIcon = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>;
const documentIcon = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6V3Z" /><path d="M14 3v5h5M9 12h6M9 16h6" /></svg>;
const genericFileIcon = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6V3Z" /><path d="M14 3v5h5" /></svg>;

function fileType(file: File, fallback: string) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const label = extension ? extension.toUpperCase() : fallback;
  if (["doc", "docx", "odt", "pdf"].includes(extension)) return { kind: "document", label, icon: documentIcon };
  return { kind: "file", label, icon: genericFileIcon };
}

/** Upload sobre input nativo; seleção, drag/drop e remoção mantêm o File[] no consumidor. */
export function FileUpload({
  files,
  defaultFiles = [],
  onFilesChange,
  accept,
  multiple = false,
  maxSize = 10 * 1024 * 1024,
  maxFiles,
  state = "idle",
  progress: progressProp,
  fileProgress,
  errorMessage,
  disabled = false,
  label: labelProp,
  hint: hintProp,
  className,
}: FileUploadProps) {
  const m = useComponentMessages("fileUpload", enMessages.fileUpload);
  const locale = useLocale();
  const label = labelProp ?? m.label;
  const hint = hintProp ?? m.hint;
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [internal, setInternal] = useState(defaultFiles);
  const [validationError, setValidationError] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const current = files ?? internal;
  const busy = state === "uploading";
  const full = multiple && maxFiles !== undefined && current.length >= maxFiles;
  // Com progresso por arquivo e sem progresso geral, o status usa a média dos que já têm número.
  const known = fileProgress?.filter((value): value is number => typeof value === "number") ?? [];
  const progress = progressProp ?? (fileProgress && known.length === current.length && known.length ? known.reduce((a, b) => a + b, 0) / known.length : undefined);

  useEffect(() => {
    const next: Record<string, string> = {};
    current.forEach((file) => {
      if (file.type.startsWith("image/")) next[`${file.name}-${file.lastModified}`] = URL.createObjectURL(file);
    });
    setPreviews(next);
    return () => Object.values(next).forEach(URL.revokeObjectURL);
  }, [current]);

  function commit(next: File[]) {
    if (files === undefined) setInternal(next);
    onFilesChange?.(next);
  }

  function validate(incoming: File[]) {
    const oversized = incoming.find((file) => file.size > maxSize);
    if (oversized) {
      setValidationError(m.tooLarge(oversized.name, (maxSize / 1024 / 1024).toLocaleString(locale)));
      return;
    }
    if (multiple && maxFiles !== undefined && current.length + incoming.length > maxFiles) {
      setValidationError(m.tooMany(maxFiles));
      return;
    }
    setValidationError(undefined);
    commit(multiple ? [...current, ...incoming] : incoming.slice(0, 1));
  }

  function handleInput(event: ChangeEvent<HTMLInputElement>) {
    validate(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!disabled && !busy) validate(Array.from(event.dataTransfer.files));
  }

  function remove(index: number) {
    commit(current.filter((_, fileIndex) => fileIndex !== index));
  }

  const shownError = errorMessage ?? validationError;

  return (
    <section className={cn(styles.root, className)} aria-label={label} aria-busy={busy || undefined}>
      <input ref={inputRef} id={inputId} className={styles.input} type="file" aria-label={label} accept={accept} multiple={multiple} disabled={disabled || busy} onChange={handleInput} />
      {((multiple && !full) || current.length === 0) && (
        <div
          className={cn(styles.dropzone, dragging && styles.dragging, disabled && styles.disabled)}
          onDragEnter={(event) => { event.preventDefault(); if (!disabled && !busy) setDragging(true); }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <div className={styles.icon}>{uploadIcon}</div>
          <div className={styles.copy}>
            <strong>{label}</strong>
            <span>{hint}</span>
          </div>
          <Button variant="secondary" disabled={disabled || busy} onClick={() => inputRef.current?.click()}>{m.choose(Boolean(multiple))}</Button>
        </div>
      )}

      {shownError && <Callout tone="danger" role="alert" title={m.notAdded}>{shownError}</Callout>}

      {current.length > 0 && (
        <ul className={styles.files} aria-label={m.selectedList}>
          {current.map((file, index) => {
            const preview = previews[`${file.name}-${file.lastModified}`];
            const type = fileType(file, m.fileType);
            return (
              <li key={`${file.name}-${file.lastModified}-${index}`} className={styles.file}>
                <div className={styles.preview} data-kind={type.kind} aria-hidden="true">
                  {preview
                    ? <><img src={preview} alt="" /><span className={styles.previewExtension}>{type.label}</span></>
                    : <><span className={styles.fileTypeIcon}>{type.icon}</span><span className={styles.fileTypeLabel}>{type.label}</span></>}
                </div>
                <div className={styles.fileCopy}>
                  <strong>{file.name}</strong>
                  <span>{(file.size / 1024).toLocaleString(locale, { maximumFractionDigits: 1 })} KB</span>
                  {busy && (() => {
                    const value = fileProgress ? fileProgress[index] : progress;
                    return <ProgressBar value={value} indeterminate={value === undefined} size="sm" aria-label={m.uploadOf(file.name)} />;
                  })()}
                </div>
                <div className={styles.fileActions}>
                  {state === "success" && <Badge tone="success">{m.sent}</Badge>}
                  <IconButton aria-label={m.remove(file.name)} icon={removeIcon} size="sm" disabled={busy || disabled} onClick={() => remove(index)} />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <span className={styles.status} role="status" aria-live="polite">
        {busy
          ? progress === undefined
            ? m.sending(current.length)
            : m.sendingProgress(current.length, Math.round(progress))
          : state === "success"
            ? m.done
            : m.selected(current.length)}
      </span>
    </section>
  );
}
