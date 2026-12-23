import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Text, TextInput, View, findNodeHandle } from "react-native";
import type { ViewProps } from "react-native";
import type { CommentAuthor, CommentThreadCoreProps, MentionRef, ThreadComment } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { AlertDialog } from "./AlertDialog";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { initialsOf } from "./AvatarGroup";
import { Button } from "./Button";
import { Mentions } from "./Mentions";
import { Reactions } from "./Reactions";
import { Skeleton } from "./Skeleton";

export type { CommentAuthor, ThreadComment };
export interface CommentThreadProps extends CommentThreadCoreProps, Omit<ViewProps, "children"> {}

type Draft = { text: string; mentions: MentionRef[] };
const empty: Draft = { text: "", mentions: [] };

/**
 * "há 5 minutos", "ontem", "há 3 semanas": data relativa em pt-BR, montada sem `Intl.RelativeTimeFormat`
 * para não depender do Hermes. Menos de 45 segundos é "agora mesmo".
 */
export function commentRelativeTime(then: number, now: number) {
  const seconds = Math.round((now - then) / 1000);
  if (Math.abs(seconds) < 45) return "agora mesmo";
  const units: [number, string, string][] = [
    [31536000, "ano", "anos"],
    [2592000, "mês", "meses"],
    [604800, "semana", "semanas"],
    [86400, "dia", "dias"],
    [3600, "hora", "horas"],
    [60, "minuto", "minutos"],
  ];
  for (const [size, one, many] of units) {
    if (Math.abs(seconds) < size && size !== 60) continue;
    const n = Math.round(Math.abs(seconds) / size);
    if (size === 86400 && n === 1) return seconds > 0 ? "ontem" : "amanhã";
    const text = `${n} ${n === 1 ? one : many}`;
    return seconds > 0 ? `há ${text}` : `em ${text}`;
  }
  return "agora mesmo";
}

const allIds = (comments: ThreadComment[]) => new Set(comments.flatMap((c) => [c.id, ...(c.replies ?? []).map((r) => r.id)]));

/**
 * Comentários com uma camada de respostas. Cada comentário é um bloco lido pelo cabeçalho (autor e
 * data relativa); responder abre o Mentions com o teclado, as reações usam o Reactions com o
 * EmojiPicker e excluir pede confirmação no AlertDialog. O comentário novo recebe o foco do leitor de tela.
 */
