// Núcleo do movimento expressivo do refy: Web Animations API, sem dependência. Cada função respeita
// a preferência de movimento reduzido do sistema e a opção do tema (--motion-reduced: 1), devolve um
// jeito de desfazer o que ligou e não faz nada fora do navegador (SSR).
import { motionCurves, type MotionKind, type MotionScheme, type MotionSpeed } from "./tokens";

const curveCache: Partial<Record<MotionScheme, ReturnType<typeof motionCurves>>> = {};

function curves(scheme: MotionScheme) {
  return (curveCache[scheme] ??= motionCurves(scheme));
}

const inBrowser = () => typeof window !== "undefined" && typeof document !== "undefined";

/** Verdadeiro quando o sistema pede menos movimento ou o tema liga --motion-reduced. */
export function prefersReducedMotion(element?: Element | null): boolean {
  if (!inBrowser()) return true;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return true;
  const target = element ?? document.documentElement;
  return getComputedStyle(target).getPropertyValue("--motion-reduced").trim() === "1";
}

/** Esquema do elemento: o atributo data-motion-scheme mais próximo; sem ele, standard. */
export function motionSchemeOf(element?: Element | null): MotionScheme {
  const holder = element?.closest?.("[data-motion-scheme]") ?? (inBrowser() ? document.documentElement : null);
  return holder?.getAttribute("data-motion-scheme") === "expressive" ? "expressive" : "standard";
}

export interface MotionTiming {
  /** Mola do M3. Padrão: spatial/default. */
  kind?: MotionKind;
  speed?: MotionSpeed;
  /** Força o esquema; sem isso vale o data-motion-scheme do elemento. */
  scheme?: MotionScheme;
  /** Troca a mola por curva e duração fixas (ms), para ciclos e efeitos longos. */
  duration?: number;
  easing?: string;
  delay?: number;
}

/** Curva e duração resolvidas para um elemento. */
export function resolveTiming(element: Element, timing: MotionTiming = {}): { duration: number; easing: string } {
  if (timing.duration !== undefined) return { duration: timing.duration, easing: timing.easing ?? "cubic-bezier(0.2, 0, 0, 1)" };
  const curve = curves(timing.scheme ?? motionSchemeOf(element))[timing.kind ?? "spatial"][timing.speed ?? "default"];
  return { duration: curve.duration, easing: timing.easing ?? curve.easing };
}

/**
 * Anima um elemento com a mola do tema. Com movimento reduzido, o elemento vai direto ao estado
 * final (sem deslocamento), e a promessa resolve no mesmo quadro.
 */
export function animate(element: Element, keyframes: Keyframe[] | PropertyIndexedKeyframes, timing: MotionTiming = {}): Animation | null {
  if (!inBrowser() || typeof (element as HTMLElement).animate !== "function") return null;
  const { duration, easing } = resolveTiming(element, timing);
  const reduced = prefersReducedMotion(element);
  return (element as HTMLElement).animate(keyframes, {
    duration: reduced ? 0 : duration,
    easing,
    delay: reduced ? 0 : timing.delay ?? 0,
    fill: "both",
  });
}

export type RevealPreset = "fade" | "rise" | "fall" | "scale" | "blur" | "clip-up" | "clip-down" | "clip-left" | "clip-right" | "circle" | "flip" | "slide-left";

