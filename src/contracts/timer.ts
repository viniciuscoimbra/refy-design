// Contrato do Timer (curadoria lote 7, 24/12/2026): cronômetro e contagem regressiva de uma tarefa
// (foco, treino, preparo de pedido). Web e Mobile implementam o mesmo contrato. Para o fim de uma
// oferta ou um lançamento numa data, use o Countdown.

/** "stopwatch" counts up from zero; "countdown" counts down from `duration` and finishes at zero. */
export type TimerMode = "stopwatch" | "countdown";

export type TimerSize = "sm" | "md" | "lg";

/** One lap: its number from 1, the time of that lap and the total time when it was taken, in ms. */
export interface TimerLap {
  index: number;
  lap: number;
  total: number;
}

/** Props for the Timer component. */
export interface TimerCoreProps {
  /** What is being timed, read by screen readers with the time, e.g. "Focus" or "Order 42". */
  label: string;
  /** Default "stopwatch". */
  mode?: TimerMode;
  /** Length of a countdown in ms. Required for "countdown". */
  duration?: number;
  /** When the timing started, for a timer that is already running: a Date, an ISO string or a timestamp in ms. The time shown is worked out from it, so it survives a reload. */
  startedAt?: Date | string | number;
  /** Whether it runs, when the parent controls it. */
  running?: boolean;
  /** Whether it starts running, when it controls itself. Default false (true with `startedAt`). */
  defaultRunning?: boolean;
  /** Called when Start, Pause or Resume is pressed, and with false when a countdown finishes. */
  onRunningChange?: (running: boolean) => void;
  /** Called once when a countdown reaches zero. */
  onFinish?: () => void;
  /** Shows a Lap button while running and the list of laps under the time. Stopwatch only. */
  laps?: boolean;
  /** Called with each new lap. */
  onLap?: (lap: TimerLap) => void;
  /** Called when Reset is pressed. */
  onReset?: () => void;
  /** Shows Start, Pause, Resume, Reset and Lap. Default true; false leaves only the time, run by `running`. */
  controls?: boolean;
  /** Default "md". */
  size?: TimerSize;
}
