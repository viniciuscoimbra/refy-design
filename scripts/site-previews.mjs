// Gera site/previews/<ficha>.webp e site/previews/templates/<id>.webp: a prévia de cada família (a vitrine
// da ficha do site) e de cada template, no tema Refy claro. O tradutor (refy_translate) mostra essas
// imagens quando lista as partes da tela para a pessoa, e o build do site as publica em /previews/.
// Uso: depois de npm run build:site, node scripts/site-previews.mjs [dist-site] [Família ou template...]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "@playwright/test";

const dist = resolve(process.argv[2] ?? "dist-site");
const only = new Set(process.argv.slice(3));
if (!existsSync(join(dist, "index.html"))) throw Error(`${dist} não tem o site; rode npm run build:site antes.`);
const catalog = JSON.parse(readFileSync("ai/catalog.json", "utf8"));
const slugOf = (id) => id.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".webm": "video/webm" };
// URL limpa como na Cloudflare: /componentes/button serve componentes/button.html.
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const candidates = [path, `${path}.html`, join(path, "index.html")].map((p) => join(dist, p));
  const file = candidates.find((p) => p.startsWith(dist) && existsSync(p) && statSync(p).isFile());
  if (!file) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

const out = resolve("site/previews");
mkdirSync(join(out, "templates"), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.REFY_CHROMIUM || undefined });
const context = await browser.newContext({ viewport: { width: 960, height: 900 }, deviceScaleFactor: 1, locale: "pt-BR", colorScheme: "light", reducedMotion: "reduce" });
const page = await context.newPage();
const failed = [];
// O Chromium codifica o WebP: a captura em PNG vai para um canvas de 480 px de largura, sem
// dependência de imagem no projeto. 480 px é o dobro do que a lista de partes mostra.
const encode = async (png, file) => {
  const data = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const width = Math.min(480, img.width);
    const canvas = Object.assign(document.createElement("canvas"), { width, height: Math.round((img.height * width) / img.width) });
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.72).split(",")[1];
  }, png.toString("base64"));
  writeFileSync(file, Buffer.from(data, "base64"));
};
const shoot = async (target, file) => {
  const box = await target.boundingBox();
  if (!box || box.height < 8) throw Error("vitrine vazia");
  await encode(await page.screenshot({ type: "png", clip: { x: box.x, y: box.y, width: Math.min(box.width, 960), height: Math.min(box.height, 540) } }), file);
};
// A vitrine é o conteúdo da prévia; quando ele é fino demais (uma barra de 6 px) ou a ficha usa o
// quadro de prévia antigo, a captura pega a moldura inteira.
const vitrine = async () => {
  const content = page.locator("[class*=_previewContent_]").first();
  if (await content.count()) {
    const box = await content.boundingBox();
    if (box && box.height >= 24) return content;
    return content.locator("xpath=..");
  }
  return page.locator("[class*=_preview_]").first();
};

for (const { id } of catalog.components) {
  if (only.size && !only.has(id)) continue;
  try {
    await page.goto(`${base}/componentes/${slugOf(id)}`, { waitUntil: "networkidle" });
    await page.locator("[class*=_preview]").first().waitFor({ timeout: 15_000 });
    const preview = await vitrine();
    await preview.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await shoot(preview, join(out, `${slugOf(id)}.webp`));
  } catch (error) { failed.push(`${id}: ${error.message.split("\n")[0]}`); }
}
await page.setViewportSize({ width: 960, height: 600 });
for (const { id } of catalog.templates) {
  if (only.size && !only.has(id)) continue;
  try {
    await page.goto(`${base}/block-preview.html?refy-block=${id}&lang=pt`, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    await encode(await page.screenshot({ type: "png" }), join(out, "templates", `${id}.webp`));
  } catch (error) { failed.push(`${id}: ${error.message.split("\n")[0]}`); }
}
await browser.close();
server.close();
if (failed.length) { console.error(`Sem prévia (${failed.length}):\n${failed.join("\n")}`); process.exitCode = 1; }
console.log(`OK: prévias em ${out}.`);