/** Quadros de entrada; a saída é o mesmo conjunto invertido. */
export const revealPresets: Record<RevealPreset, Keyframe[]> = {
  fade: [{ opacity: 0 }, { opacity: 1 }],
  rise: [{ opacity: 0, transform: "translateY(var(--motion-reveal-distance, 24px))" }, { opacity: 1, transform: "none" }],
  fall: [{ opacity: 0, transform: "translateY(calc(var(--motion-reveal-distance, 24px) * -1))" }, { opacity: 1, transform: "none" }],
  "slide-left": [{ opacity: 0, transform: "translateX(var(--motion-reveal-distance, 24px))" }, { opacity: 1, transform: "none" }],
  scale: [{ opacity: 0, transform: "scale(0.92)" }, { opacity: 1, transform: "none" }],
  blur: [{ opacity: 0, filter: "blur(12px)", transform: "scale(1.04)" }, { opacity: 1, filter: "blur(0px)", transform: "none" }],
  "clip-up": [{ clipPath: "inset(100% 0 0 0)", transform: "translateY(12%)" }, { clipPath: "inset(0% 0 0 0)", transform: "none" }],
  "clip-down": [{ clipPath: "inset(0 0 100% 0)", transform: "translateY(-12%)" }, { clipPath: "inset(0 0 0% 0)", transform: "none" }],
  "clip-left": [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
  "clip-right": [{ clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)" }],
  circle: [{ clipPath: "circle(0% at var(--motion-origin-x, 50%) var(--motion-origin-y, 50%))" }, { clipPath: "circle(75% at var(--motion-origin-x, 50%) var(--motion-origin-y, 50%))" }],
  flip: [{ opacity: 0, transform: "perspective(800px) rotateX(-70deg)", transformOrigin: "50% 0%" }, { opacity: 1, transform: "perspective(800px) rotateX(0deg)", transformOrigin: "50% 0%" }],
};

export type StaggerFrom = "start" | "end" | "center" | "edges";

export interface RevealOptions extends MotionTiming {
  preset?: RevealPreset;
  /** Intervalo entre peças, em ms. Padrão 40. */
  stagger?: number;
  from?: StaggerFrom;
  /** Toca ao contrário (saída). */
  reverse?: boolean;
}

/** Atraso de cada peça numa sequência. */
export function staggerDelay(index: number, count: number, step: number, from: StaggerFrom = "start"): number {
  const last = Math.max(0, count - 1);
  const order =
    from === "end" ? last - index
    : from === "center" ? Math.abs(index - last / 2)
    : from === "edges" ? last / 2 - Math.abs(index - last / 2)
    : index;
  return Math.round(order * step);
}

/** Revela uma lista de elementos em sequência. Resolve quando a última peça assenta. */
export function reveal(targets: Iterable<Element> | ArrayLike<Element>, options: RevealOptions = {}): Promise<void> {
  const items = Array.from(targets as ArrayLike<Element>);
  const frames = revealPresets[options.preset ?? "rise"];
  const keyframes = options.reverse ? [...frames].reverse() : frames;
  const runs = items.map((item, index) =>
    animate(item, keyframes, { ...options, delay: (options.delay ?? 0) + staggerDelay(index, items.length, options.stagger ?? 40, options.from) }),
  );
  return Promise.all(runs.map((run) => run?.finished.catch(() => undefined))).then(() => undefined);
}

export interface InViewOptions {
  /** Fração visível para disparar. Padrão 0.2. */
  threshold?: number;
  rootMargin?: string;
  /** Dispara uma vez e para de observar. Padrão true. */
  once?: boolean;
}

/** Chama `onEnter` quando o elemento entra na tela. Devolve a função que para de observar. */
export function inView(element: Element, onEnter: (entry: IntersectionObserverEntry) => void | (() => void), options: InViewOptions = {}): () => void {
  if (!inBrowser() || typeof IntersectionObserver === "undefined") {
    onEnter({ isIntersecting: true, target: element } as IntersectionObserverEntry);
    return () => undefined;
  }
  let onLeave: void | (() => void);
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          onLeave = onEnter(entry);
          if (options.once !== false) observer.disconnect();
        } else if (onLeave) {
          onLeave();
          onLeave = undefined;
        }
      }
    },
    { threshold: options.threshold ?? 0.2, rootMargin: options.rootMargin ?? "0px 0px -10% 0px" },
  );
  observer.observe(element);
  return () => observer.disconnect();
}

export type SplitBy = "chars" | "words" | "lines";

export interface SplitResult {
  /** Peças na ordem de leitura, prontas para reveal(). */
  pieces: HTMLElement[];
  /** Devolve o texto original. */
  revert: () => void;
}

/**
 * Quebra o texto de um elemento em peças animáveis. O leitor de tela continua lendo a frase inteira:
 * o texto vai para aria-label e as peças ficam aria-hidden. Linhas são medidas depois da quebra em
 * palavras, então dependem da largura atual; refaça a quebra se o contêiner mudar de largura.
 */
