// Cartão que aparece quando alguém compartilha um link do refy.design (WhatsApp, LinkedIn, X, Slack).
// Montado com o próprio refy e vestido com o tema da página: o cartão do Onyx sai no Onyx.
// Não vai para o ar: scripts/site-og-cards.mjs abre esta página no servidor de desenvolvimento,
// chama window.renderCard para cada página do site e grava a captura de 1200×630.
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { BrandLogo, Bubble, ThemeProvider } from "../src/index";
import type { RefyTheme } from "../src/index";
import { skins } from "../src/stories/skins";
import "../src/stories/allSkins";
import "../src/tokens/tokens.css";
import "../src/styles/fonts.css";
import "../src/styles/global.css";
import styles from "./og-card.module.css";

export interface CardSpec {
  /** Tema do refy (src/themes/<id>.json) que veste o cartão. */
  theme: string;
  mode: "light" | "dark";
  eyebrow: string[];
  title: string;
  line: string;
  /**
   * screen: uma tela grande sangrando à direita. piece: a vitrine de um componente ampliada num palco.
   * grid: quatro telas ou vitrines.
   * agent: o pedido ao agente, as ferramentas do refy que ele chama e a tela que sai.
   */
  layout: "screen" | "piece" | "grid" | "agent";
  images: string[];
  /** As imagens são vitrines de componente (densidade 3, recortadas): crescem até encher o palco. */
  pieces?: boolean;
  /** Densidade da captura da peça (3, ou 6 quando é pequena): diz quanto a folga de 16 px vale no cartão. */
  density?: number;
  /** Arquivo de tema mostrado em código, quando a página é sobre ele. */
  file?: string;
  /** Pedido e chamadas do layout agent. */
  agent?: { prompt: string; calls: [string, string][] };
  /** [selo sobre a tela, linha de baixo]: "Feito com refy" e o que o refy é. */
  footer: [string, string];
}

function Visual({ spec }: { spec: CardSpec }) {
  const imgs = spec.images.map((src, i) => <img key={`${i}-${src.slice(-24)}`} src={src} alt="" />);
  if (spec.layout === "agent") return (
    <div className={styles.agent}>
      <div className={styles.chat}>
        <Bubble side="end">{spec.agent!.prompt}</Bubble>
        <ul className={styles.calls}>{spec.agent!.calls.map(([tool, arg]) => <li key={tool}><code>{tool}</code><span>{arg}</span></li>)}</ul>
      </div>
      <div className={styles.result}>{imgs}</div>
    </div>
  );
  if (spec.layout === "grid") return <div className={styles.grid}>{imgs.map((img, i) => <div key={i} className={spec.pieces ? styles.tileStage : styles.tile}>{img}</div>)}</div>;
  return <div className={styles[spec.layout]}>{imgs}</div>;
}

function Card({ spec }: { spec: CardSpec }) {
  const theme = skins[spec.theme]?.theme as RefyTheme | undefined;
  if (!theme) throw Error(`tema ${spec.theme} não existe em src/themes`);
  return (
    <ThemeProvider theme={theme} mode={spec.mode} isolate className={styles.card}>
      <div className={styles.text}>
        <span className={styles.logo}><BrandLogo height={48} symbol aria-label="refy" /></span>
        <div className={styles.copy}>
          {spec.eyebrow.length > 0 && <p className={styles.eyebrow}>{spec.eyebrow.join(" · ")}</p>}
          <h1>{spec.title}</h1>
          {spec.line && <p className={styles.line}>{spec.line}</p>}
          {spec.file && <code className={styles.file}>{spec.file}</code>}
        </div>
      </div>
      <Visual spec={spec} />
      <span className={styles.seal}><BrandLogo height={34} symbol markOnly aria-hidden="true" /><span><strong>{spec.footer[0]}</strong><small>{spec.footer[1]}</small></span></span>
    </ThemeProvider>
  );
}

const root = createRoot(document.getElementById("root")!);
declare global { interface Window { renderCard: (spec: CardSpec) => Promise<void>; cardReady: boolean } }
window.renderCard = async (spec) => {
  flushSync(() => root.render(<Card spec={spec} />));
  await Promise.all([...document.images].map((img) => img.decode().catch(() => { throw Error(`imagem não carregou: ${img.src.slice(0, 120)}`); })));
  // A vitrine do componente vem recortada no que aparece (densidade 3, ou 6 quando é pequena): aqui ela
  // cresce até ocupar 85% da largura ou 80% da altura do palco.
  if (spec.pieces) flushSync(() => {
    for (const img of document.images) {
      const stage = img.parentElement!.getBoundingClientRect();
      // Nunca passa de um pixel da captura por pixel do cartão: ampliar além disso borra.
      img.width = Math.round(Math.min(stage.width * 0.85, (stage.height * 0.8 * img.naturalWidth) / img.naturalHeight, img.naturalWidth));
    }
  });
  // Ficha: a peça cresce até 85% da largura ou 80% da altura do palco. Até 375 px ela fica inteira no
  // quadrado que o WhatsApp recorta (x 540 a 915); mais larga, vai ao centro do palco, porque legível
  // vale mais que caber no recorte pequeno (o WhatsApp grande mostra a imagem inteira).
  if (spec.layout === "piece") {
    const img = document.images[0];
    const stage = img.parentElement!.getBoundingClientRect();
    const ratio = img.naturalWidth / img.naturalHeight;
    const w = Math.round(Math.min(stage.width * 0.85, stage.height * 0.8 * ratio, img.naturalWidth));
    const h = Math.round(w / ratio);
    const middle = stage.left + stage.width / 2;
    // A captura traz 16 px de folga de cada lado; no cartão ela vale pad. O teste é pelo conteúdo.
    const pad = (16 * w * (spec.density ?? 3)) / img.naturalWidth;
    const center = w - 2 * pad <= 375 ? Math.max(540 + w / 2 - pad, Math.min(middle, 915 - w / 2 + pad)) : middle;
    Object.assign(img.style, { position: "absolute", width: `${w}px`, height: `${h}px`, left: `${Math.round(center - w / 2 - stage.left)}px`, top: `${Math.round((stage.height - h) / 2)}px`, maxWidth: "none", maxHeight: "none" });
  }
  await document.fonts.ready;
  // Título no maior corpo que cabe: duas linhas de 76 a 54 px, três até 46 px, quatro até 36 px.
  const h1 = document.querySelector("h1")!;
  // Mede sem o clamp: com ele, o excesso some sem que a altura acuse, e o título saía com reticências.
  h1.style.setProperty("-webkit-line-clamp", "none");
  const fits = (max: number) => h1.scrollWidth <= h1.clientWidth + 1 && h1.getBoundingClientRect().height <= max * parseFloat(h1.style.fontSize) * 1.08 * 1.12 + 1;
  let size = 76;
  for (; size >= 36; size -= 2) {
    h1.style.fontSize = `${size}px`;
    if (fits(2) || (size <= 52 && fits(3)) || (size <= 44 && fits(4))) break;
  }
  if (size < 36) throw Error(`título não cabe em quatro linhas: ${spec.title}`);
};
window.cardReady = true;
