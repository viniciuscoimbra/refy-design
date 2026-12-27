// Contratos de Questionnaire, GuidedTour e Coverflow. `className` fica só na web.
import type { ReactNode } from "react";
import type { PopoverAlign, PopoverSide } from "./overlay";

export interface Question {
  id: string;
  title: string;
  description?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
}

/** Props for the Questionnaire component. */
export interface QuestionnaireCoreProps {
  questions: Question[];
  onSubmit: (answers: Record<string, string>) => void;
  /** Answers by question id (controlled). Keep them in your state to bring back a half-filled questionnaire. */
  value?: Record<string, string>;
  /** Answers already filled when it opens (uncontrolled), such as a draft saved earlier. */
  defaultValue?: Record<string, string>;
  /** Called on every answer with all the answers so far, so you can save a draft. */
  onChange?: (answers: Record<string, string>) => void;
}

export interface GuidedTourAction {
  label: string;
  onAction: () => void;
  advance?: boolean;
}

export interface GuidedTourStep {
  id: string;
  title: string;
  description: ReactNode;
  side?: PopoverSide;
  align?: PopoverAlign;
  action?: GuidedTourAction;
}

/** Props for the GuidedTour component. */
export interface GuidedTourCoreProps {
  steps: GuidedTourStep[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  currentStep?: string;
  defaultStep?: string;
  onStepChange?: (id: string) => void;
  onComplete?: () => void;
  children: ReactNode;
}

/** Props for the GuidedTourAnchor component. */
export interface GuidedTourAnchorCoreProps {
  stepId: string;
  children: ReactNode;
  block?: boolean;
}

export interface CoverflowItem {
  id: string;
  label: string;
}

/** Props for the Coverflow component. */
export interface CoverflowCoreProps<T extends CoverflowItem = CoverflowItem> {
  items: readonly T[];
  renderItem: (item: T, state: { selected: boolean; index: number }) => ReactNode;
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectionChange?: (id: string) => void;
  onActivate?: (item: T) => void;
  label?: string;
  disabled?: boolean;
  emptyContent?: ReactNode;
  /** Width of each card, in px. Default 256 (16rem on the web). Never wider than the space available. */
  itemWidth?: number;
  /**
   * Circular navigation: next on the last item goes to the first, previous on the first goes to the
   * last. Applies to buttons, keys and drag.
   * @default false
   */
  loop?: boolean;
  /**
   * Advances on its own every `interval` ms (default 5000, minimum 2000). Pauses while pressed, when
   * `disabled` and while the page or app is in the background; never runs with reduced motion. Without
   * `loop` it stops on the last item. A visible button pauses and resumes it.
   * @default false
   */
  autoplay?: boolean | { interval?: number };
}
