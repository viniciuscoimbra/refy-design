"use client";
import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import type { FormEvent, HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import type { CommentAuthor, CommentThreadCoreProps, ThreadComment } from "../../contracts/comment-thread";
import type { MentionOption, MentionRef } from "../../contracts/mentions";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { AlertDialog } from "../AlertDialog";
import { Avatar } from "../Avatar";
import { Badge } from "../Badge";
import { Button } from "../Button";
import { Mentions } from "../Mentions";
import { Reactions } from "../Reactions";
import { Skeleton } from "../Skeleton";
import { relativeTime } from "./relativeTime";
import styles from "./CommentThread.module.css";

export type { CommentAuthor, ThreadComment };

/** Props for the CommentThread component. */
export interface CommentThreadProps extends CommentThreadCoreProps, Omit<HTMLAttributes<HTMLElement>, "children"> {}

type Draft = { text: string; mentions: MentionRef[] };
type Focus = { kind: "new"; parentId: string | null; known: Set<string> } | { kind: "comment"; id: string } | { kind: "section" };
const empty: Draft = { text: "", mentions: [] };

const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
};
const allIds = (comments: ThreadComment[]) => new Set(comments.flatMap((c) => [c.id, ...(c.replies ?? []).map((r) => r.id)]));
// O AlertDialog devolve o foco quando termina de sair; o foco pedido antes disso voltaria para ele.
const focusAfterDialogs = (target: () => HTMLElement | null | undefined, frames = 90) => {
  const step = (left: number) => {
    if (left > 0 && document.querySelector('[role="alertdialog"]')) {
      requestAnimationFrame(() => step(left - 1));
      return;
    }
    target()?.focus();
  };
  step(frames);
};
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Texto do comentário com as @menções conhecidas destacadas. */
function Body({ text, options }: { text: string; options: MentionOption[] }) {
  if (!options.length) return <>{text}</>;
  const labels = [...options].map((o) => o.label).sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`@(?:${labels.map(escape).join("|")})`, "g");
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    out.push(<span key={start} className={styles.mention}>{match[0]}</span>);
    last = start + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/**
 * CommentThread: comentários com uma camada de respostas, como em issues e discussões. Cada
 * comentário é um `article` nomeado pelo cabeçalho (autor e data relativa no idioma); responder e
 * editar usam o Mentions, as reações usam o Reactions com o EmojiPicker, e excluir pede confirmação.
 * O foco vai ao campo ao responder e ao comentário novo quando ele chega em `comments`.
 */
