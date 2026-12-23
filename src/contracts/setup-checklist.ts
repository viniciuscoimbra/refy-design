// Contrato do SetupChecklist (curadoria lote 5, 20/12/2026): primeiros passos de uma conta, com
// progresso, itens que abrem com a descrição e a ação, e a lista que se recolhe ou se dispensa, como o
// guia de configuração dos painéis de pagamento. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

/** The button or link inside an open SetupChecklist item. */
export interface SetupChecklistAction {
  /** Text of the button or link, e.g. "Add bank account". */
  label: string;
  /** Link target. With `href` the action is a link; without it, a button. */
  href?: string;
  /** Called when the action is pressed. */
  onSelect?: () => void;
}

/** One step in a SetupChecklist. */
export interface SetupChecklistItem {
  /** Stable id, used in `value` and `onChange`. */
  id: string;
  /** Name of the step, e.g. "Add a bank account". */
  title: string;
  /** Text shown when the step is open: what it is and why it matters. */
  description?: ReactNode;
  /** The step is finished. It shows a check and is read as "completed". */
  done?: boolean;
  /** Main action of the step, shown when it is open. */
  action?: SetupChecklistAction;
  /** Second, quieter action, e.g. "Learn more". */
  secondaryAction?: SetupChecklistAction;
}

/** Props for the SetupChecklist component. */
export interface SetupChecklistCoreProps {
  /** Title of the list, e.g. "Set up your account". */
  title: string;
  /** Line under the title. */
  description?: ReactNode;
  /** The steps, in order. Mark finished ones with `done`; when one turns done it is announced. */
  items: SetupChecklistItem[];
  /** "single" keeps one step open at a time; "multiple" lets several stay open. Default "single". */
  type?: "single" | "multiple";
  /** Ids of the open steps (controlled). */
  value?: string[];
  /** Ids of the steps open at first when `value` is not controlled. Default: the first step not done. */
  defaultValue?: string[];
  /** Called with the ids of the open steps whenever one opens or closes. */
  onChange?: (open: string[]) => void;
  /** Shows a button that folds the steps away, leaving the title and the progress. Default `true`. */
  collapsible?: boolean;
  /** Whether the steps are folded away (controlled). */
  collapsed?: boolean;
  /** Whether the steps start folded away when `collapsed` is not controlled. Default `false`. */
  defaultCollapsed?: boolean;
  /** Called with the new state when the fold button is pressed. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Called when the person dismisses the list. The dismiss button shows only when this is set; hide the list in your state. */
  onDismiss?: () => void;
  /** What the progress line counts: "done" writes "2 of 5 completed", "remaining" writes "3 of 5 left". Default "done". */
  countMode?: "done" | "remaining";
}
