// Índice dos Fundamentos: rótulo, descrição e sumário de cada página. Fica separado do
// corpo (SiteFoundations.tsx) porque a navegação, o SEO e a busca da Docs precisam dele
// na primeira carga, e o corpo com tabelas e amostras só baixa ao abrir a página.
import { Suspense, lazy } from "react";
import type { Locale } from "./i18n";
import { TextPageLoading } from "./SiteLoading";
import type { DocPage } from "./SiteDocs";

export type FoundationTopic = "cor" | "espaco" | "densidade" | "forma" | "elevacao" | "estados" | "acessibilidade" | "conteudo";
export const foundationTopics: FoundationTopic[] = ["cor", "espaco", "densidade", "forma", "elevacao", "estados", "acessibilidade", "conteudo"];

type L3 = Record<Locale, string>;
const l = (pt: string, en: string, es: string): L3 => ({ pt, en, es });

export const foundationMeta: Record<FoundationTopic, { label: L3; description: L3; sections: Array<[string, L3]> }> = {
  cor: {
    label: l("Cor", "Color", "Color"),
    description: l("Papéis de cor do refy: superfície, texto, marca, estado e linha. O contraste de cada par vem medido.", "refy color roles: surface, text, brand, status and line. The contrast of each pair is measured.", "Roles de color de refy: superficie, texto, marca, estado y línea. El contraste de cada par viene medido."),
    sections: [
      ["papeis", l("Papéis", "Roles", "Roles")],
      ["superficies", l("Superfícies", "Surfaces", "Superficies")],
      ["texto", l("Texto", "Text", "Texto")],
      ["marca", l("Marca", "Brand", "Marca")],
      ["estado", l("Estado", "Status", "Estado")],
      ["linhas", l("Linhas", "Lines", "Líneas")],
      ["contraste", l("Contraste medido", "Measured contrast", "Contraste medido")],
      ["tema", l("No seu tema", "In your theme", "En tu tema")],
    ],
  },
  espaco: {
    label: l("Espaço", "Space", "Espacio"),
    description: l("A escala de espaço do refy, em passos de 4 px, e qual passo usar dentro do componente, entre blocos e entre seções.", "The refy space scale, in 4 px steps, and which step to use inside a component, between blocks and between sections.", "La escala de espacio de refy, en pasos de 4 px, y qué paso usar dentro del componente, entre bloques y entre secciones."),
    sections: [
      ["escala", l("Escala", "Scale", "Escala")],
      ["regras", l("Qual passo usar", "Which step to use", "Qué paso usar")],
      ["componentes", l("Espaço dos componentes", "Component space", "Espacio de los componentes")],
    ],
  },
  densidade: {
    label: l("Densidade", "Density", "Densidad"),
    description: l("Os três níveis de densidade do refy, compacto, padrão e confortável, os tokens que cada um muda e quando usar cada um.", "The three refy density levels, compact, default and comfortable, the tokens each one changes and when to use each.", "Los tres niveles de densidad de refy, compacto, por defecto y cómodo, los tokens que cambia cada uno y cuándo usar cada uno."),
    sections: [
      ["niveis", l("Três níveis", "Three levels", "Tres niveles")],
      ["quando", l("Quando usar cada um", "When to use each", "Cuándo usar cada uno")],
      ["tema", l("No seu tema", "In your theme", "En tu tema")],
    ],
  },
  forma: {
    label: l("Forma", "Shape", "Forma"),
    description: l("Os raios de canto do refy, qual componente usa cada um e como deixar a interface inteira mais reta ou mais redonda.", "The refy corner radii, which component uses each one and how to make the whole interface squarer or rounder.", "Los radios de esquina de refy, qué componente usa cada uno y cómo dejar toda la interfaz más recta o más redonda."),
    sections: [
      ["raios", l("Raios", "Radii", "Radios")],
      ["aninhado", l("Canto dentro de canto", "Corner inside corner", "Esquina dentro de esquina")],
      ["tema", l("No seu tema", "In your theme", "En tu tema")],
    ],
  },
  elevacao: {
    label: l("Elevação e camadas", "Elevation and layers", "Elevación y capas"),
    description: l("Cinco sombras para o que flutua, superfícies em tom para o que não flutua, e a ordem das camadas de menu, diálogo, toast e tooltip.", "Five shadows for what floats, tonal surfaces for what does not, and the stacking order of menu, dialog, toast and tooltip.", "Cinco sombras para lo que flota, superficies en tono para lo que no flota, y el orden de capas de menú, diálogo, toast y tooltip."),
    sections: [
      ["sombras", l("Sombras", "Shadows", "Sombras")],
      ["camadas", l("Camadas", "Layers", "Capas")],
    ],
  },
  estados: {
    label: l("Estados", "States", "Estados"),
    description: l("Como cada controle do refy responde ao mouse, ao teclado, ao toque e ao arrasto, e o que muda quando está selecionado ou desabilitado.", "How every refy control responds to mouse, keyboard, touch and drag, and what changes when it is selected or disabled.", "Cómo responde cada control de refy al mouse, al teclado, al toque y al arrastre, y qué cambia cuando está seleccionado o deshabilitado."),
    sections: [
      ["estados", l("Os seis estados", "The six states", "Los seis estados")],
      ["pressionado", l("Camada do pressionado", "Pressed layer", "Capa del presionado")],
      ["medido", l("Como é medido", "How it is measured", "Cómo se mide")],
    ],
  },
  acessibilidade: {
    label: l("Acessibilidade", "Accessibility", "Accesibilidad"),
    description: l("O que o refy garante em foco, alto contraste, contraste, teclado e movimento, e o que fica com quem monta a tela.", "What refy guarantees for focus, high contrast, contrast, keyboard and motion, and what stays with whoever builds the screen.", "Lo que refy garantiza en foco, alto contraste, contraste, teclado y movimiento, y lo que queda con quien arma la pantalla."),
    sections: [
      ["foco", l("Foco visível", "Visible focus", "Foco visible")],
      ["alto-contraste", l("Alto contraste do Windows", "Windows high contrast", "Alto contraste de Windows")],
      ["contraste", l("Contraste de cor", "Color contrast", "Contraste de color")],
      ["teclado", l("Teclado", "Keyboard", "Teclado")],
      ["movimento", l("Movimento reduzido", "Reduced motion", "Movimiento reducido")],
      ["voce", l("O que fica com você", "What stays with you", "Lo que queda contigo")],
    ],
  },
  conteudo: {
    label: l("Conteúdo", "Content", "Contenido"),
    description: l("Como escrever o texto da interface com o refy: voz, botões, erros, estado vazio, confirmação, datas e números, e os textos que os componentes já trazem.", "How to write interface text with refy: voice, buttons, errors, empty states, confirmation, dates and numbers, and the text the components already bring.", "Cómo escribir el texto de la interfaz con refy: voz, botones, errores, estado vacío, confirmación, fechas y números, y los textos que ya traen los componentes."),
    sections: [
      ["voz", l("Voz", "Voice", "Voz")],
      ["botoes", l("Botões e links", "Buttons and links", "Botones y enlaces")],
      ["erros", l("Mensagens de erro", "Error messages", "Mensajes de error")],
      ["vazio", l("Estado vazio", "Empty state", "Estado vacío")],
      ["confirmacao", l("Confirmação", "Confirmation", "Confirmación")],
      ["numeros", l("Datas e números", "Dates and numbers", "Fechas y números")],
      ["prontos", l("Textos prontos", "Built-in text", "Textos incluidos")],
    ],
  },
};

