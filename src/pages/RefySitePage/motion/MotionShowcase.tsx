// Vitrine do @refy-design/web/motion na Docs: cada demo usa só o pacote público e o tema da página.
// O botão "De novo" remonta a demo para tocar a entrada outra vez.
import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Button, Card, Chip, IconButton } from "../../../index";
import "../../../motion/motion.css";
import { Counter, Magnetic, Marquee, MotionArea, Reveal, SplitText, Tilt, animate, countTo, curtain, morph, prefersReducedMotion, reveal, useFlip, wipe } from "../../../motion";
import styles from "./MotionShowcase.module.css";

export type MotionLocale = "pt" | "en" | "es";

interface ShowcaseText {
  again: string;
  title: { label: string; heading: string; lead: string; cta: string };
  grid: { label: string; items: string[] };
  flip: { label: string; all: string; kitchen: string; room: string };
  numbers: { label: string; items: [string, number][] };
  marquee: { label: string; words: string[]; pause: string; play: string };
  schemes: { label: string; play: string; standard: string; expressive: string };
  lightbox: { label: string; open: (name: string) => string; close: string };
  slideshow: { label: string; previous: string; next: string; of: string };
  menu: { label: string; brand: string; open: string; close: string; links: string[] };
  loader: { label: string; loading: string; heading: string };
}

export const showcaseText: Record<MotionLocale, ShowcaseText> = {
  pt: {
    again: "De novo",
    title: { label: "Título por linha e botão magnético", heading: "Movimento com propósito, do jeito do seu tema.", lead: "Cada linha sobe de dentro da própria máscara. Passe o mouse no botão.", cta: "Começar agora" },
    grid: { label: "Grade em sequência e cartão que inclina", items: ["Caneca", "Manta", "Bule", "Luminária", "Vaso", "Neon"] },
    flip: { label: "Filtro com FLIP", all: "Tudo", kitchen: "Cozinha", room: "Sala" },
    numbers: { label: "Números que contam", items: [["componentes", 170], ["temas", 6], ["idiomas", 3]] },
    marquee: { label: "Faixa em loop", words: ["Web", "Mobile", "A2UI", "MCP", "Tema por arquivo", "Acessível"], pause: "Pausar a faixa", play: "Tocar a faixa" },
    schemes: { label: "Standard e expressive", play: "Mover", standard: "standard", expressive: "expressive" },
    lightbox: { label: "Grade que abre em tela cheia", open: (name) => `Abrir ${name}`, close: "Fechar" },
    slideshow: { label: "Slideshow com cortina", previous: "Foto anterior", next: "Próxima foto", of: "de" },
    menu: { label: "Menu em tela cheia", brand: "Casa", open: "Menu", close: "Fechar menu", links: ["Coleção", "Cozinha", "Sala", "Contato"] },
    loader: { label: "Carregamento de página", loading: "Carregando", heading: "Peças para morar devagar" },
  },
  en: {
    again: "Again",
    title: { label: "Line-by-line title and magnetic button", heading: "Motion with a purpose, the way your theme wants it.", lead: "Each line rises from inside its own mask. Hover the button.", cta: "Get started" },
    grid: { label: "Staggered grid and tilting card", items: ["Mug", "Blanket", "Teapot", "Lamp", "Vase", "Neon"] },
    flip: { label: "Filter with FLIP", all: "All", kitchen: "Kitchen", room: "Living room" },
    numbers: { label: "Counting numbers", items: [["components", 170], ["themes", 6], ["languages", 3]] },
    marquee: { label: "Looping strip", words: ["Web", "Mobile", "A2UI", "MCP", "One theme file", "Accessible"], pause: "Pause the strip", play: "Play the strip" },
    schemes: { label: "Standard and expressive", play: "Move", standard: "standard", expressive: "expressive" },
    lightbox: { label: "Grid that opens full screen", open: (name) => `Open ${name}`, close: "Close" },
    slideshow: { label: "Slideshow with a curtain", previous: "Previous photo", next: "Next photo", of: "of" },
    menu: { label: "Full-screen menu", brand: "Home", open: "Menu", close: "Close menu", links: ["Collection", "Kitchen", "Living room", "Contact"] },
    loader: { label: "Page loading", loading: "Loading", heading: "Pieces for slow living" },
  },
  es: {
    again: "Otra vez",
    title: { label: "Título por línea y botón magnético", heading: "Movimiento con propósito, como lo pide tu tema.", lead: "Cada línea sube desde su propia máscara. Pasa el mouse por el botón.", cta: "Empezar ahora" },
    grid: { label: "Cuadrícula en secuencia y tarjeta que se inclina", items: ["Taza", "Manta", "Tetera", "Lámpara", "Florero", "Neón"] },
    flip: { label: "Filtro con FLIP", all: "Todo", kitchen: "Cocina", room: "Sala" },
    numbers: { label: "Números que cuentan", items: [["componentes", 170], ["temas", 6], ["idiomas", 3]] },
    marquee: { label: "Franja en bucle", words: ["Web", "Mobile", "A2UI", "MCP", "Tema en un archivo", "Accesible"], pause: "Pausar la franja", play: "Reproducir la franja" },
    schemes: { label: "Standard y expressive", play: "Mover", standard: "standard", expressive: "expressive" },
    lightbox: { label: "Cuadrícula que se abre en pantalla completa", open: (name) => `Abrir ${name}`, close: "Cerrar" },
    slideshow: { label: "Slideshow con cortina", previous: "Foto anterior", next: "Foto siguiente", of: "de" },
    menu: { label: "Menú a pantalla completa", brand: "Casa", open: "Menú", close: "Cerrar menú", links: ["Colección", "Cocina", "Sala", "Contacto"] },
    loader: { label: "Carga de página", loading: "Cargando", heading: "Piezas para vivir sin prisa" },
  },
};

