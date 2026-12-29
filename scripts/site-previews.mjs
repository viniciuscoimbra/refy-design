// Gera site/previews/<ficha>.webp e site/previews/templates/<id>.webp: a prévia de cada família (a vitrine
// da ficha do site) e de cada template, no tema Refy claro. O tradutor (refy_translate) mostra essas
// imagens quando lista as partes da tela para a pessoa, e o build do site as publica em /previews/.
// Uso: depois de npm run build:site, node scripts/site-previews.mjs [dist-site] [--templates] [Família ou template...]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "@playwright/test";

const dist = resolve(process.argv[2] ?? "dist-site");
// --templates refaz só as prévias de template; nomes depois da pasta limitam a família ou o template.
const templatesOnly = process.argv.includes("--templates");
const only = new Set(process.argv.slice(3).filter((arg) => arg !== "--templates"));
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
const encode = async (png, file, maxWidth = 480) => {
  const data = await page.evaluate(async ([b64, maxWidth]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const width = Math.min(maxWidth, img.width);
    const canvas = Object.assign(document.createElement("canvas"), { width, height: Math.round((img.height * width) / img.width) });
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.72).split(",")[1];
  }, [png.toString("base64"), maxWidth]);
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
  if (templatesOnly || (only.size && !only.has(id))) continue;
  try {
    await page.goto(`${base}/componentes/${slugOf(id)}`, { waitUntil: "networkidle" });
    await page.locator("[class*=_preview]").first().waitFor({ timeout: 15_000 });
    const preview = await vitrine();
    await preview.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await shoot(preview, join(out, `${slugOf(id)}.webp`));
  } catch (error) { failed.push(`${id}: ${error.message.split("\n")[0]}`); }
}
// Prévia de template, uma por idioma: o leitor de inglês via a tela em português. O nome sem idioma
// (<id>.webp, <id>-390.webp) é o português, que o tradutor já cita; inglês e espanhol levam .en e .es.
// Computador: a tela num documento de 1024 px em densidade 2, recortada na largura do conteúdo
// (uma tela de coluna estreita deixava metade do quadro vazio), gravada com 960 × 600 para o cartão
// de 16:10 ficar nítido em tela 2x. Celular: a tela a 390 px, o topo de 600 px, em densidade 2,
// gravada com 600 px de largura. As capturas correm em paralelo, numa instância só do navegador.
const LOCALES = ["pt", "en", "es"];
const suffix = (lang) => (lang === "pt" ? "" : `.${lang}`);
const templateJobs = catalog.templates.filter(({ id }) => !only.size || only.has(id)).flatMap(({ id }) =>
  LOCALES.flatMap((lang) => [{ id, lang, phone: false }, { id, lang, phone: true }]));
// Recorte da captura de computador: as colunas com tinta (pixel diferente da borda da mesma linha
// em mais de 1,5% das linhas) dão a largura do conteúdo; o quadro guarda 16:10 a partir do topo.
const crop = (png) => page.evaluate(async (b64) => {
  const img = new Image();
  img.src = `data:image/png;base64,${b64}`;
  await img.decode();
  const source = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
  const context = source.getContext("2d", { willReadFrequently: true });
  context.drawImage(img, 0, 0);
  const { data } = context.getImageData(0, 0, img.width, img.height);
  const ink = new Uint32Array(img.width);
  let rows = 0;
  for (let y = 0; y < img.height; y += 2, rows++) {
    const edge = (y * img.width + 4) * 4;
    for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      if (Math.abs(data[i] - data[edge]) + Math.abs(data[i + 1] - data[edge + 1]) + Math.abs(data[i + 2] - data[edge + 2]) > 30) ink[x]++;
    }
  }
  const content = [...ink].map((count) => count > rows * 0.015);
  let left = content.indexOf(true), right = content.lastIndexOf(true);
  if (left < 0) { left = 0; right = img.width - 1; }
  const margin = 48, minimum = 1120;
  let width = Math.max(right - left + 2 * margin, minimum);
  let x = Math.max(0, Math.round((left + right) / 2 - width / 2));
  if (x + width > img.width) { width = Math.min(width, img.width); x = img.width - width; }
  let height = Math.round(width * 0.625);
  if (height > img.height) { height = img.height; width = Math.round(height / 0.625); x = Math.max(0, Math.min(x, img.width - width)); }
  const out = Object.assign(document.createElement("canvas"), { width: 960, height: 600 });
  const draw = out.getContext("2d");
  draw.imageSmoothingQuality = "high";
  draw.drawImage(source, x, 0, width, height, 0, 0, 960, 600);
  return out.toDataURL("image/webp", 0.72).split(",")[1];
}, png.toString("base64"));
const desktop = await browser.newContext({ viewport: { width: 1024, height: 640 }, deviceScaleFactor: 2, colorScheme: "light", reducedMotion: "reduce" });
const phone = await browser.newContext({ viewport: { width: 390, height: 600 }, deviceScaleFactor: 2, colorScheme: "light", reducedMotion: "reduce" });
const shootTemplate = async (tab, { id, lang, phone: small }) => {
  await tab.goto(`${base}/block-preview.html?refy-block=${id}&lang=${lang}`, { waitUntil: "networkidle" });
  await tab.waitForTimeout(800);
  const png = await tab.screenshot({ type: "png" });
  const file = join(out, "templates", `${id}${small ? "-390" : ""}${suffix(lang)}.webp`);
  if (small) await encode(png, file, 600);
  else writeFileSync(file, Buffer.from(await crop(png), "base64"));
};
const PARALLEL = Number(process.env.REFY_PREVIEW_PARALLEL || 6);
let next = 0;
await Promise.all(Array.from({ length: PARALLEL }, async () => {
  const tabs = { desktop: await desktop.newPage(), phone: await phone.newPage() };
  while (next < templateJobs.length) {
    const job = templateJobs[next++];
    try { await shootTemplate(job.phone ? tabs.phone : tabs.desktop, job); }
    catch (error) { failed.push(`${job.id} ${job.lang}${job.phone ? " (390)" : ""}: ${error.message.split("\n")[0]}`); }
  }
}));
await browser.close();
server.close();
if (failed.length) { console.error(`Sem prévia (${failed.length}):\n${failed.join("\n")}`); process.exitCode = 1; }
console.log(`OK: prévias em ${out}.`);
