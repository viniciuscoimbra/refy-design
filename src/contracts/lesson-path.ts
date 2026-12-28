// Contrato de props do LessonPath: o que a web e o nativo implementam igual.

/** What a step asks of the learner. */
export type LessonStepKind = "lesson" | "practice" | "story" | "test";
/** Where the learner is on a step. `locked` cannot be opened yet; `done` can be opened again. */
export type LessonStepStatus = "done" | "current" | "available" | "locked";

/** One step of a unit. */
export interface LessonStep {
  id: string;
  /** Short name of the step ("Greetings"). */
  label: string;
  kind: LessonStepKind;
  status: LessonStepStatus;
  /** Free mastery level shown in the `list` layout ("Familiar", "Proficient"). */
  level?: string;
}

/** Action at the end of a unit header ("Guidebook"). */
export interface LessonUnitAction {
  label: string;
  /** Link target; on the web it renders a link. */
  href?: string;
  onPress?: () => void;
}

/** A unit: a titled group of steps. */
export interface LessonUnit {
  id: string;
  title: string;
  description?: string;
  action?: LessonUnitAction;
  steps: LessonStep[];
}

/** Props for the course path. */
export interface LessonPathCoreProps {
  units: LessonUnit[];
  /** Id of the step the learner is on (controlled). Default: the first step with status `current`. */
  current?: string;
  /** Called when a step that is not locked is chosen, a done step included. */
  onStepSelect?: (step: LessonStep, unit: LessonUnit) => void;
  /** `path` zigzags the steps like a trail; `list` stacks them with name, status and level. Default `path`. */
  layout?: "path" | "list";
  /** Accessible name of the path. Default "Course path" in the current language. */
  label?: string;
  /** Accessible name and tooltip of the round floating button that brings the current step back into view. */
  resumeLabel?: string;
}
