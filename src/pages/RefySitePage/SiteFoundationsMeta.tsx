// Índice dos Fundamentos: rótulo, descrição e sumário de cada página. Fica separado do
// corpo (SiteFoundations.tsx) porque a navegação, o SEO e a busca da Docs precisam dele
// na primeira carga, e o corpo com tabelas e amostras só baixa ao abrir a página.
import { Suspense, lazy } from "react";
import { translate } from "./i18n";
import type { Locale } from "./i18n";
import { TextPageLoading } from "./SiteLoading";
import type { DocPage } from "./docsMeta";

export type FoundationTopic = "cor" | "espaco" | "densidade" | "forma" | "elevacao" | "estados" | "acessibilidade" | "conteudo" | "direcao";
export const foundationTopics: FoundationTopic[] = ["cor", "espaco", "densidade", "forma", "elevacao", "estados", "acessibilidade", "conteudo", "direcao"];

type L3 = Record<Locale, string>;
// Só o português mora aqui: inglês e espanhol vêm de locales/en.json e es.json, que cada visita
// baixa só no próprio idioma. Este índice entra na primeira carga da home (via SiteDocs), e os três
// idiomas juntos estouravam o orçamento de 256.000 B. `over` cobre a tradução que difere do dicionário.
const l = (pt: string, over: Partial<Record<"en" | "es", string>> = {}): L3 => ({
  pt,
  get en() { return over.en ?? translate("en", pt); },
  get es() { return over.es ?? translate("es", pt); },
});

export const foundationMeta: Record<FoundationTopic, { label: L3; description: L3; sections: Array<[string, L3]> }> = {
  cor: {
    label: l("Cor"),
    description: l("Papéis de cor do Refy: superfície, texto, marca, estado e linha. O contraste de cada par vem medido."),
    sections: [
      ["papeis", l("Papéis")],
      ["superficies", l("Superfícies")],
      ["texto", l("Texto")],
      ["marca", l("Marca")],
      ["estado", l("Estado", { en: "Status" })],
      ["linhas", l("Linhas")],
      ["contraste", l("Contraste medido")],
      ["tema", l("No seu tema")],
    ],
  },
  espaco: {
    label: l("Espaço"),
    description: l("A escala de espaço do Refy, em passos de 4 px, e qual passo usar dentro do componente, entre blocos e entre seções."),
    sections: [
      ["escala", l("Escala")],
      ["regras", l("Qual passo usar")],
      ["componentes", l("Espaço dos componentes")],
    ],
  },
  densidade: {
    label: l("Densidade"),
    description: l("Os três níveis de densidade do Refy, compacto, padrão e confortável, os tokens que cada um muda e quando usar cada um."),
    sections: [
      ["niveis", l("Três níveis")],
      ["quando", l("Quando usar cada um")],
      ["tema", l("No seu tema")],
    ],
  },
  forma: {
    label: l("Forma"),
    description: l("Os raios de canto do Refy, qual componente usa cada um e como deixar a interface inteira mais reta ou mais redonda."),
    sections: [
      ["raios", l("Raios")],
      ["aninhado", l("Canto dentro de canto")],
      ["tema", l("No seu tema")],
    ],
  },
  elevacao: {
    label: l("Elevação", { en: "Elevation", es: "Elevación" }),
    description: l("Cinco sombras para o que flutua, superfícies em tom para o que não flutua, e a ordem das camadas de menu, diálogo, toast e tooltip."),
    sections: [
      ["sombras", l("Sombras")],
      ["camadas", l("Camadas")],
    ],
  },
  estados: {
    label: l("Estados"),
    description: l("Como cada controle do Refy responde ao mouse, ao teclado, ao toque e ao arrasto, e o que muda quando está selecionado ou desabilitado."),
    sections: [
      ["estados", l("Os seis estados")],
      ["pressionado", l("Camada do pressionado")],
      ["medido", l("Como é medido")],
    ],
  },
  acessibilidade: {
    label: l("Acessibilidade"),
    description: l("O que o Refy garante em foco, alto contraste, contraste, teclado e movimento, e o que fica com quem monta a tela."),
    sections: [
      ["foco", l("Foco visível")],
      ["alto-contraste", l("Alto contraste do Windows")],
      ["contraste", l("Contraste de cor")],
      ["teclado", l("Teclado")],
      ["movimento", l("Movimento reduzido")],
      ["conforto", l("Painel de conforto")],
      ["libras", l("Libras")],
      ["checklist", l("Checklist WCAG 2.2 AA")],
      ["declaracao", l("Declaração de acessibilidade")],
      ["voce", l("O que fica com você")],
    ],
  },
  conteudo: {
    label: l("Conteúdo"),
    description: l("Como escrever o texto da interface com o Refy: voz, botões, erros, estado vazio, confirmação, datas e números, e os textos que os componentes já trazem."),
    sections: [
      ["voz", l("Voz")],
      ["botoes", l("Botões e links")],
      ["erros", l("Mensagens de erro")],
      ["vazio", l("Estado vazio")],
      ["confirmacao", l("Confirmação")],
      ["numeros", l("Datas e números")],
      ["prontos", l("Textos prontos")],
    ],
  },
  direcao: {
    label: l("Direção", { en: "Writing direction", es: "Dirección de escritura" }),
    description: l("Árabe, hebraico e persa leem da direita para a esquerda. Com dir=\"rtl\", o Refy espelha."),
    sections: [
      ["ligar", l("Ligar")],
      ["exemplo", l("Lado a lado")],
      ["espelha", l("O que espelha")],
      ["nao-espelha", l("O que não espelha")],
      ["seu-css", l("No seu CSS")],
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
    get label() { return foundationMeta[topic].label[locale]; },
    group: "base",
    get description() { return foundationMeta[topic].description[locale]; },
    get sections() { return foundationMeta[topic].sections.map(([id, title]): [string, string] => [id, title[locale]]); },
    body: <FoundationBodyHost topic={topic} locale={locale} />,
  }]))]),
) as Record<Locale, Record<FoundationTopic, DocPage>>;
