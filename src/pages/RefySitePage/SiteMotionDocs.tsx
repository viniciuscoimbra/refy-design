// Docs / Movimento: o caminho opcional @refy-design/web/motion. Código conferido contra src/motion
// (tokens.ts, core.ts, react.tsx) e motion.css; as demos usam o mesmo pacote que o leitor instala.
import { CodeBlock } from "../../index";
import { motionDocsMeta } from "./motionDocsMeta";
import type { Locale } from "./i18n";
import { motionCurves } from "../../motion/tokens";
import { MotionShowcase } from "./motion/MotionShowcase";

export const motionImport = `import "@refy-design/web/motion.css";`;

export const motionReactCode = `import { MotionArea, Reveal, SplitText, Magnetic, Counter } from "@refy-design/web/motion";
import { Button } from "@refy-design/web";

export function Hero() {
  return (
    <MotionArea scheme="expressive">
      <SplitText as="h1" by="lines">Seu design, do seu jeito.</SplitText>
      <Reveal preset="rise" stagger={60}>
        <p>Um tema, a interface inteira.</p>
        <Magnetic><Button variant="primary">Começar</Button></Magnetic>
      </Reveal>
      <Counter value={170} />
    </MotionArea>
  );
}`;

export const motionFlipCode = `import { useRef, useState } from "react";
import { useFlip } from "@refy-design/web/motion";

function Grid({ items }) {
  const [filter, setFilter] = useState("all");
  const ref = useRef(null);
  useFlip(ref, [filter]);
  return (
    <div ref={ref}>
      {items.filter((item) => filter === "all" || item.group === filter).map((item) => (
        <figure key={item.id} data-flip-id={item.id}>…</figure>
      ))}
    </div>
  );
}`;

export const motionCoreCode = `import { animate, reveal, splitText, inView, viewTransition } from "@refy-design/web/motion";

const title = document.querySelector("h1");
const { pieces } = splitText(title, "chars");
inView(title, () => reveal(pieces, { preset: "rise", stagger: 18 }));

animate(card, [{ transform: "scale(0.9)" }, { transform: "none" }], { kind: "spatial", speed: "fast" });

viewTransition(() => router.push("/produto"));`;

export const motionGalleryCode = `import { morph, wipe } from "@refy-design/web/motion";

// Grid to full screen: the large photo grows out of the thumbnail's box.
dialog.showModal();
morph(thumb, big);
// On close, the same path back, then the dialog closes.
await morph(thumb, big, { reverse: true, speed: "fast" });
dialog.close();

// Slideshow: the next photo enters through a curtain in the gesture's direction.
wipe(next, current, "left");`;

export const motionMenuCode = `import { curtain, reveal } from "@refy-design/web/motion";

// Full-screen menu: a circle grows out of the button, then the links rise in sequence.
curtain(panel, menuButton);
reveal(panel.querySelectorAll("li"), { preset: "rise", stagger: 60, delay: 140 });

// Close: the circle shrinks back into the button, then hide the panel.
await curtain(panel, menuButton, { reverse: true });
panel.hidden = true;`;

export const motionMobileCode = `import { Counter, MotionArea, PressScale, Reveal, springConfig } from "@refy-design/mobile/motion";

<MotionArea scheme="expressive">
  <Reveal preset="rise" stagger={60}>
    <Card>…</Card>
    <Card>…</Card>
  </Reveal>
  <Counter value={170} />
  <PressScale onPress={buy}>
    <Button>Buy</Button>
  </PressScale>
</MotionArea>

// The same spring in your own Animated code.
Animated.spring(value, { toValue: 1, ...springConfig("spatial", "fast", "expressive"), useNativeDriver: true }).start();`;

export const motionCssCode = `.painel {
  transition: transform var(--motion-spring-spatial-default-duration) var(--motion-spring-spatial-default);
}`;

const pieces = ["Reveal", "SplitText", "Magnetic", "Tilt", "Counter", "Marquee", "useFlip", "MotionArea"];
const functions = ["animate", "reveal", "splitText", "inView", "magnetic", "tilt", "flip", "countTo", "morph", "wipe", "curtain", "viewTransition", "springCurve"];