export const CommentThread = forwardRef<HTMLElement, CommentThreadProps>(function CommentThread(
  { comments, currentUser, onReply: onReplyProp, onEdit, onDelete, onReact, mentionOptions = [], loading = false, now: nowProp, label, resolved = false, onResolvedChange, className, ...rest },
  ref,
) {
  // Resolvida, a conversa não aceita comentário nem resposta novos.
  const onReply = resolved ? undefined : onReplyProp;
  const m = useComponentMessages("commentThread", enMessages.commentThread);
  const locale = useLocale();
  const id = useId();
  const root = useRef<HTMLElement | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const [replying, setReplying] = useState<{ parentId: string; to: string } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [confirming, setConfirming] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const pending = useRef<Focus | null>(null);
  const fieldToFocus = useRef<string | null>(null);
  const fields = useRef(new Map<string, HTMLTextAreaElement>());

  // Sem `now`, a data relativa anda sozinha uma vez por minuto.
  useEffect(() => {
    if (nowProp !== undefined) return;
    const timer = window.setInterval(() => setClock(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, [nowProp]);
  const now = nowProp !== undefined ? new Date(nowProp).getTime() : clock;
  const fullDate = useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }), [locale]);

  const draft = (key: string) => drafts[key] ?? empty;
  const setDraft = (key: string, value: Draft | null) =>
    setDrafts((prev) => {
      const next = { ...prev };
      if (value) next[key] = value;
      else delete next[key];
      return next;
    });

  const article = (commentId: string) => root.current?.querySelector<HTMLElement>(`[data-comment-id="${CSS.escape(commentId)}"]`);

  // Campo que acabou de abrir recebe o foco.
  useEffect(() => {
    const key = fieldToFocus.current;
    if (!key) return;
    fieldToFocus.current = null;
    const field = fields.current.get(key);
    if (field) {
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
    }
  });

  // Quando `comments` muda depois de enviar ou excluir, o foco vai ao comentário novo ou ao vizinho.
  useEffect(() => {
    const goal = pending.current;
    if (!goal) return;
    if (goal.kind === "new") {
      const list = goal.parentId === null ? comments : (comments.find((c) => c.id === goal.parentId)?.replies ?? []);
      const added = list.filter((c) => !goal.known.has(c.id));
      const mine = added.find((c) => c.author.id === currentUser?.id) ?? added[added.length - 1];
      if (!mine) return;
      pending.current = null;
      article(mine.id)?.focus();
    } else if (goal.kind === "comment") {
      if (!article(goal.id)) return;
      pending.current = null;
      focusAfterDialogs(() => article(goal.id));
    } else {
      pending.current = null;
      focusAfterDialogs(() => root.current);
    }
  }, [comments, currentUser?.id]);

  const send = (key: string, parentId: string | null) => {
    const value = draft(key);
    const text = value.text.trim();
    if (!text || !onReply) return;
    pending.current = { kind: "new", parentId, known: allIds(comments) };
    onReply(text, parentId, value.mentions);
    setDraft(key, null);
    if (parentId !== null) setReplying(null);
  };

  const saveEdit = (comment: ThreadComment) => {
    const text = draft(`edit:${comment.id}`).text.trim();
    if (!text) return;
    if (text !== comment.body) onEdit?.(comment.id, text);
    setDraft(`edit:${comment.id}`, null);
    setEditing(null);
    requestAnimationFrame(() => article(comment.id)?.focus());
  };

  const cancelEdit = (comment: ThreadComment) => {
    setDraft(`edit:${comment.id}`, null);
    setEditing(null);
    requestAnimationFrame(() => root.current?.querySelector<HTMLButtonElement>(`[data-edit="${CSS.escape(comment.id)}"]`)?.focus());
  };

  const cancelReply = (parentId: string) => {
    setDraft(`reply:${parentId}`, null);
    setReplying(null);
    requestAnimationFrame(() => article(parentId)?.focus());
  };

  const confirmDelete = () => {
    const target = confirming;
    setConfirming(null);
    if (!target || !onDelete) return;
    // Vizinho escolhido antes de sumir: o próximo da mesma lista, senão o anterior, senão o pai.
    const top = comments.findIndex((c) => c.id === target);
    let neighbor: string | undefined;
    if (top >= 0) neighbor = comments[top + 1]?.id ?? comments[top - 1]?.id;
    else {
      const parent = comments.find((c) => c.replies?.some((r) => r.id === target));
      const replies = parent?.replies ?? [];
      const index = replies.findIndex((r) => r.id === target);
      neighbor = replies[index + 1]?.id ?? replies[index - 1]?.id ?? parent?.id;
    }
    pending.current = neighbor ? { kind: "comment", id: neighbor } : { kind: "section" };
    setStatus(m.deleted);
    onDelete(target);
  };

  const fieldKeys = (onSubmit: () => void, onCancel?: () => void) => (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      onSubmit();
    } else if (event.key === "Escape" && onCancel) {
      event.preventDefault();
      onCancel();
    }
  };

  const registerField = (key: string) => (el: HTMLTextAreaElement | null) => {
    if (el) fields.current.set(key, el);
    else fields.current.delete(key);
  };

  const composer = (key: string, parentId: string | null, fieldLabel: string, submitLabel: string, onCancel?: () => void) => {
    const value = draft(key);
    const submit = () => send(key, parentId);
    return (
      <form
        className={cn(styles.composer, parentId !== null && styles.replyComposer)}
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          submit();
        }}
      >
        {currentUser && <Avatar className={styles.composerAvatar} size="sm" src={currentUser.avatar} initials={initialsOf(currentUser.name)} aria-hidden="true" />}
        <div className={styles.composerBody} onKeyDown={fieldKeys(submit, onCancel)}>
          <Mentions
            ref={registerField(key)}
            label={fieldLabel}
            rows={2}
            value={value.text}
            options={mentionOptions}
            onChange={(text, mentions) => setDraft(key, { text, mentions })}
          />
          <div className={styles.composerActions}>
            {onCancel && (
              <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
                {m.cancel}
              </Button>
            )}
            <Button type="submit" size="sm" variant="primary" disabled={!value.text.trim()}>
              {submitLabel}
            </Button>
          </div>
        </div>
      </form>
    );
  };

  const renderComment = (comment: ThreadComment, parent: ThreadComment | null) => {
    const headerId = `${id}-${comment.id}-header`;
    const mine = Boolean(currentUser && comment.author.id === currentUser.id);
    const created = new Date(comment.createdAt);
    const isEditing = editing === comment.id;
    const editKey = `edit:${comment.id}`;
    const replies = parent ? [] : (comment.replies ?? []);
    const topId = parent ? parent.id : comment.id;
    const reactions = comment.reactions ?? [];
    const canReact = Boolean(currentUser && onReact);
    return (
      <li key={comment.id} className={styles.item}>
        <article data-comment-id={comment.id} tabIndex={-1} aria-labelledby={headerId} className={cn(styles.comment, parent && styles.reply)}>
          <Avatar className={styles.avatar} size={parent ? "xs" : "sm"} src={comment.author.avatar} initials={initialsOf(comment.author.name)} aria-hidden="true" />
          <div className={styles.main}>
            <header id={headerId} className={styles.header}>
              <span className={styles.author}>{comment.author.name}</span>
              <time className={styles.time} dateTime={created.toISOString()} title={fullDate.format(created)}>
                {relativeTime(created.getTime(), now, locale, m.justNow)}
              </time>
              {comment.edited && <span className={styles.edited}>· {m.edited}</span>}
            </header>
            {isEditing ? (
              <div className={styles.editor} onKeyDown={fieldKeys(() => saveEdit(comment), () => cancelEdit(comment))}>
                <Mentions
                  ref={registerField(editKey)}
                  label={m.editField}
                  rows={3}
                  value={draft(editKey).text}
                  options={mentionOptions}
                  onChange={(text, mentions) => setDraft(editKey, { text, mentions })}
                />
                <div className={styles.composerActions}>
                  <Button type="button" size="sm" variant="ghost" onClick={() => cancelEdit(comment)}>
                    {m.cancel}
                  </Button>
                  <Button type="button" size="sm" variant="primary" disabled={!draft(editKey).text.trim()} onClick={() => saveEdit(comment)}>
                    {m.save}
                  </Button>
                </div>
              </div>
            ) : (
              <p className={styles.body}>
                <Body text={comment.body} options={mentionOptions} />
              </p>
            )}
            {!isEditing && (reactions.length > 0 || canReact) && (
              <Reactions
                className={styles.reactions}
                size="sm"
                reactions={reactions}
                picker="full"
                disabled={!canReact}
                onToggle={canReact ? (emoji) => onReact?.(comment.id, emoji) : undefined}
                onAdd={canReact ? (emoji) => onReact?.(comment.id, emoji) : undefined}
              />
            )}
            {!isEditing && currentUser && (onReply || (mine && (onEdit || onDelete))) && (
              <div className={styles.actions}>
                {onReply && (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-describedby={headerId}
                    onClick={() => {
                      fieldToFocus.current = `reply:${topId}`;
                      setReplying({ parentId: topId, to: comment.author.name });
                    }}
                  >
                    {m.reply}
                  </Button>
                )}
                {mine && onEdit && (
                  <Button
                    size="sm"
                    variant="ghost"
                    data-edit={comment.id}
                    aria-describedby={headerId}
                    onClick={() => {
                      fieldToFocus.current = editKey;
                      setDraft(editKey, { text: comment.body, mentions: [] });
                      setEditing(comment.id);
                    }}
                  >
                    {m.edit}
                  </Button>
                )}
                {mine && onDelete && (
                  <Button size="sm" variant="ghost" className={styles.danger} aria-describedby={headerId} onClick={() => setConfirming(comment.id)}>
                    {m.delete}
                  </Button>
                )}
              </div>
            )}
            {(replies.length > 0 || (!parent && replying?.parentId === comment.id)) && (
              <div className={styles.thread}>
                {replies.length > 0 && <ol className={styles.replies}>{replies.map((reply) => renderComment(reply, comment))}</ol>}
                {!parent && replying?.parentId === comment.id && composer(`reply:${comment.id}`, comment.id, m.replyTo(replying.to), m.sendReply, () => cancelReply(comment.id))}
              </div>
            )}
          </div>
        </article>
      </li>
    );
  };

  return (
    <section
      ref={(el) => {
        root.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      tabIndex={-1}
      aria-label={label ?? m.label}
      aria-busy={loading || undefined}
      className={cn(styles.root, className)}
      {...rest}
    >
      {(resolved || onResolvedChange) && (
        <div className={styles.resolveBar}>
          {resolved && <Badge tone="success">{m.resolved}</Badge>}
          {onResolvedChange && (
            <Button size="sm" variant="secondary" onClick={() => onResolvedChange(!resolved)}>
              {resolved ? m.reopen : m.resolve}
            </Button>
          )}
        </div>
      )}
      {loading ? (
        <div className={styles.loading}>
          <span className={styles.visuallyHidden} role="status">{m.loading}</span>
          {[0, 1, 2].map((n) => (
            <div key={n} className={styles.placeholder} aria-hidden="true">
              <Skeleton circle width={32} />
              <div className={styles.placeholderLines}>
                <Skeleton width="40%" />
                <Skeleton width={n === 1 ? "60%" : "90%"} />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length ? (
        <ol className={styles.list}>{comments.map((comment) => renderComment(comment, null))}</ol>
      ) : (
        <p className={styles.empty}>{m.empty}</p>
      )}
      {!loading && currentUser && onReply && composer("new", null, m.newComment, m.send)}
      <p role="status" className={styles.visuallyHidden}>{status}</p>
      {onDelete && (
        <AlertDialog
          open={confirming !== null}
          onOpenChange={(open) => {
            if (!open) setConfirming(null);
          }}
          title={m.confirmTitle}
          confirmLabel={m.delete}
          cancelLabel={m.cancel}
          destructive
          onConfirm={confirmDelete}
        >
          {m.confirmText}
        </AlertDialog>
      )}
    </section>
  );
});
