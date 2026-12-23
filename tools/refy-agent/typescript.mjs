import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

// O check só precisa do parser. O TypeScript 5 entrega isso no próprio módulo; o 7 não tem mais o
// módulo JS clássico e expõe o parser por `typescript/sync` (processo nativo) com os guardas em
// `typescript/ast/is`. Este adaptador devolve as mesmas funções nos dois casos.
// `npm install typescript` instala o 7 desde 2026; sem o adaptador o check recusava rodar.
export async function loadTypeScript(roots) {
  for (const root of roots) {
    let require;
    try {
      require = createRequire(join(root, "package.json"));
    } catch {
      continue;
    }
    try {
      const ts = require("typescript");
      if (typeof ts.createSourceFile === "function") return Object.assign(Object.create(ts), { close() {} });
    } catch {}
    try {
      return await nativeTypeScript(require);
    } catch {}
  }
  return null;
}

async function nativeTypeScript(require) {
  const load = (name) => import(pathToFileURL(require.resolve(name)).href);
  const [{ API }, is, ast] = await Promise.all([
    load("typescript/sync"),
    load("typescript/ast/is"),
    load("typescript/ast"),
  ]);
  let api;
  const leases = [];
  return {
    ...is,
    version: require("typescript/package.json").version,
    SyntaxKind: ast.SyntaxKind,
    ScriptKind: ast.ScriptKind,
    ScriptTarget: ast.ScriptTarget,
    createSourceFile(fileName, text) {
      api ??= new API({ cwd: process.cwd() });
      const { sourceFile, lease } = api.createSourceFile(fileName, text, {});
      if (lease) leases.push(lease);
      // O parser nativo não devolve os erros de sintaxe por este caminho; o typecheck do projeto pega.
      if (!sourceFile.parseDiagnostics) Object.defineProperty(sourceFile, "parseDiagnostics", { value: [] });
      return sourceFile;
    },
    forEachChild: (node, visit) => node.forEachChild(visit),
    flattenDiagnosticMessageText: (message) => (typeof message === "string" ? message : message?.messageText ?? ""),
    close() {
      for (const lease of leases.splice(0)) lease.dispose?.();
      api?.close?.();
      api = undefined;
    },
  };
}