export function CommentThread({ comments, currentUser, onReply: onReplyProp, resolved = false, onResolvedChange, onEdit, onDelete, onReact, mentionOptions = [], loading = false, now: nowProp, label = "Comentários", style, ...rest }: CommentThreadProps) {
  // Resolvida, a conversa não aceita comentário nem resposta novos.
  const onReply = resolved ? undefined : onReplyProp;
  const t = useRefy();
  const [clock, setClock] = useState(() => Date.now());
  const [replying, setReplying] = useState<{ parentId: string; to: string } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [confirming, setConfirming] = useState<string | null>(null);
  const pending = useRef<{ parentId: string | null; known: Set<string> } | null>(null);
  const nodes = useRef(new Map<string, View>());
  const field = useRef<TextInput | null>(null);
  const focusField = useRef(false);

  useEffect(() => {
    if (nowProp !== undefined) return;
    const timer = setInterval(() => setClock(Date.now()), 60000);
    return () => clearInterval(timer);
  }, [nowProp]);
  const now = nowProp !== undefined ? new Date(nowProp).getTime() : clock;

  useEffect(() => {
    if (!focusField.current) return;
    focusField.current = false;
    field.current?.focus();
  });

  useEffect(() => {
    const goal = pending.current;
    if (!goal) return;
    const list = goal.parentId === null ? comments : (comments.find((c) => c.id === goal.parentId)?.replies ?? []);
    const added = list.filter((c) => !goal.known.has(c.id));
    const mine = added.find((c) => c.author.id === currentUser?.id) ?? added[added.length - 1];
    if (!mine) return;
    pending.current = null;
    const node = nodes.current.get(mine.id);
    const handle = node && findNodeHandle(node);
    if (handle) AccessibilityInfo.setAccessibilityFocus?.(handle);
  }, [comments, currentUser?.id]);

  const draft = (key: string) => drafts[key] ?? empty;
  const setDraft = (key: string, value: Draft | null) =>
    setDrafts((prev) => {
      const next = { ...prev };
      if (value) next[key] = value;
      else delete next[key];
      return next;
    });

  const send = (key: string, parentId: string | null) => {
    const value = draft(key);
    const text = value.text.trim();
    if (!text || !onReply) return;
    pending.current = { parentId, known: allIds(comments) };
    onReply(text, parentId, value.mentions);
    setDraft(key, null);
    if (parentId !== null) setReplying(null);
  };

  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const textSm = t.pick<number>("--text-sm", 13);
  const textXs = t.pick<number>("--text-xs", 12);

  const composer = (key: string, parentId: string | null, fieldLabel: string, submit: string, onCancel?: () => void) => (
    <View style={{ gap: 8 }}>
      <Mentions
        ref={parentId !== null ? field : undefined}
        label={fieldLabel}
        rows={2}
        value={draft(key).text}
        options={mentionOptions}
        onChange={(text: string, mentions: MentionRef[]) => setDraft(key, { text, mentions })}
      />
      <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 8 }}>
        {onCancel && <Button size="sm" variant="ghost" onPress={onCancel}>Cancelar</Button>}
        <Button size="sm" variant="primary" disabled={!draft(key).text.trim()} onPress={() => send(key, parentId)}>{submit}</Button>
      </View>
    </View>
  );

  const renderComment = (comment: ThreadComment, parent: ThreadComment | null) => {
    const mine = Boolean(currentUser && comment.author.id === currentUser.id);
    const when = commentRelativeTime(new Date(comment.createdAt).getTime(), now);
    const heading = `${comment.author.name}, ${when}${comment.edited ? ", editado" : ""}`;
    const editKey = `edit:${comment.id}`;
    const topId = parent ? parent.id : comment.id;
    const canReact = Boolean(currentUser && onReact);
    const reactions = comment.reactions ?? [];
    const replies = parent ? [] : (comment.replies ?? []);
    return (
      <View key={comment.id} style={{ flexDirection: "row", gap: parent ? 8 : 12 }}>
        <Avatar size={parent ? "xs" : "sm"} src={comment.author.avatar} initials={initialsOf(comment.author.name)} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
        <View style={{ flex: 1, gap: 8 }}>
          <View
            ref={(el) => { if (el) nodes.current.set(comment.id, el); else nodes.current.delete(comment.id); }}
            accessible
            accessibilityRole="header"
            accessibilityLabel={heading}
            style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: 8 }}
          >
            <Text style={{ color: ink1, fontSize: textSm, ...t.font("--font-body", "--weight-semi") }}>{comment.author.name}</Text>
            <Text style={{ color: ink2, fontSize: textXs, ...t.font("--font-body", "--weight-regular") }}>{when}{comment.edited ? " · editado" : ""}</Text>
          </View>
          {editing === comment.id ? (
            <View style={{ gap: 8 }}>
              <Mentions ref={field} label="Editar comentário" rows={3} value={draft(editKey).text} options={mentionOptions} onChange={(text: string, mentions: MentionRef[]) => setDraft(editKey, { text, mentions })} />
              <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 8 }}>
                <Button size="sm" variant="ghost" onPress={() => { setDraft(editKey, null); setEditing(null); }}>Cancelar</Button>
                <Button
                  size="sm"
                  variant="primary"
                  disabled={!draft(editKey).text.trim()}
                  onPress={() => {
                    const text = draft(editKey).text.trim();
                    if (text && text !== comment.body) onEdit?.(comment.id, text);
                    setDraft(editKey, null);
                    setEditing(null);
                  }}
                >
                  Salvar
                </Button>
              </View>
            </View>
          ) : (
            <Text style={{ color: ink1, fontSize: textSm, lineHeight: Math.round(textSm * 1.55), ...t.font("--font-body", "--weight-regular") }}>{comment.body}</Text>
          )}
          {editing !== comment.id && (reactions.length > 0 || canReact) && (
            <Reactions
              size="sm"
              reactions={reactions}
              picker="full"
              disabled={!canReact}
              onToggle={canReact ? (emoji: string) => onReact?.(comment.id, emoji) : undefined}
              onAdd={canReact ? (emoji: string) => onReact?.(comment.id, emoji) : undefined}
            />
          )}
          {editing !== comment.id && currentUser && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
              {onReply && (
                <Button size="sm" variant="ghost" accessibilityHint={heading} onPress={() => { focusField.current = true; setReplying({ parentId: topId, to: comment.author.name }); }}>
                  Responder
                </Button>
              )}
              {mine && onEdit && (
                <Button size="sm" variant="ghost" accessibilityHint={heading} onPress={() => { focusField.current = true; setDraft(editKey, { text: comment.body, mentions: [] }); setEditing(comment.id); }}>
                  Editar
                </Button>
              )}
              {mine && onDelete && (
                <Button size="sm" variant="ghost" accessibilityHint={heading} onPress={() => setConfirming(comment.id)}>
                  Excluir
                </Button>
              )}
            </View>
          )}
          {(replies.length > 0 || (!parent && replying?.parentId === comment.id)) && (
            <View style={{ gap: 12, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: t.pick<string>("--line") }}>
              {replies.map((reply) => renderComment(reply, comment))}
              {!parent && replying?.parentId === comment.id &&
                composer(`reply:${comment.id}`, comment.id, `Responder a ${replying.to}`, "Responder", () => { setDraft(`reply:${comment.id}`, null); setReplying(null); })}
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View accessibilityLabel={label} {...rest} style={[{ gap: 16 }, style]}>
      {resolved || onResolvedChange ? (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
          {resolved ? <Badge tone="success">Resolvida</Badge> : null}
          {onResolvedChange ? <Button size="sm" variant="secondary" onPress={() => onResolvedChange(!resolved)}>{resolved ? "Reabrir" : "Resolver"}</Button> : null}
        </View>
      ) : null}
      {loading ? (
        <View accessible accessibilityLabel="Carregando comentários" accessibilityState={{ busy: true }} style={{ gap: 16 }}>
          {[0, 1, 2].map((n) => (
            <View key={n} style={{ flexDirection: "row", gap: 12 }}>
              <Skeleton circle width={32} />
              <View style={{ flex: 1, gap: 8 }}>
                <Skeleton width="40%" />
                <Skeleton width={n === 1 ? "60%" : "90%"} />
              </View>
            </View>
          ))}
        </View>
      ) : comments.length ? (
        comments.map((comment) => renderComment(comment, null))
      ) : (
        <Text style={{ color: ink2, fontSize: textSm, paddingVertical: 16, ...t.font("--font-body", "--weight-regular") }}>Nenhum comentário ainda</Text>
      )}
      {!loading && currentUser && onReply && composer("new", null, "Adicionar comentário", "Comentar")}
      {onDelete && (
        <AlertDialog
          open={confirming !== null}
          onOpenChange={(open) => { if (!open) setConfirming(null); }}
          title="Excluir este comentário?"
          confirmLabel="Excluir"
          cancelLabel="Cancelar"
          destructive
          onConfirm={() => {
            const target = confirming;
            setConfirming(null);
            if (target) {
              onDelete(target);
              AccessibilityInfo.announceForAccessibility?.("Comentário excluído");
            }
          }}
        >
          O comentário some para todos. Não dá para desfazer.
        </AlertDialog>
      )}
    </View>
  );
}
