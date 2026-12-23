// Preferências de conforto de leitura (viniciuscoimbra/refy-design#21, nível 2). Ficam no
// localStorage do navegador e viram atributos no <html>, que comfort.css lê. O script de boot
// aplica o que foi salvo antes da primeira pintura, sem esperar o React.

/** Text size steps, as a percentage of the page. */
export type ComfortTextScale = 100 | 115 | 130 | 150;
/** Color saturation. */
export type ComfortSaturation = "normal" | "low" | "high";
/** Ready-made combinations. */
export type ComfortProfile = "lowVision" | "colorBlindness" | "adhd" | "reading";

/** Reading comfort settings. Every one is off by default. */
export interface ComfortSettings {
  /** Text size, as a percentage of the page. Scales the whole page, like the browser zoom. */
  textScale: ComfortTextScale;
  /** WCAG 1.4.12 text spacing: line height 1.5, paragraph gap 2×, letters 0.12em, words 0.16em. */
  spacing: boolean;
  /** Readable font: Atkinson Hyperlegible or OpenDyslexic when installed, else Verdana. */
  readableFont: boolean;
  /** Prose aligned to the start of the line, never justified or centered. */
  alignStart: boolean;
  /** Secondary text and borders take the strongest theme ink. */
  highContrast: boolean;
  /** Whole page in shades of gray. */
  grayscale: boolean;
  /** Color saturation. */
  saturation: ComfortSaturation;
  /** Inverted colors; photos and videos keep theirs. */
  invert: boolean;
  /** Reading mode: lines up to 70 characters, links underlined and no animation. */
  readingMode: boolean;
  /** No animation or transition. */
  reduceMotion: boolean;
}

export const COMFORT_DEFAULTS: ComfortSettings = {
  textScale: 100,
  spacing: false,
  readableFont: false,
  alignStart: false,
  highContrast: false,
  grayscale: false,
  saturation: "normal",
  invert: false,
  readingMode: false,
  reduceMotion: false,
};

/** What each profile turns on. It does not turn the other settings off. */
export const COMFORT_PROFILES: Record<ComfortProfile, Partial<ComfortSettings>> = {
  // Espaçamento com texto justificado abre buracos entre as palavras; por isso alinha à esquerda.
  lowVision: { textScale: 130, highContrast: true, spacing: true, alignStart: true },
  colorBlindness: { highContrast: true, saturation: "high", readingMode: true },
  adhd: { readingMode: true, reduceMotion: true, alignStart: true },
  reading: { textScale: 115, spacing: true, readableFont: true, alignStart: true },
};

/** localStorage key used when none is given. */
export const COMFORT_STORAGE_KEY = "refy-comfort";

const SCALES: ComfortTextScale[] = [100, 115, 130, 150];
const FLAGS = ["spacing", "readableFont", "alignStart", "highContrast", "grayscale", "invert", "readingMode", "reduceMotion"] as const;
const WORDS: Record<(typeof FLAGS)[number], string> = {
  spacing: "spacing",
  readableFont: "font",
  alignStart: "align",
  highContrast: "contrast",
  grayscale: "gray",
  invert: "invert",
  readingMode: "reading",
  reduceMotion: "motion",
};

/** Keeps only known keys and values; anything else falls back to the default. */
export function normalizeComfort(value: unknown): ComfortSettings {
  const input = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const settings = { ...COMFORT_DEFAULTS };
  if (SCALES.includes(input.textScale as ComfortTextScale)) settings.textScale = input.textScale as ComfortTextScale;
  if (input.saturation === "low" || input.saturation === "high") settings.saturation = input.saturation;
  for (const flag of FLAGS) if (input[flag] === true) settings[flag] = true;
  return settings;
}

/** The words written to `data-refy-comfort` on <html>. */
export function comfortWords(settings: ComfortSettings): string {
  const words: string[] = FLAGS.filter((flag) => settings[flag]).map((flag) => WORDS[flag]);
  if (settings.saturation !== "normal") words.push(`sat-${settings.saturation}`);
  return words.join(" ");
}

/** Writes the settings to <html>. Settings equal to the defaults leave no attribute behind. */
export function applyComfort(settings: ComfortSettings, root: HTMLElement = document.documentElement) {
  const words = comfortWords(settings);
  if (words) root.setAttribute("data-refy-comfort", words);
  else root.removeAttribute("data-refy-comfort");
  if (settings.textScale !== 100) root.setAttribute("data-refy-text-scale", String(settings.textScale));
  else root.removeAttribute("data-refy-text-scale");
}

