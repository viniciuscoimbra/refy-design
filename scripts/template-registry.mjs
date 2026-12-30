// Templates para o catálogo da IA. A fonte é o mesmo blockRegistry que o site usa em /templates e
// no botão de copiar: o registro é montado com esbuild e carregado de verdade, então título,
// descrição, composição e arquivos saem iguais aos do site, sem uma segunda lista para divergir.
// Os textos do registro estão em português; inglês e espanhol vêm dos dicionários do site.
import { build } from "esbuild";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export async function loadTemplates(root) {
  const result = await build({
    entryPoints: [join(root, "src/pages/PlaygroundPage/blockRegistry.tsx")],
    absWorkingDir: root,
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    jsx: "automatic",
    logLevel: "error",
    // Os componentes são importados, nunca renderizados: o que importa é o texto do registro.
    external: ["react", "react-dom", "react/jsx-runtime", "d3*"],
    plugins: [
      {
        name: "raw-and-assets",
        setup(b) {
          b.onResolve({ filter: /\?raw$/ }, (a) => ({ path: join(a.resolveDir, a.path.replace(/\?raw$/, "")), namespace: "raw" }));
          b.onLoad({ filter: /.*/, namespace: "raw" }, (a) => ({ contents: readFileSync(a.path, "utf8"), loader: "text" }));
          b.onResolve({ filter: /\.(css|webp|png|jpe?g|svg|woff2?|webm|mp4|mp3|vtt)$/ }, (a) => ({ path: a.path, namespace: "asset" }));
          b.onLoad({ filter: /.*/, namespace: "asset" }, () => ({ contents: "export default new Proxy({}, { get: (_, key) => String(key) });", loader: "js" }));
        },
      },
    ],
  });
  // Fica dentro de node_modules para o import resolver react a partir da raiz do projeto.
  const dir = join(root, "node_modules/.cache/refy-templates");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `registry-${process.pid}.mjs`);
  try {
    writeFileSync(file, result.outputFiles[0].text);
    const { blockRegistry } = await import(pathToFileURL(file).href);
    return blockRegistry.map(({ id, title, category, description, composition, featured, files, preview }) => ({
      id,
      title,
      category,
      description,
      composition: String(composition ?? "").split("·").map((part) => part.trim()).filter(Boolean),
      featured: Boolean(featured),
      files,
      preview,
    }));
  } finally {
    rmSync(file, { force: true });
  }
}
