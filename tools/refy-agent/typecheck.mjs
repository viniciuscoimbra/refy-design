import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";

// Roda o `tsc` do projeto sobre a tela, para a IA ver o erro de tipo antes de entregar. A conferência
// do contrato lê a ficha, mas não pega `.slice` num `string | Date` nem o campo que falta num item:
// na medição da 1.20.0 esses erros só apareciam quando alguém compilava. O binário (e não a API) vale
// para o TypeScript 5 e para o 7, que não tem mais a API JS de compilação.
// O tempo limite cobre a primeira carga do lib.dom; uma tela típica fica em 2 a 4 s.
const TIMEOUT_MS = 60_000;
const LINE = /^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/;

function tscFor(roots) {
  for (const root of roots) {
    try {
      const require = createRequire(join(root, "package.json"));
      const manifest = require.resolve("typescript/package.json");
      const { bin, version } = JSON.parse(readFileSync(manifest, "utf8"));
      const tsc = typeof bin === "string" ? bin : bin?.tsc;
      if (tsc) return { tsc: join(dirname(manifest), tsc), version };
    } catch {}
  }
  return null;
}

function run(tsc, args, cwd) {
  return new Promise((done) => {
    execFile(process.execPath, [tsc, ...args], { cwd, timeout: TIMEOUT_MS, maxBuffer: 8 * 1024 * 1024 }, (error, stdout, stderr) =>
      done({ timedOut: Boolean(error?.killed), output: `${stdout}\n${stderr}` }));
  });
}

/** Erros de tipo, com caminho relativo a `base`. Linhas de continuação do tsc entram na mensagem anterior. */
export function parseTscOutput(output, base, rename = (file) => file) {
  const errors = [];
  for (const line of output.split(/\r?\n/)) {
    const match = LINE.exec(line);
    if (match) {
      const [, file, row, column, code, message] = match;
      const absolute = isAbsolute(file) ? file : resolve(base, file);
      errors.push({ file: rename(relative(base, absolute).split("\\").join("/")), line: Number(row), column: Number(column), code, message });
    } else if (errors.length && /^\s{2,}\S/.test(line)) errors.at(-1).message += `\n${line.trim()}`;
  }
  return errors;
}

// Opções de uma tela solta: as do Vite com React e TypeScript, que é o que `refy init` monta.
const SCREEN_OPTIONS = {
  target: "ES2022", lib: ["ES2022", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "Bundler",
  jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: true, types: [],
};

/**
 * Confere os tipos de uma tela (`code`) ou de arquivos do projeto (`files`) com o TypeScript instalado.
 * Uma tela solta vai para uma pasta temporária e resolve `@refy-design/web`, `react` e `@types/react`
 * pelo `node_modules` do projeto (ou do pacote, quando o projeto não tem). Arquivos do projeto usam o
 * `tsconfig.json` da raiz, quando existe, e só os erros desses arquivos voltam.
 */
export async function typeCheck({ code, filename = "Tela.tsx", files, root, roots }) {
  const found = tscFor(roots);
  if (!found) return { ran: false, reason: "TypeScript não instalado no projeto: npm install --save-dev typescript." };
  const temp = mkdtempSync(join(tmpdir(), "refy-tipos-"));
  try {
    let config, base, wanted;
    if (typeof code === "string") {
      const name = basename(filename);
      writeFileSync(join(temp, name), code);
      // `node_modules` da pasta temporária aponta para o do projeto: assim `react` acha `@types/react`
      // pela resolução normal, o que um `paths` não faz (ele para no index.js sem tipos).
      const own = roots.find((r) => existsSync(join(r, "node_modules", "@refy-design", "web", "package.json")));
      const host = own ?? roots.find((r) => existsSync(join(r, "node_modules")));
      if (host) symlinkSync(join(host, "node_modules"), join(temp, "node_modules"), "junction");
      // Rodando de dentro do próprio pacote (o repositório do refy), ele não está no próprio node_modules.
      const self = !own && roots.find((r) => existsSync(join(r, "package.json")) && JSON.parse(readFileSync(join(r, "package.json"), "utf8")).name === "@refy-design/web");
      config = {
        compilerOptions: { ...SCREEN_OPTIONS, ...(self ? { paths: { "@refy-design/web": [self], "@refy-design/web/*": [`${self}/*`] } } : {}) },
        files: [join(temp, name)],
      };
      base = temp;
      wanted = new Set([name]);
    } else {
      const project = join(root, "tsconfig.json");
      const absolute = files.map((file) => resolve(root, file));
      config = existsSync(project)
        ? { extends: project, compilerOptions: { noEmit: true, incremental: false, composite: false }, files: absolute, include: [] }
        : { compilerOptions: { ...SCREEN_OPTIONS }, files: absolute };
      base = root;
      wanted = new Set(absolute.map((file) => relative(root, file).split("\\").join("/")));
    }
    const tsconfig = join(temp, "tsconfig.refy-validate.json");
    writeFileSync(tsconfig, JSON.stringify(config));
    const { timedOut, output } = await run(found.tsc, ["-p", tsconfig, "--pretty", "false"], base);
    if (timedOut) return { ran: false, typescript: found.version, reason: `O TypeScript passou de ${TIMEOUT_MS / 1000} s e foi parado.` };
    const all = parseTscOutput(output, base);
    const errors = all.filter((e) => wanted.has(e.file));
    const configError = /error TS(5\d{3}|6\d{3}):/.exec(output);
    if (!all.length && configError) return { ran: false, typescript: found.version, reason: output.trim().split("\n")[0] };
    return { ran: true, typescript: found.version, errors, ...(all.length > errors.length ? { otherFiles: all.length - errors.length } : {}) };
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