/** Reads the saved settings. Private mode or a blocked localStorage gives the defaults. */
export function readComfort(storageKey = COMFORT_STORAGE_KEY): ComfortSettings {
  try {
    const saved = window.localStorage.getItem(storageKey);
    return normalizeComfort(saved ? JSON.parse(saved) : null);
  } catch {
    return { ...COMFORT_DEFAULTS };
  }
}

/**
 * Saves the settings; the defaults clear the key. Returns false when the browser refuses. Panels
 * with the same key show the new settings.
 */
export function saveComfort(settings: ComfortSettings, storageKey = COMFORT_STORAGE_KEY): boolean {
  const saved = writeComfort(settings, storageKey);
  const store = stores.get(storageKey);
  if (store) {
    store.value = normalizeComfort(settings);
    store.saved = saved;
    notify(store);
  }
  return saved;
}

function writeComfort(settings: ComfortSettings, storageKey: string): boolean {
  try {
    if (comfortWords(settings) === "" && settings.textScale === 100) window.localStorage.removeItem(storageKey);
    else window.localStorage.setItem(storageKey, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

/**
 * Script for an inline <script> in <head>, before any stylesheet: applies the saved settings
 * before the first paint, so the page never flashes without them. It has no dependency, fails
 * silently and does the same as `applyComfort(readComfort(storageKey))`. Insert it as raw HTML
 * (`dangerouslySetInnerHTML={{ __html: comfortBootScript() }}` in React): as a text child, React
 * escapes the quotes and the script breaks.
 */
export function comfortBootScript(storageKey = COMFORT_STORAGE_KEY): string {
  // "<" sai como \u003c: uma chave com "</script>" não fecha a tag do script.
  const literal = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");
  return `(function(){var r=document.documentElement,s;try{s=JSON.parse(localStorage.getItem(${literal(storageKey)})||"null")}catch(e){}try{if(!s||typeof s!=="object")s={};var w=${literal(WORDS)},o=[];for(var k in w)if(s[k]===true)o.push(w[k]);if(s.saturation==="low"||s.saturation==="high")o.push("sat-"+s.saturation);if(o.length)r.setAttribute("data-refy-comfort",o.join(" "));else r.removeAttribute("data-refy-comfort");if(${literal(SCALES)}.indexOf(s.textScale)>0)r.setAttribute("data-refy-text-scale",String(s.textScale));else r.removeAttribute("data-refy-text-scale")}catch(e){}})();`;
}

type Listener = () => void;
type Entry = { value: ComfortSettings | null; saved: boolean; applied: boolean; listeners: Set<Listener> };
const MEMORY = "\u0000memory";
const stores = new Map<string, Entry>();
let storageListening = false;

function storeFor(key: string) {
  let store = stores.get(key);
  if (!store) stores.set(key, (store = { value: null, saved: true, applied: false, listeners: new Set() }));
  return store;
}

function notify(store: Entry) {
  store.listeners.forEach((listener) => listener());
}

/**
 * One shared state per localStorage key: every panel with the same key shows the same settings,
 * `saveComfort` and the `storage` event of another tab update it, and the page follows the key a
 * mounted panel uses even after the panel closes. Internal to AccessibilityPanel.
 */
export const comfortStore = {
  /** `null` key: kept in memory for this page only, starting from `initial`. */
  get(key: string | null, initial: ComfortSettings = COMFORT_DEFAULTS): ComfortSettings {
    const store = storeFor(key ?? MEMORY);
    return (store.value ??= key === null ? initial : readComfort(key));
  },
  saved(key: string | null): boolean {
    return storeFor(key ?? MEMORY).saved;
  },
  /** Applies to the page now (even if the caller unmounts next), saves and tells every panel. */
  set(key: string | null, settings: ComfortSettings): boolean {
    const store = storeFor(key ?? MEMORY);
    applyComfort(settings);
    store.applied = true;
    store.value = settings;
    store.saved = key === null ? true : writeComfort(settings, key);
    notify(store);
    return store.saved;
  },
  subscribe(key: string | null, listener: Listener) {
    const store = storeFor(key ?? MEMORY);
    store.listeners.add(listener);
    // A key with a panel on the page is the one the page shows (the boot script applied it).
    if (key !== null) store.applied = true;
    if (!storageListening && typeof window !== "undefined") {
      storageListening = true;
      window.addEventListener("storage", (event) => {
        for (const [name, entry] of stores) {
          if (name === MEMORY || (event.key !== null && event.key !== name)) continue;
          entry.value = readComfort(name);
          if (entry.applied) applyComfort(entry.value);
          notify(entry);
        }
      });
    }
    return () => { store.listeners.delete(listener); };
  },
};
