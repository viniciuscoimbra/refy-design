// Contrato do Mentions (curadoria lote 2, 19/12/2026): @pessoa no texto, como Slack, GitHub,
// Linear e Notion. Web e Mobile implementam o mesmo contrato.

/** One suggestion of the Mentions list: a person, a team or a channel. */
export interface MentionOption {
  /** Stable id, returned in `MentionRef.id`. */
  id: string;
  /** Name inserted after the trigger, e.g. "Ana Souza" becomes "@Ana Souza". */
  label: string;
  /** Second line in the list, e.g. a username or a role. */
  description?: string;
  /** Photo URL shown in the list. */
  avatar?: string;
}

/** One mention inside the text. `start` and `end` are string offsets; `end` is exclusive and the space after the mention is not part of it. */
export interface MentionRef {
  /** Id of the chosen option. */
  id: string;
  /** Name as inserted, without the trigger. */
  label: string;
  /** Trigger that started it, e.g. "@" or "#". */
  trigger: string;
  /** Offset of the trigger in the text. */
  start: number;
  /** Offset right after the last letter of the name (exclusive). */
  end: number;
}

/** Props for the Mentions component. */
export interface MentionsCoreProps {
  /** Visible label above the field, also its accessible name. E.g. "Comment". */
  label: string;
  /** Controlled text. */
  value?: string;
  /** Initial text (uncontrolled). Mentions of known `options` in it are recognized. */
  defaultValue?: string;
  /** Called on every change with the text and the mentions it holds, in order. */
  onChange?: (value: string, mentions: MentionRef[]) => void;
  /** Characters that open the list. Default "@". Pass a list for more, e.g. `["@", "#"]`. */
  trigger?: string | string[];
  /** Fixed suggestions, filtered by what follows the trigger, ignoring accents and case. */
  options?: MentionOption[];
  /** Looks up suggestions for the typed text and trigger; may return a Promise. Takes the place of `options`. */
  onSearch?: (query: string, trigger: string) => MentionOption[] | Promise<MentionOption[]>;
  /** Most suggestions shown at once. Default 8. */
  maxSuggestions?: number;
  /** Visible lines before the field scrolls. Default 3. */
  rows?: number;
  /** Most characters. Shows a counter; a mention that does not fit is not inserted. */
  maxLength?: number;
  /** Text shown while the field is empty. */
  placeholder?: string;
  /** Text below the field. */
  hint?: string;
  /** Error below the field; colors the border. */
  error?: string;
  /** Turns off the field. */
  disabled?: boolean;
}
