// Home sections. The first fold moves with siteMotion.ts (title words rising); everything below is
// live Refy: the template frames get the site's theme by message, nothing is painted by the site.
import { Fragment, useEffect, useRef, useState } from "react";
import type { RefyTheme } from "../../index";
import { prefersReducedMotion } from "./heroMotion";
import { playFrom, power4Out } from "./siteMotion";
import styles from "./RefySitePage.module.css";
import { currentLocale } from "./i18n";
import { whenSettled } from "./whenSettled";

/** Title split in masked words; `playWords` raises them on load. */
export function HeroWords({ text }: { text: string }) {
  return (
    <span className={styles.words} aria-label={text} role="text">
      {text.split(" ").map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span className={styles.wordMask} aria-hidden="true">
            <span className={styles.word} data-hero-word="">{word}</span>
          </span>
        </Fragment>
      ))}
    </span>
  );
}

export function playWords(root: HTMLElement) {
  const words = [...root.querySelectorAll<HTMLElement>("[data-hero-word]")];
  if (prefersReducedMotion() || !words.length) return () => undefined;
  return playFrom(words.map((word, index) => ({ target: word, start: 0.05 + index * 0.07, duration: 1, ease: power4Out, from: { yPercent: 115 } })));
}

export const heroText = {
  title: { pt: "Seu design, do seu jeito", en: "Your design, your way", es: "Tu diseño, a tu manera" },
  lead: { pt: "Componentes web e mobile que a sua IA usa sem inventar peça.", en: "Web and mobile components your AI uses without making up parts.", es: "Componentes web y móvil que tu IA usa sin inventar piezas." },
};


/**
 * A template from the gallery, live, in a document of `width` × `height` scaled to the box. The theme
 * goes by message, like the gallery thumbnails, so a theme switch repaints it without a reload.
 * `interactive` leaves it usable; otherwise it is a picture for the eye and screen readers skip it.
 */
// The lowest height near `target` (down to `min`, then up) that no line of text crosses.
function cleanCut(doc: Document, target: number, min: number) {
  const spans: Array<[number, number]> = [];
  const walk = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const range = doc.createRange();
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (!node.textContent?.trim()) continue;
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) if (rect.height) spans.push([rect.top, rect.bottom]);
  }
  const free = (y: number) => !spans.some(([top, bottom]) => top - 4 < y && y < bottom + 4);
  for (let y = target; y >= min; y -= 2) if (free(y)) return y;
  for (let y = target; y <= target + 160; y += 2) if (free(y)) return y;
  return target;
}
export function LiveTemplate({ id, theme, mode, title, width: wide = 1280, height: tall = 800, interactive = false, phone }: {
  id: string; theme: RefyTheme; mode: string; title: string; width?: number; height?: number; interactive?: boolean;
  /** Document size used when the box is narrower than 640 px: a desktop screen scaled to a phone is unreadable.
   * With `cut` ([target, min]) the box shows only the top of the screen and ends in a gap between lines of text near `target`. */
  phone?: { width: number; height: number; cut?: [number, number]; below?: number };
}) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [boxWidth, setBoxWidth] = useState(0);
  const narrow = !!phone && boxWidth > 0 && boxWidth < (phone.below ?? 640);
  const width = narrow ? phone!.width : wide;
  const height = narrow ? phone!.height : tall;
  const scale = boxWidth / width;
  const [visible, setVisible] = useState(false);
  const [shown, setShown] = useState(0);
  // Até a tela pedir o tema, o documento do quadro é branco; no modo escuro isso piscava como um bloco aceso.
  // Guarda qual quadro avisou: um quadro novo (outra tela, outra largura, ou de volta depois de sumir no
  // celular) nasce sem a marca já no primeiro desenho, e não por um efeito que roda depois da pintura.
  const [painted, setPainted] = useState("");
  const mounted = visible && scale > 0;
  const frameKey = `${id}-${width}`;
  useEffect(() => { if (!mounted) setPainted(""); }, [mounted]);

  const cut = narrow ? phone!.cut : undefined;
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const resize = new ResizeObserver(() => setBoxWidth(element.clientWidth));
    resize.observe(element);
    // The frame brings the template and the components it uses (charts, maps), running the app a
    // second time: it starts near the viewport and only after the first gesture or once the page
    // has settled (whenSettled), so the home itself loads first (tests/site-home-budget.spec.ts).
    let cancel = () => {};
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      cancel = whenSettled(() => setVisible(true));
    }, { rootMargin: "400px 0px" });
    seen.observe(element);
    return () => { resize.disconnect(); seen.disconnect(); cancel(); };
  }, []);
  // Geometry goes through custom properties: the site contract refuses inline style in a composition.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    element.style.setProperty("--live-width", String(width));
    element.style.setProperty("--live-height", String(height));
    element.style.setProperty("--live-scale", String(scale || 0));
    // Até o corte ser medido, a caixa usa a altura-alvo; com a tela inteira, a grade encolheria depois.
    element.style.setProperty("--live-shown", String(cut ? shown || cut[0] : height));
  }, [width, height, scale, cut, shown]);
  // The cut is measured inside the frame (same origin) once the screen has settled: a fixed height
  // would split a line of text in the languages whose sentences run longer.
  useEffect(() => {
    if (!cut || !visible) return;
    let stop = false;
    const measure = () => {
      const doc = frame.current?.contentDocument;
      if (stop) return;
      if (!doc?.body || doc.readyState !== "complete" || !doc.querySelector("#root *")) return void window.setTimeout(measure, 300);
      window.setTimeout(() => { if (!stop) doc.fonts.ready.then(() => !stop && setShown(cleanCut(doc, cut[0], cut[1]))); }, 1500);
    };
    measure();
    return () => { stop = true; };
  }, [cut?.[0], cut?.[1], visible, theme, mode, id]);
  useEffect(() => {
    const send = () => frame.current?.contentWindow?.postMessage({ type: "refy:block-theme", theme, mode }, window.location.origin);
    const ready = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.source === frame.current?.contentWindow && event.data?.type === "refy:block-ready") { send(); window.setTimeout(() => setPainted(frameKey), 150); }
    };
    window.addEventListener("message", ready);
    const element = frame.current;
    // Aparece só quando a tela avisa que montou: por tempo, um quadro sem tela aparecia branco.
    const loaded = () => send();
    element?.addEventListener("load", loaded);
    send();
    return () => { window.removeEventListener("message", ready); element?.removeEventListener("load", loaded); };
  }, [theme, mode, visible, id, frameKey]);
  return (
    <div ref={box} className={styles.liveTemplate} aria-hidden={interactive ? undefined : true}>
      {visible && scale > 0 && (
        <iframe
          ref={frame}
          key={`${id}-${width}`}
          title={title}
          tabIndex={interactive ? undefined : -1}
          src={`/block-preview.html?refy-block=${id}&lang=${currentLocale()}`}
          loading="lazy"
          data-painted={painted === frameKey || undefined}
        />
      )}
    </div>
  );
}