export function splitText(element: HTMLElement, by: SplitBy = "words"): SplitResult {
  const original = element.innerHTML;
  const text = element.textContent ?? "";
  const hadLabel = element.getAttribute("aria-label");
  element.setAttribute("aria-label", hadLabel ?? text.trim());
  element.textContent = "";
  const words = text.split(/(\s+)/);
  const wordNodes: HTMLElement[] = [];
  const pieces: HTMLElement[] = [];
  for (const word of words) {
    if (!word) continue;
    if (/^\s+$/.test(word)) {
      element.append(document.createTextNode(" "));
      continue;
    }
    const wordNode = document.createElement("span");
    wordNode.setAttribute("aria-hidden", "true");
    wordNode.dataset.motionWord = "";
    wordNode.style.display = "inline-block";
    if (by === "chars") {
      for (const char of Array.from(word)) {
        const charNode = document.createElement("span");
        charNode.dataset.motionChar = "";
        charNode.style.display = "inline-block";
        charNode.textContent = char;
        wordNode.append(charNode);
        pieces.push(charNode);
      }
    } else {
      wordNode.textContent = word;
      if (by === "words") pieces.push(wordNode);
    }
    element.append(wordNode);
    wordNodes.push(wordNode);
  }
  if (by === "lines") {
    // Agrupa as palavras pela posição vertical e embrulha cada linha numa máscara (overflow: clip),
    // para que a linha suba de dentro dela, como nos títulos editoriais.
    const lines: HTMLElement[][] = [];
    let top = Number.NaN;
    for (const word of wordNodes) {
      const current = word.offsetTop;
      if (current !== top) {
        lines.push([]);
        top = current;
      }
      lines[lines.length - 1].push(word);
    }
    element.textContent = "";
    for (const line of lines) {
      const mask = document.createElement("span");
      mask.setAttribute("aria-hidden", "true");
      mask.style.display = "block";
      mask.style.overflow = "clip";
      const inner = document.createElement("span");
      inner.dataset.motionLine = "";
      inner.style.display = "block";
      line.forEach((word, index) => {
        if (index) inner.append(document.createTextNode(" "));
        inner.append(word);
      });
      mask.append(inner);
      element.append(mask);
      pieces.push(inner);
    }
  }
  return {
    pieces,
    revert: () => {
      element.innerHTML = original;
      if (hadLabel === null) element.removeAttribute("aria-label");
      else element.setAttribute("aria-label", hadLabel);
    },
  };
}

export interface MagneticOptions {
  /** Fração do deslocamento do ponteiro que o elemento segue. Padrão 0.35. */
  strength?: number;
  /** Alcance em px além da borda. Padrão 24. */
  radius?: number;
}

/**
 * O elemento segue o ponteiro de leve e volta com a mola rápida quando ele sai. Desligado em toque e
 * com movimento reduzido: nesses casos não há ponteiro para seguir ou o deslocamento incomoda.
 */
export function magnetic(element: HTMLElement, options: MagneticOptions = {}): () => void {
  if (!inBrowser() || prefersReducedMotion(element) || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return () => undefined;
  const strength = options.strength ?? 0.35;
  const radius = options.radius ?? 24;
  let frame = 0;
  let target = { x: 0, y: 0 };
  let current = { x: 0, y: 0 };
  const paint = () => {
    current = { x: current.x + (target.x - current.x) * 0.25, y: current.y + (target.y - current.y) * 0.25 };
    element.style.translate = `${current.x.toFixed(2)}px ${current.y.toFixed(2)}px`;
    frame = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.1 ? requestAnimationFrame(paint) : 0;
  };
  const move = (event: PointerEvent) => {
    const box = element.getBoundingClientRect();
    const dx = event.clientX - (box.left + box.width / 2);
    const dy = event.clientY - (box.top + box.height / 2);
    const inside = Math.abs(dx) <= box.width / 2 + radius && Math.abs(dy) <= box.height / 2 + radius;
    target = inside ? { x: dx * strength, y: dy * strength } : { x: 0, y: 0 };
    if (!frame) frame = requestAnimationFrame(paint);
  };
  const leave = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    const from = element.style.translate || "0px 0px";
    target = current = { x: 0, y: 0 };
    element.style.translate = "";
    animate(element, [{ translate: from }, { translate: "0px 0px" }], { kind: "spatial", speed: "fast" });
  };
  window.addEventListener("pointermove", move, { passive: true });
  element.addEventListener("pointerleave", leave);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", move);
    element.removeEventListener("pointerleave", leave);
    element.style.translate = "";
  };
}

export interface TiltOptions {
  /** Inclinação máxima em graus. Padrão 8. */
  max?: number;
}

