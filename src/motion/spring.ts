// Molas do Material 3 em CSS. O Compose descreve o movimento com rigidez e amortecimento; a web não tem
// mola nativa, mas `linear()` aceita a curva amostrada. A curva sai da solução fechada do oscilador
// amortecido (massa 1), e a duração é o instante em que a peça fica a 0,1% do destino para sempre.

export interface Spring {
  /** Rigidez (N/m), como no Compose. */
  stiffness: number;
  /** Razão de amortecimento: 1 não passa do destino, abaixo de 1 passa e volta. */
  damping: number;
}

export interface SpringCurve {
  /** Valor de `animation-timing-function` / `easing` da Web Animations API. */
  easing: string;
  /** Duração em milissegundos até a peça assentar. */
  duration: number;
}

/** Posição normalizada (0 → 1) de uma mola solta do repouso, no instante t (segundos). */
export function springPosition({ stiffness, damping }: Spring, t: number): number {
  const w0 = Math.sqrt(stiffness);
  if (damping >= 1) {
    // Criticamente amortecida: o caso de amortecimento acima de 1 não aparece nos tokens do M3.
    return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  }
  const wd = w0 * Math.sqrt(1 - damping * damping);
  const decay = Math.exp(-damping * w0 * t);
  return 1 - decay * (Math.cos(wd * t) + ((damping * w0) / wd) * Math.sin(wd * t));
}

/** Instante (ms) a partir do qual a peça não sai mais da faixa de 0,1% do destino. */
export function springDuration(spring: Spring, tolerance = 0.001): number {
  const step = 1 / 1000;
  let settled = 0;
  for (let t = 0; t <= 5; t += step) {
    if (Math.abs(1 - springPosition(spring, t)) > tolerance) settled = t;
  }
  return Math.round((settled + step) * 1000);
}

/** Curva `linear()` amostrada e a duração da mola. Mesma entrada, mesma saída: serve de token. */
export function springCurve(spring: Spring, points = 32): SpringCurve {
  const duration = springDuration(spring);
  const stops: string[] = [];
  for (let i = 0; i <= points; i += 1) {
    const value = i === points ? 1 : springPosition(spring, ((duration / 1000) * i) / points);
    stops.push(String(Math.round(value * 10000) / 10000));
  }
  return { easing: `linear(${stops.join(", ")})`, duration };
}
