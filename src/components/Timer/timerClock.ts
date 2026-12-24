// Conta do Timer, igual na web e no celular (packages/native/src/pure/timerClock.ts é cópia).
// O tempo sai sempre da diferença entre relógios (Date.now), nunca da soma de intervalos: com a aba
// em segundo plano o navegador atrasa os intervalos, e a soma ficaria para trás.

/** Tempo contado: o que já passou em trechos fechados mais o trecho aberto desde `since`. */
export interface TimerState {
  /** ms contados até a última pausa. */
  banked: number;
  /** Quando o trecho em andamento começou (ms), ou null em pausa. */
  since: number | null;
}

export const toTime = (value: Date | string | number | undefined): number | null => {
  if (value === undefined) return null;
  const time = value instanceof Date ? value.getTime() : typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(time) ? time : null;
};

/** ms contados até `now`. */
export const elapsed = (state: TimerState, now: number) => state.banked + (state.since === null ? 0 : Math.max(0, now - state.since));

export const start = (state: TimerState, now: number): TimerState => (state.since === null ? { banked: state.banked, since: now } : state);
export const pause = (state: TimerState, now: number): TimerState => (state.since === null ? state : { banked: elapsed(state, now), since: null });

/** O que o relógio mostra, em ms: o tempo contado ou o que falta, nunca abaixo de zero. */
export const shown = (mode: "stopwatch" | "countdown", duration: number, counted: number) =>
  mode === "countdown" ? Math.max(0, duration - counted) : counted;

/** "25:00", "1:02:03": horas só quando há; segundos arredondados para cima na contagem regressiva, para "00:00" só aparecer no fim. */
export function clock(ms: number, mode: "stopwatch" | "countdown") {
  const total = mode === "countdown" ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Horas, minutos e segundos inteiros, para o texto lido ("24 minutos e 10 segundos"). */
export function parts(ms: number, mode: "stopwatch" | "countdown") {
  const total = mode === "countdown" ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);
  return { hours: Math.floor(total / 3600), minutes: Math.floor((total % 3600) / 60), seconds: total % 60 };
}

/** ms até o próximo segundo visível mudar, medido pelo relógio, para o próximo tique cair na hora. */
export const nextTick = (ms: number, mode: "stopwatch" | "countdown") => {
  const rest = ms % 1000;
  return mode === "countdown" ? rest || 1000 : 1000 - rest;
};

/** Minuto cheio contado (ou que falta), para avisar o leitor de tela uma vez por minuto. */
export const minuteOf = (ms: number, mode: "stopwatch" | "countdown") => (mode === "countdown" ? Math.ceil(ms / 60000) : Math.floor(ms / 60000));