/** Inclina o elemento em 3D na direção do ponteiro (cartões, capas). Mesmas condições do magnetic. */
export function tilt(element: HTMLElement, options: TiltOptions = {}): () => void {
  if (!inBrowser() || prefersReducedMotion(element) || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return () => undefined;
  const max = options.max ?? 8;
  const move = (event: PointerEvent) => {
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    element.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
    element.style.setProperty("--motion-tilt-x", `${((x + 0.5) * 100).toFixed(1)}%`);
    element.style.setProperty("--motion-tilt-y", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const leave = () => {
    const from = element.style.transform;
    element.style.transform = "";
    if (from) animate(element, [{ transform: from }, { transform: "perspective(900px) rotateX(0deg) rotateY(0deg)" }], { kind: "spatial", speed: "default", scheme: "expressive" });
  };
  element.addEventListener("pointermove", move);
  element.addEventListener("pointerleave", leave);
  return () => {
    element.removeEventListener("pointermove", move);
    element.removeEventListener("pointerleave", leave);
    element.style.transform = "";
  };
}

/** Mede as peças marcadas com data-flip-id (o "antes" do FLIP). */
export function measureFlip(container: Element): Map<string, DOMRect> {
  // Relativa ao contêiner: rolar a página entre a medida e a mudança não vira deslocamento falso.
  const origin = container.getBoundingClientRect();
  const rects = new Map<string, DOMRect>();
  container.querySelectorAll<HTMLElement>("[data-flip-id]").forEach((node) => {
    const box = node.getBoundingClientRect();
    rects.set(node.dataset.flipId!, new DOMRect(box.left - origin.left, box.top - origin.top, box.width, box.height));
  });
  return rects;
}

/** Anima cada peça da medida antiga até a posição atual. Peça nova entra com escala e fade. */
export function playFlip(container: Element, before: Map<string, DOMRect>, timing: MotionTiming = {}): Promise<void> {
  const runs: Promise<unknown>[] = [];
  const after = measureFlip(container);
  container.querySelectorAll<HTMLElement>("[data-flip-id]").forEach((node) => {
    const last = after.get(node.dataset.flipId!)!;
    const first = before.get(node.dataset.flipId!);
    if (!first) {
      const run = animate(node, revealPresets.scale, { ...timing, kind: "effects" });
      if (run) runs.push(run.finished.catch(() => undefined));
      return;
    }
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    const sx = last.width ? first.width / last.width : 1;
    const sy = last.height ? first.height / last.height : 1;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;
    const run = animate(node, [{ transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transformOrigin: "0 0", transform: "none" }], timing);
    if (run) runs.push(run.finished.catch(() => undefined));
  });
  return Promise.all(runs).then(() => undefined);
}

/**
 * FLIP: mede as peças, aplica a mudança de layout (reordenar, filtrar, expandir) e anima cada peça
 * da posição antiga para a nova com a mola espacial. As peças são casadas pelo data-flip-id.
 */
export function flip(container: Element, mutate: () => void | Promise<void>, timing: MotionTiming = {}): Promise<void> {
  const before = measureFlip(container);
  return Promise.resolve(mutate()).then(() => playFlip(container, before, timing));
}

export type WipeDirection = "up" | "down" | "left" | "right";

const wipeFrom: Record<WipeDirection, string> = {
  up: "inset(100% 0 0 0)",
  down: "inset(0 0 100% 0)",
  left: "inset(0 0 0 100%)",
  right: "inset(0 100% 0 0)",
};
const wipeShift: Record<WipeDirection, string> = { up: "0 -8%", down: "0 8%", left: "-8% 0", right: "8% 0" };

/**
 * Troca de imagem com cortina (slideshow): a peça que entra se revela por um corte na direção
 * pedida e a que sai recua um pouco no sentido contrário, como nas galerias editoriais. As duas
 * ficam empilhadas pelo CSS de quem chama; com movimento reduzido a troca é direta.
 */
export function wipe(incoming: Element, outgoing: Element | null, direction: WipeDirection = "left", timing: MotionTiming = {}): Promise<void> {
  const speed = timing.speed ?? "slow";
  const runs = [
    animate(incoming, [{ clipPath: wipeFrom[direction], scale: "1.08" }, { clipPath: "inset(0 0 0 0)", scale: "1" }], { kind: "spatial", ...timing, speed }),
    outgoing ? animate(outgoing, [{ translate: "0 0" }, { translate: wipeShift[direction] }], { kind: "spatial", ...timing, speed }) : null,
  ];
  return Promise.all(runs.map((run) => run?.finished.catch(() => undefined))).then(() => undefined);
}

/**
 * Elemento compartilhado: `to` já está na posição final (o diálogo aberto, a foto grande) e sai
 * do lugar e do tamanho de `from` (a miniatura). Também leva o raio da borda. Com `reverse`, faz
 * o caminho de volta (de `to` para o lugar de `from`) e deixa `to` parado lá até quem chamou
 * escondê-lo: feche o diálogo quando a promessa resolver.
 */
export function morph(from: Element, to: Element, timing: MotionTiming & { reverse?: boolean } = {}): Promise<void> {
  if (!inBrowser() || prefersReducedMotion(to)) return Promise.resolve();
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (!b.width || !b.height) return Promise.resolve();
  const radiusFrom = getComputedStyle(from).borderRadius;
  const radiusTo = getComputedStyle(to).borderRadius;
  const dx = a.left - b.left;
  const dy = a.top - b.top;
  const sx = a.width / b.width;
  const sy = a.height / b.height;
  const frames: Keyframe[] = [
    { transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, borderRadius: radiusFrom },
    { transformOrigin: "0 0", transform: "none", borderRadius: radiusTo },
  ];
  const { reverse, ...rest } = timing;
  const run = animate(to, reverse ? frames.reverse() : frames, { kind: "spatial", speed: "default", ...rest });
  if (!run) return Promise.resolve();
  return run.finished.then(() => (reverse ? undefined : run.cancel()), () => undefined);
}

/** Ponto de origem da cortina: um elemento (o centro dele) ou coordenadas na janela. */
export type CurtainOrigin = Element | { x: number; y: number } | null;

/**
 * Cortina circular (menu em tela cheia, tela de carregamento): `panel` se abre num círculo que
 * nasce de `origin` (o botão que abriu) até cobrir a peça inteira. Com `reverse`, o círculo
 * volta para a origem e o painel fica fechado até quem chamou removê-lo. Sem origem, nasce do
 * centro. Com movimento reduzido, nada anima.
 */
export function curtain(panel: Element, origin: CurtainOrigin = null, timing: MotionTiming & { reverse?: boolean } = {}): Promise<void> {
  if (!inBrowser() || prefersReducedMotion(panel)) return Promise.resolve();
  const box = panel.getBoundingClientRect();
  const point = origin === null ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : "getBoundingClientRect" in origin ? centerOf(origin.getBoundingClientRect()) : origin;
  const x = point.x - box.left;
  const y = point.y - box.top;
  const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
  const frames: Keyframe[] = [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${radius}px at ${x}px ${y}px)` }];
  const { reverse, ...rest } = timing;
  const run = animate(panel, reverse ? frames.reverse() : frames, { kind: "spatial", speed: "slow", ...rest });
  if (!run) return Promise.resolve();
  return run.finished.then(() => (reverse ? undefined : run.cancel()), () => undefined);
}

function centerOf(rect: DOMRect): { x: number; y: number } {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/** Conta de um número a outro com a mola de efeito lenta. Respeita o formato do Intl. */
export function countTo(element: HTMLElement, to: number, options: MotionTiming & { from?: number; format?: Intl.NumberFormat } = {}): () => void {
  const format = options.format ?? new Intl.NumberFormat(document.documentElement.lang || undefined);
  const from = options.from ?? 0;
  if (!inBrowser() || prefersReducedMotion(element)) {
    element.textContent = format.format(to);
    return () => undefined;
  }
  const { duration } = resolveTiming(element, { kind: "effects", speed: "slow", ...options, duration: options.duration ?? 900 });
  const start = performance.now() + (options.delay ?? 0);
  let frame = 0;
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    const eased = 1 - Math.pow(1 - t, 4);
    element.textContent = format.format(Math.round(from + (to - from) * eased));
    if (t < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

/**
 * Troca de tela com a View Transitions API, quando o navegador tem. Sem ela (ou com movimento
 * reduzido) a mudança acontece direto. As regras ::view-transition-* do motion.css dão a mola.
 */
export function viewTransition(update: () => void | Promise<void>): Promise<void> {
  const start = inBrowser() ? (document as Document & { startViewTransition?: (cb: () => void | Promise<void>) => { finished: Promise<void> } }).startViewTransition : undefined;
  if (!start || prefersReducedMotion()) return Promise.resolve(update());
  return start.call(document, update).finished;
}