// Fotos publicadas em /demo pelo scripts/site-demo-assets.mjs: o mesmo endereço no HTML estático e no navegador.
const demo = (file: string) => `/demo/${file}`;
const products = [
  { id: "mug", photo: demo("loja-caneca.webp"), group: "kitchen" },
  { id: "blanket", photo: demo("loja-manta.webp"), group: "room" },
  { id: "teapot", photo: demo("loja-bule.webp"), group: "kitchen" },
  { id: "lamp", photo: demo("loja-luminaria.webp"), group: "room" },
  { id: "vase", photo: demo("loja-vaso.webp"), group: "room" },
  { id: "neon", photo: demo("capa-neon.webp"), group: "room" },
] as const;

function Demo({ label, again, children, id }: { label: string; again: string; children: (key: number) => ReactNode; id: string }) {
  const [key, setKey] = useState(0);
  return (
    <section className={styles.demo} data-motion-demo={id}>
      <header className={styles.demoHead}>
        <h3 className={styles.label}>{label}</h3>
        <Button size="sm" variant="ghost" onClick={() => setKey((value) => value + 1)}>
          {again}
        </Button>
      </header>
      <div key={key} className={styles.stage}>
        {children(key)}
      </div>
    </section>
  );
}

function FlipFilter({ text, names }: { text: ShowcaseText["flip"]; names: string[] }) {
  const [filter, setFilter] = useState<"all" | "kitchen" | "room">("all");
  const grid = useRef<HTMLDivElement>(null);
  useFlip(grid, [filter]);
  const shown = products.map((item, index) => ({ ...item, name: names[index] })).filter((item) => filter === "all" || item.group === filter);
  return (
    <>
      <div className={styles.chips} role="group" aria-label={text.label}>
        {(["all", "kitchen", "room"] as const).map((value) => (
          <Chip key={value} selected={filter === value} onClick={() => setFilter(value)}>
            {text[value]}
          </Chip>
        ))}
      </div>
      <div ref={grid} className={styles.flipGrid}>
        {shown.map((item) => (
          <figure key={item.id} data-flip-id={item.id} className={styles.flipItem}>
            <img src={item.photo} alt="" loading="lazy" width={300} height={300} />
            <figcaption>{item.name}</figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}

function SchemeRace({ text }: { text: ShowcaseText["schemes"] }) {
  const lanes = useRef<HTMLDivElement>(null);
  const [right, setRight] = useState(false);
  const move = () => {
    const next = !right;
    setRight(next);
    lanes.current?.querySelectorAll<HTMLElement>("[data-dot]").forEach((dot) => {
      const lane = dot.parentElement!;
      const distance = lane.clientWidth - dot.offsetWidth;
      const from = next ? 0 : distance;
      const to = next ? distance : 0;
      animate(dot, [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { kind: "spatial", speed: "fast", scheme: dot.dataset.dot as "standard" | "expressive" });
    });
  };
  return (
    <div ref={lanes} className={styles.lanes}>
      {(["standard", "expressive"] as const).map((scheme) => (
        <div key={scheme} className={styles.lane}>
          <span className={styles.laneLabel}>{text[scheme]}</span>
          <span data-dot={scheme} className={styles.dot} />
        </div>
      ))}
      <Button size="sm" variant="secondary" onClick={move}>
        {text.play}
      </Button>
    </div>
  );
}


const chevron = (d: string) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const chromeOf = (root: Element) => Array.from(root.querySelectorAll<HTMLElement>("[data-lightbox-chrome]"));

/** Miniatura vira a foto grande: a foto do diálogo sai do lugar e do tamanho da miniatura (morph). */
function Lightbox({ text, names }: { text: ShowcaseText["lightbox"]; names: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const big = useRef<HTMLImageElement>(null);
  const thumbs = useRef<Array<HTMLImageElement | null>>([]);
  const [open, setOpen] = useState<number | null>(null);
  const closing = useRef(false);
  useLayoutEffect(() => {
    if (open === null || !dialog.current || !big.current) return;
    if (!dialog.current.open) dialog.current.showModal();
    const thumb = thumbs.current[open];
    // Legenda e X só aparecem com a foto já no lugar: durante o morph só a foto se move.
    const chrome = chromeOf(dialog.current);
    if (!thumb) return;
    chrome.forEach((node) => (node.style.opacity = "0"));
    void morph(thumb, big.current).then(() => {
      chrome.forEach((node) => (node.style.opacity = ""));
      void reveal(chrome, { preset: "fade", speed: "fast", stagger: 0 });
    });
  }, [open]);
  const close = () => {
    if (open === null || closing.current) return;
    closing.current = true;
    const thumb = thumbs.current[open];
    const done = () => {
      dialog.current?.close();
      big.current?.getAnimations().forEach((run) => run.cancel());
      closing.current = false;
      setOpen(null);
    };
    if (dialog.current) chromeOf(dialog.current).forEach((node) => (node.style.opacity = "0"));
    if (thumb && big.current) void morph(thumb, big.current, { reverse: true, speed: "fast" }).then(done);
    else done();
  };
  const choose = (index: number) => (event: MouseEvent) => {
    event.preventDefault();
    setOpen(index);
  };
  return (
    <>
      <div className={styles.thumbs}>
        {products.map((item, index) => (
          <a key={item.id} href={item.photo} aria-label={text.open(names[index])} onClick={choose(index)} className={styles.thumb}>
            <img ref={(node) => void (thumbs.current[index] = node)} src={item.photo} alt="" loading="lazy" width={300} height={300} />
          </a>
        ))}
      </div>
      <dialog
        ref={dialog}
        className={styles.lightbox}
        aria-label={open === null ? undefined : names[open]}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => event.target === dialog.current && close()}
      >
        {open !== null && (
          <figure className={styles.lightboxFigure}>
            <img ref={big} src={products[open].photo} alt={names[open]} className={styles.lightboxImage} />
            <figcaption data-lightbox-chrome>{names[open]}</figcaption>
            <IconButton data-lightbox-chrome aria-label={text.close} variant="outline" className={styles.lightboxClose} onClick={close} icon={chevron("M18 6 6 18M6 6l12 12")} />
          </figure>
        )}
      </dialog>
    </>
  );
}

/** Uma foto por vez; a nova entra por uma cortina na direção do gesto (wipe). */
function Slideshow({ text, names }: { text: ShowcaseText["slideshow"]; names: string[] }) {
  const slides = useRef<Array<HTMLImageElement | null>>([]);
  const [state, setState] = useState({ index: 0, previous: -1, direction: "left" as "left" | "right" });
  useLayoutEffect(() => {
    if (state.previous < 0) return;
    const incoming = slides.current[state.index];
    const outgoing = slides.current[state.previous];
    if (incoming) void wipe(incoming, outgoing ?? null, state.direction);
  }, [state]);
  const go = (step: 1 | -1) => setState((current) => ({ index: (current.index + step + products.length) % products.length, previous: current.index, direction: step > 0 ? "left" : "right" }));
  return (
    <div className={styles.slideshow}>
      <div className={styles.slides}>
        {products.map((item, index) => (
          <img
            key={item.id}
            ref={(node) => void (slides.current[index] = node)}
            src={item.photo}
            alt={index === state.index ? names[index] : ""}
            aria-hidden={index === state.index ? undefined : true}
            data-slide={index === state.index ? "current" : index === state.previous ? "previous" : "idle"}
            className={styles.slide}
            width={600}
            height={600}
          />
        ))}
      </div>
      <div className={styles.slideBar}>
        <IconButton aria-label={text.previous} variant="outline" onClick={() => go(-1)} icon={chevron("m15 18-6-6 6-6")} />
        <span aria-live="polite" className={styles.slideCount}>
          {names[state.index]} · {state.index + 1} {text.of} {products.length}
        </span>
        <IconButton aria-label={text.next} variant="outline" onClick={() => go(1)} icon={chevron("m9 18 6-6-6-6")} />
      </div>
    </div>
  );
}

/** Menu em tela cheia: o painel abre num círculo que nasce do botão e os itens sobem em sequência. */
function MenuDemo({ text }: { text: ShowcaseText["menu"] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  useLayoutEffect(() => {
    const node = panel.current;
    if (!open || !node) return;
    void curtain(node, button.current);
    void reveal(node.querySelectorAll("[data-menu-item]"), { preset: "rise", stagger: 60, delay: 140 });
    node.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
  }, [open]);
  const close = async () => {
    if (!panel.current || closing.current) return;
    closing.current = true;
    await curtain(panel.current, button.current, { reverse: true, speed: "default" });
    closing.current = false;
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };
  return (
    <div className={styles.menuStage}>
      <div className={styles.menuBar}>
        <span className={styles.menuBrand}>{text.brand}</span>
        <Button ref={button} size="sm" variant="secondary" aria-expanded={open} onClick={() => setOpen(true)}>
          {text.open}
        </Button>
      </div>
      <img src={products[1].photo} alt="" loading="lazy" className={styles.menuCover} />
      {open && (
        <div ref={panel} className={styles.menuPanel} onKeyDown={(event) => event.key === "Escape" && void close()}>
          <div className={styles.menuBar}>
            <span className={styles.menuBrand}>{text.brand}</span>
            <IconButton aria-label={text.close} variant="ghost" className={styles.menuClose} onClick={() => void close()} icon={chevron("M18 6 6 18M6 6l12 12")} />
          </div>
          <nav aria-label={text.open} className={styles.menuNav}>
            <ul className={styles.menuList}>
              {text.links.map((link, index) => (
                <li key={link} data-menu-item>
                  <a
                    href="#ver"
                    className={styles.menuLink}
                    onClick={(event) => {
                      event.preventDefault();
                      void close();
                    }}
                  >
                    <span className={styles.menuIndex}>0{index + 1}</span>
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}

/** Carregamento: contador e barra com a mola de efeito, depois a capa sobe e o título entra por linha. */
function LoaderDemo({ text }: { text: ShowcaseText["loader"] }) {
  const cover = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [lifted, setLifted] = useState(false);
  useLayoutEffect(() => {
    const node = cover.current;
    if (!node || !count.current || !bar.current) return;
    const reduced = prefersReducedMotion(node);
    const stop = countTo(count.current, 100, { duration: 1400 });
    animate(bar.current, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { kind: "effects", speed: "slow", duration: 1400 });
    const timer = window.setTimeout(() => {
      const run = animate(node, [{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }], { kind: "spatial", speed: "slow" });
      setLifted(true);
      void run?.finished.then(() => node.setAttribute("data-done", ""), () => undefined);
      if (!run) node.setAttribute("data-done", "");
    }, reduced ? 0 : 1550);
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, []);
  return (
    <div className={styles.loaderStage}>
      <img src={products[3].photo} alt="" loading="lazy" className={styles.loaderPhoto} />
      {lifted && (
        <SplitText as="p" by="lines" delay={180} className={styles.loaderHeading}>
          {text.heading}
        </SplitText>
      )}
      <div ref={cover} className={styles.loaderCover} role="status" aria-label={text.loading}>
        <span ref={count} className={styles.loaderCount}>0</span>
        <span className={styles.loaderTrack}>
          <span ref={bar} className={styles.loaderBar} />
        </span>
      </div>
    </div>
  );
}

export function MotionShowcase({ locale }: { locale: MotionLocale }) {
  const t = showcaseText[locale];
  return (
    <MotionArea scheme="expressive" className={styles.showcase}>
      <Demo id="title" label={t.title.label} again={t.again}>
        {() => (
          <div className={styles.hero}>
            <SplitText as="p" by="lines" className={styles.heading}>
              {t.title.heading}
            </SplitText>
            <SplitText as="p" by="words" delay={260} preset="fade" className={styles.lead}>
              {t.title.lead}
            </SplitText>
            <Reveal target="self" preset="scale" delay={520}>
              <Magnetic>
                <Button variant="primary" size="lg">
                  {t.title.cta}
                </Button>
              </Magnetic>
            </Reveal>
          </div>
        )}
      </Demo>

      <Demo id="grid" label={t.grid.label} again={t.again}>
        {() => (
          <Reveal className={styles.grid} preset="rise" stagger={70}>
            {products.map((item, index) => (
              <Tilt key={item.id} className={styles.tilt}>
                <Card className={styles.card}>
                  <img src={item.photo} alt="" loading="lazy" width={300} height={300} className={styles.cardPhoto} />
                  <span className={styles.cardName}>{t.grid.items[index]}</span>
                </Card>
              </Tilt>
            ))}
          </Reveal>
        )}
      </Demo>

      <Demo id="flip" label={t.flip.label} again={t.again}>
        {() => <FlipFilter text={t.flip} names={t.grid.items} />}
      </Demo>

      <Demo id="lightbox" label={t.lightbox.label} again={t.again}>
        {() => <Lightbox text={t.lightbox} names={t.grid.items} />}
      </Demo>

      <Demo id="slideshow" label={t.slideshow.label} again={t.again}>
        {() => <Slideshow text={t.slideshow} names={t.grid.items} />}
      </Demo>

      <Demo id="menu" label={t.menu.label} again={t.again}>
        {() => <MenuDemo text={t.menu} />}
      </Demo>

      <Demo id="loader" label={t.loader.label} again={t.again}>
        {() => <LoaderDemo text={t.loader} />}
      </Demo>

      <Demo id="numbers" label={t.numbers.label} again={t.again}>
        {() => (
          <Reveal className={styles.numbers} preset="rise" stagger={90}>
            {t.numbers.items.map(([label, value]) => (
              <div key={label} className={styles.number}>
                <Counter value={value} className={styles.numberValue} />
                <span className={styles.numberLabel}>{label}</span>
              </div>
            ))}
          </Reveal>
        )}
      </Demo>

      <Demo id="marquee" label={t.marquee.label} again={t.again}>
        {() => (
          <Marquee duration={18} pauseLabel={t.marquee.pause} playLabel={t.marquee.play}>
            {t.marquee.words.map((word) => (
              <span key={word} className={styles.marqueeWord}>
                {word}
              </span>
            ))}
          </Marquee>
        )}
      </Demo>

      <Demo id="schemes" label={t.schemes.label} again={t.again}>
        {() => <SchemeRace text={t.schemes} />}
      </Demo>
    </MotionArea>
  );
}
