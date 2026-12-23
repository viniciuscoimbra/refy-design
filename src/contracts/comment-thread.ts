// Contrato do CommentThread (curadoria lote 4, 20/12/2026): comentários com uma camada de respostas,
// como em issues e discussões, com @menções e reações. Web e Mobile implementam o mesmo contrato.
import type { MentionOption, MentionRef } from "./mentions";
import type { Reaction } from "./reactions";

/** Who wrote a comment, or who is writing now. */
export interface CommentAuthor {
  /** Stable id. Comments whose author has the id of `currentUser` can be edited and deleted. */
  id: string;
  /** Name shown in the header of the comment. */
  name: string;
  /** Photo URL. Without it, the avatar shows the initials. */
  avatar?: string;
}

/** One comment, with its replies. */
export interface ThreadComment {
  /** Stable id, returned by the callbacks. */
  id: string;
  /** Who wrote it. */
  author: CommentAuthor;
  /** Plain text. Line breaks are kept and @mentions of `mentionOptions` are highlighted. */
  body: string;
  /** When it was written, as an ISO 8601 date or a timestamp in milliseconds. Shown as relative time. */
  createdAt: string | number;
  /** It was changed after posting. The header says "edited". */
  edited?: boolean;
  /** Reactions under the comment. */
  reactions?: Reaction[];
  /** Replies, one level deep. Replies inside a reply are ignored. */
  replies?: ThreadComment[];
}

/** Props for the CommentThread component. */
export interface CommentThreadCoreProps {
  /** Comments in order, oldest first, each with its replies. */
  comments: ThreadComment[];
  /** The person using the screen. Without it, the thread is read only. */
  currentUser?: CommentAuthor;
  /** Called with the text, the id of the comment being answered (`null` for a new comment) and the mentions in the text. Without it, there is no reply or comment field. */
  onReply?: (body: string, parentId: string | null, mentions: MentionRef[]) => void;
  /** Called with the id and the new text when the person saves an edit of their own comment. */
  onEdit?: (id: string, body: string) => void;
  /** Called with the id after the person confirms deleting their own comment. */
  onDelete?: (id: string) => void;
  /** Called with the id of the comment and the emoji the person added or removed. */
  onReact?: (id: string, emoji: string) => void;
  /** People offered after "@" in the reply and edit fields. */
  mentionOptions?: MentionOption[];
  /** Shows placeholders while the comments load. */
  loading?: boolean;
  /** Reference time for "5 minutes ago". Default: now. */
  now?: string | number;
  /** Accessible name of the thread. Default "Comments", from the locale. */
  label?: string;
  /** The conversation is resolved: it shows "Resolved" and takes no new comments or replies. */
  resolved?: boolean;
  /** Shows "Resolve" (and "Reopen" once resolved) and is called with the new state. Keep it in your state with `resolved`. */
  onResolvedChange?: (resolved: boolean) => void;
}
