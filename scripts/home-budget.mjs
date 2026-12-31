// Peso da primeira carga da home (JS gzip) e quanto uma mudança soma à base, ANTES de ela entrar num
// trem. O orçamento estourou na 1.44.3 e tirou a Compatibilidade da 1.48.0, sempre descoberto com o
// conjunto montado, no meio da suíte de navegador. Aqui a conta sai em ~1 min, no job check do PR e no
// prepush:trem, e diz quanto ESTA mudança somou.
//
// Uso: node scripts/home-budget.mjs [dist-site] [--base <ref>]
//   Sem --base: mede o build e reprova acima do orçamento.
//   Com --base: mede também o site da base (outra árvore, num worktree temporário) e imprime o delta.
//   A medida da base fica em ~/.cache/refy-home-budget/<árvore>.json (REFY_HOME_BUDGET_CACHE troca a
//   pasta): os dois runners do Mac e o prepush leem a mesma, e a base só é construída uma vez por árvore.
//
// A conta é a mesma de tests/site-home-budget.spec.ts (que continua no navegador do CI): cada .js que a
// home pede ao próprio site até o título aparecer, com o requestIdleCallback desligado, gzip do Node.
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";

export function budgetFromSpec(text) {
  const match = text.match(/HOME_JS_GZIP_BUDGET\s*=\s*([\d_]+)/);
  if (!match) throw new Error("tests/site-home-budget.spec.ts sem HOME_JS_GZIP_BUDGET");
  return Number(match[1].replace(/_/g, ""));
}

export function verdict({ total, budget, base }) {
  const lines = [`JS da home: ${total} B gzip; orçamento ${budget} B; folga ${budget - total} B.`];
  if (base != null) {
    const delta = total - base;
    lines.push(`Esta mudança soma ${delta >= 0 ? "+" : ""}${delta} B à base (${base} B).`);
  }
  const ok = total <= budget;
  if (!ok) lines.push(`Acima do orçamento em ${total - budget} B: tire peso da primeira carga (o limite não muda).`);
  return { ok, text: lines.join("\n") };
}

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };

export async function measure(distArg) {
  const dist = resolve(distArg);
  if (!existsSync(join(dist, "index.html"))) throw new Error(`Falta ${dist}/index.html: rode npm run build:site antes.`);
  const fileFor = (pathname) => {
    const clean = decodeURIComponent(pathname).replace(/\/$/, "") || "/index";
    for (const candidate of [clean, `${clean}.html`, `${clean}/index.html`]) {
      const path = join(dist, candidate);
      if (existsSync(path) && statSync(path).isFile()) return path;
    }
    return join(dist, "index.html");
  };
  const server = createServer((req, res) => {
    const path = fileFor(new URL(req.url, "http://x").pathname);
    res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream", "cache-control": "no-store" });
    res.end(readFileSync(path));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => { window.requestIdleCallback = () => 0; });
    await page.route((url) => url.origin !== origin, (route) => route.abort());
    const seen = new Set();
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.origin === origin && url.pathname.endsWith(".js")) seen.add(url.pathname);
    });
    await page.goto(origin);
    await page.locator("#site-content h1").first().waitFor();
    const files = [...seen].map((path) => ({ path, gzip: gzipSync(readFileSync(join(dist, path))).length })).sort((a, b) => b.gzip - a.gzip);
    return { total: files.reduce((sum, file) => sum + file.gzip, 0), files };
  } finally {
    await browser.close();
    server.close();
  }
}

const sh = (cwd, cmd, args, env = {}) => execFileSync(cmd, args, { cwd, stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, ...env } });

async function measureBase(ref) {
  const tree = execFileSync("git", ["rev-parse", `${ref}^{tree}`], { encoding: "utf8" }).trim();
  const cacheDir = resolve(process.env.REFY_HOME_BUDGET_CACHE || join(homedir(), ".cache", "refy-home-budget"));
  const cacheFile = join(cacheDir, `${tree}.json`);
  if (existsSync(cacheFile)) return { tree, ...JSON.parse(readFileSync(cacheFile, "utf8")), cached: true };
  const dir = mkdtempSync(join(tmpdir(), "refy-home-base-"));
  try {
    sh(process.cwd(), "git", ["worktree", "add", "-q", "--detach", dir, ref]);
    sh(dir, "npm", ["ci", "--prefer-offline", "--no-audit", "--no-fund"]);
    sh(dir, "npm", ["run", "build:site"], { REFY_OG_CARDS: "copy" });
    const result = await measure(join(dir, "dist-site"));
    mkdirSync(cacheDir, { recursive: true });
    writeFileSync(cacheFile, JSON.stringify({ total: result.total, ref }, null, 2) + "\n");
    return { tree, total: result.total, cached: false };
  } finally {
    try { execFileSync("git", ["worktree", "remove", "--force", dir], { stdio: "ignore" }); } catch { rmSync(dir, { recursive: true, force: true }); }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const argv = process.argv.slice(2);
  const baseIndex = argv.indexOf("--base");
  const baseRef = baseIndex >= 0 ? argv[baseIndex + 1] : null;
  const dist = argv.find((arg, index) => !arg.startsWith("--") && index !== baseIndex + 1) ?? "dist-site";
  const budget = budgetFromSpec(readFileSync("tests/site-home-budget.spec.ts", "utf8"));
  try {
    const current = await measure(dist);
    let base = null;
    if (baseRef) {
      try {
        const measured = await measureBase(baseRef);
        base = measured.total;
        console.log(`Base ${baseRef} (árvore ${measured.tree.slice(0, 12)}${measured.cached ? ", do cache" : ""}): ${base} B.`);
      } catch (error) {
        console.log(`Não deu para medir a base ${baseRef} (${error.message.split("\n")[0]}); sigo só com o total.`);
      }
    }
    current.files.slice(0, 6).forEach((file) => console.log(`  ${file.gzip}\t${file.path}`));
    const result = verdict({ total: current.total, budget, base });
    console.log(result.text);
    if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `### Peso da home\n\n${result.text.replace(/\n/g, "\n\n")}\n`, { flag: "a" });
    process.exit(result.ok ? 0 : 1);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
