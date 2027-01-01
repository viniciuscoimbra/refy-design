"use client";
import { forwardRef, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import {
  COMFORT_DEFAULTS,
  COMFORT_PROFILES,
  applyComfort,
  comfortStore,
} from "../../lib/comfort";
import { openVLibras, VLIBRAS_SRC } from "../../lib/vlibras";
import type { ComfortProfile, ComfortSaturation, ComfortSettings, ComfortTextScale } from "../../lib/comfort";
import { Button } from "../Button";
import { Segmented } from "../Segmented";
import { Switch } from "../Switch";
import styles from "./AccessibilityPanel.module.css";

export type { ComfortProfile, ComfortSaturation, ComfortSettings, ComfortTextScale };

/** Switches the panel can show; the order here is the order on screen. */
export type AccessibilityPanelSwitch =
  | "spacing"
  | "readableFont"
  | "alignStart"
  | "highContrast"
  | "grayscale"
  | "invert"
  | "readingMode"
  | "reduceMotion";

const SWITCHES: AccessibilityPanelSwitch[] = ["spacing", "readableFont", "alignStart", "highContrast", "grayscale", "invert", "readingMode", "reduceMotion"];
const PROFILES: ComfortProfile[] = ["lowVision", "colorBlindness", "adhd", "reading"];
const SCALES: ComfortTextScale[] = [100, 115, 130, 150];

/** Props for the AccessibilityPanel component. */
export interface AccessibilityPanelProps extends Omit<HTMLAttributes<HTMLElement>, "onChange" | "defaultValue"> {
  /** Settings (controlled). The panel applies them to the page but saves nothing: save with `saveComfort`. */
  value?: ComfortSettings;
  /** Initial settings when `storageKey` is `null`. With a key, the panel shows what this browser saved. */
  defaultValue?: ComfortSettings;
  /** Called with the new settings on every change. */
  onChange?: (settings: ComfortSettings) => void;
  /** localStorage key; `null` saves nothing. Default: `"refy-comfort"`. */
  storageKey?: string | null;
  /** Switches to show. Default: all. */
  switches?: AccessibilityPanelSwitch[];
  /** Shows the profiles row. Default: true. */
  profiles?: boolean;
  /** Shows the saturation control. Default: true. */
  saturation?: boolean;
  /** What "Read aloud" reads when nothing is selected. Default: the page's `<main>`. */
  readTarget?: () => HTMLElement | null;
  /** Shows the Libras option, which opens the VLibras widget (Brazilian Sign Language, a government service). Off by default: the widget comes from vlibras.gov.br, and nothing is requested until the person picks it. Pass `{ src }` to load your own copy; the widget files must sit next to the script. One VLibras per page: the first `src` loaded wins. */
  vlibras?: boolean | { src?: string };
  /** Called after the VLibras widget opens. In a Drawer, close the drawer here, or the widget stays behind it. */
  onLibrasOpen?: () => void;
  /** Panel heading. Default: "Accessibility" in the page language. */
  title?: string;
  /** Heading level. Default: 2. */
  headingLevel?: 2 | 3 | 4;
}

/** Volta ao padrão o que o perfil tinha ligado, menos o que outro perfil ainda ligado usa. */
function profileOff(settings: ComfortSettings, profile: ComfortProfile): ComfortSettings {
  const others = (Object.keys(COMFORT_PROFILES) as ComfortProfile[]).filter((other) => other !== profile && profileActive(settings, other));
  const kept = new Set(others.flatMap((other) => Object.keys(COMFORT_PROFILES[other])));
  const off = Object.keys(COMFORT_PROFILES[profile]).filter((key) => !kept.has(key));
  return { ...settings, ...Object.fromEntries(off.map((key) => [key, COMFORT_DEFAULTS[key as keyof ComfortSettings]])) };
}

function profileActive(settings: ComfortSettings, profile: ComfortProfile) {
  return Object.entries(COMFORT_PROFILES[profile]).every(([key, value]) => settings[key as keyof ComfortSettings] === value);
}

/**
 * AccessibilityPanel: preferências de conforto de leitura (tamanho, espaçamento, fonte, contraste,
 * filtros de cor, modo leitura, leitura em voz alta) que valem para a página toda e ficam salvas no
 * navegador. Tudo desligado por padrão; não substitui o piso WCAG, que os componentes já cumprem.
 * Para aplicar antes da primeira pintura, ponha `comfortBootScript()` num <script> do <head>.
 */
export const AccessibilityPanel = forwardRef<HTMLElement, AccessibilityPanelProps>(function AccessibilityPanel(
  {
    value,
    defaultValue,
    onChange,
    storageKey = "refy-comfort",
    switches = SWITCHES,
    profiles = true,
    saturation = true,
    readTarget,
    vlibras = false,
    onLibrasOpen,
    title,
    headingLevel = 2,
    className,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("accessibilityPanel", enMessages.accessibilityPanel);
  const headingId = `${useId()}-title`;
  // Um estado por chave, o mesmo para todos os painéis dela (e entre abas); `null` fica só na
  // memória desta página, então fechar e reabrir a gaveta mostra o que está aplicado. O servidor não
  // conhece o localStorage: no SSR e na hidratação vale o padrão, e o que foi salvo chega logo depois.
  const initial = useRef(defaultValue ?? COMFORT_DEFAULTS).current;
  const stored = useSyncExternalStore(
    useCallback((listener: () => void) => comfortStore.subscribe(storageKey, listener), [storageKey]),
    () => comfortStore.get(storageKey, initial),
    () => null,
  );
  const settings = value ?? stored ?? initial;
  const saved = useSyncExternalStore(
    useCallback((listener: () => void) => comfortStore.subscribe(storageKey, listener), [storageKey]),
    () => comfortStore.saved(storageKey),
    () => true,
  );

  // A montagem não escreve no <html>: o script de boot já pôs o que foi salvo, e aplicar o padrão
  // apagaria. Escrevem a escolha da pessoa (comfortStore.set), o app no modo controlado, um
  // defaultValue sem chave e a troca de chave.
  useEffect(() => {
    if (value) applyComfort(value);
  }, [value]);
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) applyComfort(value ?? comfortStore.get(storageKey, initial));
    else if (!value && storageKey === null && defaultValue) applyComfort(comfortStore.get(null, initial));
    mounted.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só na montagem e na troca de chave
  }, [storageKey]);

  const update = useCallback((next: ComfortSettings) => {
    // Controlado: o app decide e devolve em `value`; nada é salvo aqui.
    if (!value) comfortStore.set(storageKey, next);
    onChange?.(next);
  }, [value, storageKey, onChange]);
  const set = <K extends keyof ComfortSettings>(name: K, next: ComfortSettings[K]) => update({ ...settings, [name]: next });

  const [speech, setSpeech] = useState<"none" | "idle" | "speaking">("none");
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    setSpeech("idle");
    // A Web Speech API só sabe parar tudo; o painel só para enquanto a fala dele está no ar.
    return () => { if (current.current) window.speechSynthesis.cancel(); };
  }, []);
  const readAloud = () => {
    const synth = window.speechSynthesis;
    if (speech === "speaking") {
      if (current.current) synth.cancel();
      current.current = null;
      setSpeech("idle");
      return;
    }
    const selected = window.getSelection()?.toString().trim();
    const target = readTarget?.() ?? document.querySelector("main");
    const text = selected || target?.innerText.trim() || "";
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = document.documentElement.lang || navigator.language;
    // Uma fala antiga que termina ou falha depois não derruba o estado da fala atual.
    const finish = () => { if (current.current === utterance) { current.current = null; setSpeech("idle"); } };
    utterance.onend = finish;
    utterance.onerror = finish;
    current.current = utterance;
    synth.speak(utterance);
    setSpeech("speaking");
  };

  // Libras é uma ação: abre o widget do VLibras, que tem o próprio fechar. O painel não sabe se ele
  // segue aberto, então o botão não diz estado; só avisa quando a carga falha.
  const [libras, setLibras] = useState<"idle" | "loading" | "error">("idle");
  // Só o pedido mais novo, com o painel ainda montado, muda o estado e chama onLibrasOpen.
  const librasRequest = useRef(0);
  useEffect(() => () => { librasRequest.current += 1; }, []);
  const openLibras = () => {
    const request = ++librasRequest.current;
    setLibras("loading");
    openVLibras(typeof vlibras === "object" && vlibras.src ? vlibras.src : VLIBRAS_SRC)
      .then(() => {
        if (request !== librasRequest.current) return;
        setLibras("idle");
        onLibrasOpen?.();
      }, () => { if (request === librasRequest.current) setLibras("error"); });
  };

  const Heading = `h${headingLevel}` as "h2";
  return (
    <section ref={ref} aria-labelledby={headingId} className={cn(styles.panel, className)} {...rest}>
      <Heading id={headingId} className={styles.title}>{title ?? m.title}</Heading>
      {profiles && (
        <div role="group" aria-label={m.profiles} className={styles.profiles}>
          {PROFILES.map((profile) => {
            const active = profileActive(settings, profile);
            return (
              <Button key={profile} type="button" size="sm" variant={active ? "primary" : "secondary"} aria-pressed={active}
                onClick={() => update(active ? profileOff(settings, profile) : { ...settings, ...COMFORT_PROFILES[profile] })}>
                {m[profile]}
              </Button>
            );
          })}
        </div>
      )}
      <div className={styles.row}>
        <span className={styles.label} aria-hidden="true">{m.textScale}</span>
        <Segmented className={styles.scales} label={m.textScale} value={String(settings.textScale)}
          options={SCALES.map((scale) => ({ value: String(scale), label: `${scale}%` }))}
          onChange={(next) => set("textScale", Number(next) as ComfortTextScale)} />
      </div>
      {saturation && (
        <div className={styles.row}>
          <span className={styles.label} aria-hidden="true">{m.saturation}</span>
          <Segmented className={styles.scales} label={m.saturation} value={settings.saturation}
            options={[{ value: "normal", label: m.saturationNormal }, { value: "low", label: m.saturationLow }, { value: "high", label: m.saturationHigh }]}
            onChange={(next) => set("saturation", next as ComfortSaturation)} />
        </div>
      )}
      <ul className={styles.switches}>
        {switches.map((key) => (
          <li key={key}>
            <Switch className={styles.switch} label={m[key]} checked={settings[key]} onChange={(event) => set(key, event.currentTarget.checked)} />
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        {speech !== "none" && (
          <Button type="button" size="sm" variant="secondary" aria-pressed={speech === "speaking"} onClick={readAloud}>
            {speech === "speaking" ? m.stopReading : m.readAloud}
          </Button>
        )}
        {vlibras && (
          <Button type="button" size="sm" variant="secondary" aria-busy={libras === "loading" || undefined}
            onClick={openLibras} disabled={libras === "loading"}>
            {m.libras}
          </Button>
        )}
        <Button type="button" size="sm" variant="ghost" onClick={() => update({ ...COMFORT_DEFAULTS })}>{m.reset}</Button>
      </div>
      {vlibras && libras === "error" && <p role="alert" className={styles.note}>{m.librasError}</p>}
      {storageKey !== null && !value && saved && <p className={styles.note}>{m.saved}</p>}
    </section>
  );
});