interface MotionText {
  what: string;
  weight: string;
  install: string;
  react: string;
  flip: string;
  springs: string;
  table: [string, string, string];
  css: string;
  core: string;
  gallery: string;
  menu: string;
  route: string;
  mobile: string;
  a11y: string[];
  gsap: string;
}

const text: Record<Locale, MotionText> = {
  pt: {
    what: "Os componentes do refy já têm movimento funcional: confirmam um toque, abrem um menu da origem e fecham de volta. @refy-design/web/motion é a outra metade: entrada de seção, título que sobe por linha, grade em sequência, filtro que reorganiza com FLIP, botão que segue o mouse e número que conta. Tudo com as molas do Material 3.",
    weight: "Não tem dependência: usa a Web Animations API e CSS. Fica fora do ponto de entrada principal, então quem não importa este caminho não carrega nada dele.",
    install: "Vem no @refy-design/web. Importe o CSS uma vez, ao lado do tokens.css:",
    react: `Componentes: ${pieces.join(", ")}. O HTML do servidor já sai no estado final; a animação começa no navegador, quando a peça entra na tela.`,
    flip: "useFlip anima a troca de layout: marque cada peça com data-flip-id e passe o que muda (filtro, ordem) nas dependências.",
    springs: "As molas vêm do código do Compose Material 3 (StandardMotionTokens e ExpressiveMotionTokens). A web não tem mola nativa, então cada uma vira uma curva linear() e uma duração, já calculadas no motion.css. Espacial move posição e tamanho; efeito muda cor e opacidade e nunca passa do destino. O esquema vale para tudo dentro de MotionArea ou de qualquer elemento com data-motion-scheme.",
    table: ["Mola", "Standard: duração, rigidez / amortecimento", "Expressive: duração, rigidez / amortecimento"],
    css: "No CSS, cada mola é um par de variáveis:",
    core: `Funções, para usar sem React ou dentro de outro framework: ${functions.join(", ")}.`,
    gallery: "morph faz a foto grande nascer do retângulo da miniatura, com o raio junto, e volta pelo mesmo caminho ao fechar. wipe abre uma cortina de clip-path na direção do gesto enquanto a foto que sai recua um pouco. Os dois usam a mola espacial lenta e terminam na hora com movimento reduzido. Use dialog nativo para a tela cheia: o foco, o Esc e o fundo inerte já vêm do navegador.",
    menu: "curtain abre um painel num círculo que nasce do botão que o chamou e fecha de volta nele. Serve para o menu em tela cheia e para a capa de carregamento, que conta até 100 com countTo e sobe com um corte de clip-path. Mova o foco para o primeiro link ao abrir e devolva ao botão ao fechar; o Esc fecha.",
    route: "viewTransition faz a troca de rota dentro de uma View Transition do navegador. Dê o mesmo view-transition-name a uma peça nos dois estados e ela viaja de um lugar ao outro. Em Templates, a vitrine sai e o template entra logo depois, sem as duas telas sobrepostas. Sem suporte ou com movimento reduzido, a troca é direta.",
    mobile: "No Mobile, @refy-design/mobile/motion traz as mesmas molas para o Animated do React Native, sem dependência nova: Reveal (filhos em sequência), Counter, PressScale (afunda no toque e volta com a mola espacial rápida) e MotionArea. springConfig converte a razão de amortecimento do Compose no coeficiente que o Animated.spring espera. Movimento reduzido do sistema, ou reduced na MotionArea, desliga tudo.",
    a11y: [
      "Com prefers-reduced-motion ou --motion-reduced: 1 no tema, nada se desloca: cada peça vai direto ao estado final e a faixa em loop para e vira rolagem.",
      "SplitText guarda a frase inteira em aria-label e esconde as partes do leitor de tela.",
      "Magnetic e Tilt só ligam com mouse. No toque não há ponteiro para seguir.",
      "Marquee duplica o conteúdo para fechar o loop; a cópia é aria-hidden e inerte. A faixa pausa no hover e no foco, tem um botão para pausar que aparece no foco do teclado e para com um toque, fora de link ou botão.",
    ],
    gsap: "O núcleo não usa GSAP: são 6 KB gzip, contra 28 KB do núcleo do GSAP e mais 18 KB do ScrollTrigger, e a licença do GSAP proíbe uso em ferramenta visual que concorra com o Webflow, o que pega o Playground. Se o seu app já usa GSAP, as durações e curvas estão nas variáveis --motion-spring-* e em motionCurves(), prontas para passar a qualquer biblioteca.",
  },
  en: {
    what: "refy components already have functional motion: they confirm a tap, open a menu from its origin and close back into it. @refy-design/web/motion is the other half: section entrances, titles that rise line by line, staggered grids, filters that rearrange with FLIP, buttons that follow the mouse and numbers that count. All with the Material 3 springs.",
    weight: "No dependencies: it uses the Web Animations API and CSS. It sits outside the main entry point, so an app that does not import this path loads none of it.",
    install: "It ships in @refy-design/web. Import the CSS once, next to tokens.css:",
    react: `Components: ${pieces.join(", ")}. Server HTML already renders the final state; the animation starts in the browser when the piece enters the screen.`,
    flip: "useFlip animates layout changes: mark each piece with data-flip-id and pass what changes (filter, order) as dependencies.",
    springs: "The springs come from the Compose Material 3 source (StandardMotionTokens and ExpressiveMotionTokens). The web has no native spring, so each one becomes a linear() curve and a duration, precomputed in motion.css. Spatial moves position and size; effects change color and opacity and never overshoot. The scheme applies to everything inside MotionArea or any element with data-motion-scheme.",
    table: ["Spring", "Standard: duration, stiffness / damping", "Expressive: duration, stiffness / damping"],
    css: "In CSS, each spring is a pair of variables:",
    core: `Functions, for use without React or inside another framework: ${functions.join(", ")}.`,
    gallery: "morph grows the large photo out of the thumbnail's box, radius included, and returns along the same path on close. wipe opens a clip-path curtain in the gesture's direction while the outgoing photo steps back a little. Both use the slow spatial spring and finish at once with reduced motion. Use the native dialog for full screen: focus, Esc and the inert background come from the browser.",
    menu: "curtain opens a panel in a circle that grows out of the button that called it and closes back into it. Use it for the full-screen menu and for the loading cover, which counts to 100 with countTo and lifts with a clip-path cut. Move focus to the first link on open and back to the button on close; Esc closes.",
    route: "viewTransition runs the route change inside a browser View Transition. Give a piece the same view-transition-name in both states and it travels from one place to the other. In Templates, the gallery leaves and the template comes in right after, without the two screens overlapping. Without support or with reduced motion, the change is instant.",
    mobile: "On Mobile, @refy-design/mobile/motion brings the same springs to React Native Animated, with no new dependency: Reveal (children in sequence), Counter, PressScale (sinks on touch and returns with the fast spatial spring) and MotionArea. springConfig turns the Compose damping ratio into the coefficient Animated.spring expects. The system reduced motion setting, or reduced on MotionArea, turns everything off.",
    a11y: [
      "With prefers-reduced-motion or --motion-reduced: 1 in the theme, nothing moves: each piece jumps to its final state and the looping strip stops and becomes a scroller.",
      "SplitText keeps the whole sentence in aria-label and hides the pieces from screen readers.",
      "Magnetic and Tilt only turn on with a mouse. On touch there is no pointer to follow.",
      "Marquee duplicates the content to close the loop; the copy is aria-hidden and inert. The strip pauses on hover and focus, has a Pause button that shows on keyboard focus, and stops with a tap outside links and buttons.",
    ],
    gsap: "The core does not use GSAP: 6 KB gzip, against 28 KB for the GSAP core plus 18 KB for ScrollTrigger, and the GSAP license forbids use in a visual tool that competes with Webflow, which covers the Playground. If your app already uses GSAP, durations and curves are in the --motion-spring-* variables and in motionCurves(), ready to hand to any library.",
  },
  es: {
    what: "Los componentes de refy ya tienen movimiento funcional: confirman un toque, abren un menú desde su origen y lo cierran de vuelta. @refy-design/web/motion es la otra mitad: entrada de secciones, títulos que suben por línea, cuadrículas en secuencia, filtros que se reordenan con FLIP, botones que siguen al mouse y números que cuentan. Todo con los resortes de Material 3.",
    weight: "No tiene dependencias: usa la Web Animations API y CSS. Queda fuera del punto de entrada principal, así que la app que no importa este camino no carga nada de él.",
    install: "Viene en @refy-design/web. Importa el CSS una vez, junto a tokens.css:",
    react: `Componentes: ${pieces.join(", ")}. El HTML del servidor ya sale en el estado final; la animación empieza en el navegador, cuando la pieza entra en pantalla.`,
    flip: "useFlip anima el cambio de layout: marca cada pieza con data-flip-id y pasa lo que cambia (filtro, orden) en las dependencias.",
    springs: "Los resortes vienen del código de Compose Material 3 (StandardMotionTokens y ExpressiveMotionTokens). La web no tiene resorte nativo, así que cada uno se vuelve una curva linear() y una duración, ya calculadas en motion.css. Espacial mueve posición y tamaño; efecto cambia color y opacidad y nunca pasa del destino. El esquema vale para todo dentro de MotionArea o de cualquier elemento con data-motion-scheme.",
    table: ["Resorte", "Standard: duración, rigidez / amortiguación", "Expressive: duración, rigidez / amortiguación"],
    css: "En CSS, cada resorte es un par de variables:",
    core: `Funciones, para usar sin React o dentro de otro framework: ${functions.join(", ")}.`,
    gallery: "morph hace que la foto grande nazca del recuadro de la miniatura, con el radio incluido, y vuelve por el mismo camino al cerrar. wipe abre una cortina de clip-path en la dirección del gesto mientras la foto que sale retrocede un poco. Los dos usan el resorte espacial lento y terminan al instante con movimiento reducido. Usa el dialog nativo para la pantalla completa: el foco, Esc y el fondo inerte vienen del navegador.",
    menu: "curtain abre un panel en un círculo que nace del botón que lo llamó y se cierra de vuelta en él. Sirve para el menú a pantalla completa y para la portada de carga, que cuenta hasta 100 con countTo y sube con un corte de clip-path. Lleva el foco al primer enlace al abrir y devuélvelo al botón al cerrar; Esc cierra.",
    route: "viewTransition hace el cambio de ruta dentro de una View Transition del navegador. Da el mismo view-transition-name a una pieza en los dos estados y viaja de un lugar al otro. En Templates, la vitrina sale y el template entra justo después, sin las dos pantallas superpuestas. Sin soporte o con movimiento reducido, el cambio es directo.",
    mobile: "En Mobile, @refy-design/mobile/motion trae los mismos resortes al Animated de React Native, sin dependencia nueva: Reveal (hijos en secuencia), Counter, PressScale (se hunde al tocar y vuelve con el resorte espacial rápido) y MotionArea. springConfig convierte la razón de amortiguación de Compose en el coeficiente que espera Animated.spring. El movimiento reducido del sistema, o reduced en MotionArea, apaga todo.",
    a11y: [
      "Con prefers-reduced-motion o --motion-reduced: 1 en el tema, nada se desplaza: cada pieza va directo al estado final y la franja en bucle se detiene y se vuelve desplazable.",
      "SplitText guarda la frase entera en aria-label y oculta las partes al lector de pantalla.",
      "Magnetic y Tilt solo se activan con mouse. En pantallas táctiles no hay puntero que seguir.",
      "Marquee duplica el contenido para cerrar el bucle; la copia es aria-hidden e inerte. La franja se pausa con hover y con foco, tiene un botón para pausar que aparece con el foco del teclado y se detiene con un toque fuera de enlaces y botones.",
    ],
    gsap: "El núcleo no usa GSAP: 6 KB gzip, contra 28 KB del núcleo de GSAP y 18 KB más de ScrollTrigger, y la licencia de GSAP prohíbe usarlo en una herramienta visual que compita con Webflow, lo que alcanza al Playground. Si tu app ya usa GSAP, las duraciones y curvas están en las variables --motion-spring-* y en motionCurves(), listas para pasar a cualquier biblioteca.",
  },
};