/** Títulos das seções de uma página, por id, no idioma pedido. */
export const foundationHeadings = (topic: FoundationTopic, locale: Locale): Record<string, string> =>
  Object.fromEntries(foundationMeta[topic].sections.map(([id, title]) => [id, title[locale]]));

type Body = typeof import("./SiteFoundations");
let body: Body | undefined;
let bodyLoading: Promise<Body> | undefined;
/** Baixa o corpo dos Fundamentos. O HTML estático chama antes de renderizar. */
export const loadFoundations = () => (bodyLoading ??= import("./SiteFoundations").then((module) => (body = module)));

const LazyBody = lazy(() => loadFoundations().then((module) => ({ default: module.FoundationBody })));

function FoundationBodyHost({ topic, locale }: { topic: FoundationTopic; locale: Locale }) {
  if (body) return <body.FoundationBody topic={topic} locale={locale} />;
  return <Suspense fallback={<TextPageLoading page={false} />}><LazyBody topic={topic} locale={locale} /></Suspense>;
}

export const foundationPages: Record<Locale, Record<FoundationTopic, DocPage>> = Object.fromEntries(
  (["pt", "en", "es"] as const).map((locale) => [locale, Object.fromEntries(foundationTopics.map((topic) => [topic, {
    label: foundationMeta[topic].label[locale],
    group: "base",
    description: foundationMeta[topic].description[locale],
    sections: foundationMeta[topic].sections.map(([id, title]): [string, string] => [id, title[locale]]),
    body: <FoundationBodyHost topic={topic} locale={locale} />,
  }]))]),
) as Record<Locale, Record<FoundationTopic, DocPage>>;
