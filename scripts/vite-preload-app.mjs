// A entrada do site espera o dicionário do idioma antes de importar site/app.tsx (há texto traduzido
// no nível de módulo), e o Vite só pede os pedaços de um import dinâmico quando ele é chamado. No
// celular isso eram três idas e voltas em série antes do primeiro quadro: entrada, dicionário, app.
// Aqui o index.html do site já declara o app e os pedaços que ele importa sem esperar, para o
// navegador baixar tudo junto. Baixar não executa: a ordem de execução continua a da entrada.
export function preloadApp({ entry = "site/app.tsx", html = "index.html" } = {}) {
  return {
    name: "refy:preload-app",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_source, ctx) {
        if (!ctx.bundle || !ctx.filename.endsWith(`/${html}`)) return;
        const chunks = Object.values(ctx.bundle).filter((item) => item.type === "chunk");
        // O pedaço de um import dinâmico pode vir sem facadeModuleId; o módulo da entrada está nele.
        const app = chunks.find((chunk) => chunk.isDynamicEntry && chunk.moduleIds.some((id) => id.endsWith(`/${entry}`)));
        if (!app) throw Error(`preloadApp: nenhum pedaço com a entrada ${entry}; o site mudou de forma.`);
        const files = new Set();
        const styles = new Set();
        const visit = (file) => {
          if (files.has(file)) return;
          files.add(file);
          const chunk = ctx.bundle[file];
          chunk.viteMetadata?.importedCss.forEach((css) => styles.add(css));
          chunk.imports.forEach(visit);
        };
        visit(app.fileName);
        // O que a entrada já declara (o próprio pedaço dela e os imports estáticos) fica como está.
        const declared = new Set([ctx.chunk?.fileName, ...(ctx.chunk?.imports ?? [])]);
        const declaredCss = new Set([...declared].flatMap((file) => [...(ctx.bundle[file]?.viteMetadata?.importedCss ?? [])]));
        const link = (rel, file, extra = {}) => ({ tag: "link", attrs: { rel, href: `/${file}`, crossorigin: true, ...extra }, injectTo: "head" });
        return [
          ...[...files].filter((file) => !declared.has(file)).map((file) => link("modulepreload", file)),
          ...[...styles].filter((file) => !declaredCss.has(file)).map((file) => link("preload", file, { as: "style" })),
        ];
      },
    },
  };
}
