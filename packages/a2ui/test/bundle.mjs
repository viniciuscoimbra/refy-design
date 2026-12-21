// Empacota o harness do teste para o navegador, com o CSS do refy e do catálogo.
// "@refy-design/web" é o código deste repo (src/), como no playground do site: as famílias novas
// entram no catálogo antes de a versão da web com elas chegar ao npm. React fica um só, o do pacote.
import { build } from "esbuild";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../../..");
const require = createRequire(import.meta.url);
const WEB = {
  "@refy-design/web": path.join(repo, "src/index.ts"),
  "@refy-design/web/tokens.css": path.join(repo, "src/tokens/tokens.css"),
  "@refy-design/web/global.css": path.join(repo, "src/styles/global.css"),
};

const monorepo = {
  name: "refy-monorepo",
  setup(b) {
    b.onResolve({ filter: /^@refy-design\/web(\/.*)?$/ }, (args) => {
      if (WEB[args.path]) return { path: WEB[args.path] };
      // styles.css é o CSS compilado do pacote; com o código-fonte, cada componente traz o seu.
      if (args.path === "@refy-design/web/styles.css") return { path: args.path, namespace: "refy-empty" };
      return undefined;
    });
    b.onLoad({ filter: /.*/, namespace: "refy-empty" }, () => ({ contents: "", loader: "css" }));
    b.onResolve({ filter: /^(react|react-dom)(\/.*)?$/ }, (args) => ({ path: require.resolve(args.path) }));
  },
};

export async function bundleHarness() {
  const result = await build({
    entryPoints: [path.join(here, "harness.tsx")],
    bundle: true,
    write: false,
    outdir: "out",
    format: "esm",
    platform: "browser",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"development"' },
    loader: { ".woff2": "empty", ".woff": "empty", ".ttf": "empty" },
    logLevel: "warning",
    plugins: [monorepo],
  });
  const pick = (ext) => result.outputFiles.filter((f) => f.path.endsWith(ext)).map((f) => f.text).join("\n");
  return { js: pick(".js"), css: pick(".css") };
}