const springRows = () => {
  const standard = motionCurves("standard");
  const expressive = motionCurves("expressive");
  const raw = {
    standard: { spatial: { fast: "1400 / 0.9", default: "700 / 0.9", slow: "300 / 0.9" }, effects: { fast: "3800 / 1", default: "1600 / 1", slow: "800 / 1" } },
    expressive: { spatial: { fast: "800 / 0.6", default: "380 / 0.8", slow: "200 / 0.8" }, effects: { fast: "3800 / 1", default: "1600 / 1", slow: "800 / 1" } },
  };
  return (["spatial", "effects"] as const).flatMap((kind) =>
    (["fast", "default", "slow"] as const).map((speed) => ({
      token: `${kind}-${speed}`,
      standard: `${standard[kind][speed].duration} ms`,
      expressive: `${expressive[kind][speed].duration} ms`,
      rawStandard: raw.standard[kind][speed],
      rawExpressive: raw.expressive[kind][speed],
    })),
  );
};

/** Corpo da página /docs/movimento. SiteDocs carrega este módulo sob demanda (loadMotionDocs). */
export function MotionDocBody({ locale }: { locale: Locale }) {
  const t = { ...text[locale], sections: motionDocsMeta[locale].sections };
  return (
    <>
      <section id="o-que-e">
        <h2>{t.sections["o-que-e"]}</h2>
        <p>{t.what}</p>
        <p>{t.weight}</p>
      </section>
      <section id="ver">
        <h2>{t.sections.ver}</h2>
        <MotionShowcase locale={locale} />
      </section>
      <section id="instalar">
        <h2>{t.sections.instalar}</h2>
        <p>{t.install}</p>
        <CodeBlock label="main.tsx" language="tsx" code={motionImport} />
      </section>
      <section id="react">
        <h2>{t.sections.react}</h2>
        <p>{t.react}</p>
        <CodeBlock label="Hero.tsx" language="tsx" code={motionReactCode} />
        <p>{t.flip}</p>
        <CodeBlock label="Grid.tsx" language="tsx" code={motionFlipCode} />
      </section>
      <section id="molas">
        <h2>{t.sections.molas}</h2>
        <p>{t.springs}</p>
        <table>
          <thead>
            <tr>{t.table.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
          </thead>
          <tbody>
            {springRows().map((row) => (
              <tr key={row.token}>
                <td><code>{`--motion-spring-${row.token}`}</code></td>
                <td>{row.standard} · {row.rawStandard}</td>
                <td>{row.expressive} · {row.rawExpressive}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{t.css}</p>
        <CodeBlock label="app.css" language="css" code={motionCssCode} />
      </section>
      <section id="sem-react">
        <h2>{t.sections["sem-react"]}</h2>
        <p>{t.core}</p>
        <CodeBlock label="main.ts" language="ts" code={motionCoreCode} />
        <p>{t.route}</p>
      </section>
      <section id="galeria">
        <h2>{t.sections.galeria}</h2>
        <p>{t.gallery}</p>
        <CodeBlock label="gallery.ts" language="ts" code={motionGalleryCode} />
      </section>
      <section id="menu">
        <h2>{t.sections.menu}</h2>
        <p>{t.menu}</p>
        <CodeBlock label="menu.ts" language="ts" code={motionMenuCode} />
      </section>
      <section id="mobile">
        <h2>{t.sections.mobile}</h2>
        <p>{t.mobile}</p>
        <CodeBlock label="Screen.tsx" language="tsx" code={motionMobileCode} />
      </section>
      <section id="acessivel">
        <h2>{t.sections.acessivel}</h2>
        {t.a11y.map((item) => <p key={item}>{item}</p>)}
      </section>
      <section id="gsap">
        <h2>{t.sections.gsap}</h2>
        <p>{t.gsap}</p>
      </section>
    </>
  );
}
