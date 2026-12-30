#!/usr/bin/env node
// Régua automática dos templates, medida no site construído (dist-site), no tema do site.
// Cada template é aberto numa moldura do tamanho da tela (320, 390 e 1440 px) e reprova:
//   margem    item do celular que começa antes da margem do tema, ou que começa um pouco depois
//             dela sem caixa própria (o recuo de 10 px da fileira de categorias do delivery);
//   contraste texto sobre foto abaixo de 4,5:1, ou título (24 px, ou 18,66 px em negrito) abaixo
//             de 3:1, medido no pixel de fundo menos favorável do retângulo de cada linha;
//   fileira   cartões lado a lado com fotos de alturas diferentes ou preços em alturas diferentes;
//   fonte     texto numa família que não é a do corpo, a do título nem a mono do tema;
//   320       rolagem lateral a 320 px;
//   vazio     mais da metade da primeira tela do celular sem nada desenhado.
// A cor pedida que nenhum tema define é conferida à parte, no código (scripts/check-theme-vars.mjs).
//
// Uso: node scripts/template-quality.mjs dist-site [ids...] [--json saída.json] [--shots pasta]
//      [--theme src/themes/x.json] [--mode light|dark] [--lang pt|en|es]
// O padrão é o tema do site, claro, em português; as outras combinações servem para varredura.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
const jsonOut = flag("--json");
const shots = flag("--shots");
const workers = Number(flag("--workers") ?? 4);
const themeFile = flag("--theme") ?? "src/themes/refy-site.json";
const mode = flag("--mode") ?? "light";
const lang = flag("--lang") ?? "pt";
const root = resolve(args.shift() ?? "dist-site");
const theme = JSON.parse(readFileSync(themeFile, "utf8"));
const ids = args.length ? args : readdirSync("ai/templates").filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff" };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  try {
    const file = join(root, path.endsWith("/") ? path + "index.html" : path);
    const body = readFileSync(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404); res.end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}`;

/** Corre dentro da prévia: devolve o que dá para medir sem foto. */
function inspect({ width }) {
  const scope = document.querySelector("[data-refy-scope]");
  const doc = document.documentElement;
  const css = (el) => getComputedStyle(el);
  const probe = (prop, value) => { const p = document.createElement("div"); p.style[prop] = value; scope.appendChild(p); const v = css(p)[prop]; p.remove(); return v; };
  const margin = parseFloat(probe("paddingLeft", "var(--page-margin-phone, var(--space-4))"));
  const fonts = ["var(--font-body)", "var(--font-heading, var(--font-body))", "var(--font-mono)"].map((f) => probe("fontFamily", f));
  const alpha = (c) => { const m = c.match(/[\d.]+/g); return !m ? 0 : m.length > 3 ? Number(m[3]) : 1; };
  const visible = (el, r) => r.width > 0.5 && r.height > 0.5 && css(el).visibility !== "hidden" && Number(css(el).opacity) > 0.05 && !el.closest("[aria-hidden='true'] svg");
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const boxed = (el) => { const s = css(el); return alpha(s.backgroundColor) > 0.05 || s.backgroundImage !== "none" || [s.borderLeftWidth, s.borderTopWidth, s.borderBottomWidth, s.borderRightWidth].some((w) => parseFloat(w) > 0) || s.boxShadow !== "none" || s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0; };
  const leaves = [];
  for (const el of scope.querySelectorAll("*")) {
    if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
    const tag = el.tagName.toLowerCase();
    const media = ["img", "svg", "video", "canvas", "input", "textarea", "select", "picture"].includes(tag);
    if (!media && !ownText(el)) continue;
    const r = el.getBoundingClientRect();
    if (!visible(el, r)) continue;
    if (css(el).position === "fixed") continue;
    // Texto só para leitor de tela (1 px recortado) não aparece na foto.
    if (!media && (r.width <= 2 || r.height <= 2 || css(el).clip !== "auto" && css(el).position === "absolute")) continue;
    leaves.push({ el, r, tag, media });
  }
  const label = (el) => (el.getAttribute("aria-label") || el.textContent || el.getAttribute("alt") || el.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
  const out = { margin, fonts, overflow: doc.scrollWidth - width, issues: [], overPhoto: [] };
  // Margem: só no celular, só para o que está na faixa de entrada da página.
  if (width <= 420) {
    const seen = new Set();
    for (const { el, r } of leaves) {
      const x = r.left + doc.scrollLeft;
      if (x < 0.5 || x > margin + 12) continue;
      if (Math.abs(x - margin) <= 1) continue;
      // Ícone: o desenho tem folga dentro da caixa do svg; até 5 px de diferença é a folga.
      if (el.tagName.toLowerCase() === "svg" && Math.abs(x - margin) <= 5) continue;
      // Centrado numa coluna que começa na margem (o pódio, um botão centrado) está certo.
      { let a = el.parentElement, centered = false; while (a && a !== scope) { const ar = a.getBoundingClientRect(); if (Math.abs(ar.left + doc.scrollLeft - margin) <= 1) { centered = Math.abs((ar.left + ar.right) / 2 - (r.left + r.right) / 2) <= 2; break; } a = a.parentElement; } if (centered) continue; }
      // Dentro de uma caixa (cartão, campo, botão) o recuo é da caixa, não da página.
      let a = el.parentElement, inBox = false;
      while (a && a !== scope) { const ar = a.getBoundingClientRect(); if (ar.left < x - 1 && ar.left > -1 && boxed(a)) { inBox = true; break; } a = a.parentElement; }
      if (boxed(el) && el.tagName !== "IMG") inBox = inBox || x > margin;
      if (inBox) continue;
      const key = Math.round(x) + label(el);
      if (seen.has(key)) continue;
      seen.add(key);
      out.issues.push({ kind: "margem", detail: `começa em ${Math.round(x)} px, margem ${margin} px`, text: label(el) });
    }
  }
  // Fonte.
  const badFonts = new Map();
  for (const { el, media, tag } of leaves) {
    if (media && tag !== "input" && tag !== "textarea" && tag !== "select") continue;
    // O botão do Google segue a marca dele, com a fonte que o Google pede.
    if (el.closest("[data-refy-auth-provider]")) continue;
    // O logotipo do refy com o símbolo é um desenho fixo, na fonte dele, em qualquer tema.
    if (el.closest("[class*='withSymbol']")) continue;
    const f = css(el).fontFamily;
    if (fonts.includes(f)) continue;
    if (!badFonts.has(f)) badFonts.set(f, label(el));
  }
  for (const [f, t] of badFonts) out.issues.push({ kind: "fonte", detail: f, text: t });
  // Fileiras de cartões: irmãos lado a lado, cada um com foto.
  const rows = new Set();
  for (const parent of scope.querySelectorAll("*")) {
    const kids = [...parent.children].filter((k) => { const r = k.getBoundingClientRect(); return r.width > 40 && r.height > 40; });
    if (kids.length < 2) continue;
    // Mosaico (linhas de grade miúdas, cada foto ocupando quantas precisar) tem alturas diferentes de propósito.
    if (parseFloat(css(parent).gridAutoRows) < 20) continue;
    const groups = new Map();
    for (const k of kids) { const t = Math.round(k.getBoundingClientRect().top); if (!groups.has(t)) groups.set(t, []); groups.get(t).push(k); }
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      // Cartões de uma fileira têm a mesma largura e uma foto cada; mosaico e grade de fotos ficam fora.
      const ws = g.map((k) => k.getBoundingClientRect().width);
      if (Math.max(...ws) - Math.min(...ws) > 2) continue;
      if (g.some((k) => [...k.querySelectorAll("img")].filter((i) => i.getBoundingClientRect().width > 60).length !== 1)) continue;
      const photos = g.map((k) => [...k.querySelectorAll("img")].filter((i) => i.getBoundingClientRect().width > 60).sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0]);
      if (photos.some((p) => !p)) continue;
      // A foto que se vê é o recorte do contêiner: um zoom por transform dentro de um recorte redondo com overflow
      // escondido mede 239 px na caixa e aparece com 92, igual às vizinhas.
      const seen = (el) => {
        let { top, bottom } = el.getBoundingClientRect();
        for (let a = el.parentElement; a && a !== scope; a = a.parentElement) {
          if (css(a).overflow === "visible") continue;
          const r = a.getBoundingClientRect();
          top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom);
        }
        return { top, height: Math.max(0, bottom - top) };
      };
      const hs = photos.map((p) => seen(p).height);
      const tops = photos.map((p) => seen(p).top);
      const key = label(g[0]);
      if (Math.max(...hs) - Math.min(...hs) > 1.5 && !rows.has("h" + key)) { rows.add("h" + key); out.issues.push({ kind: "fileira", detail: `fotos com ${hs.map(Math.round).join("/")} px de altura`, text: key }); }
      else if (Math.max(...tops) - Math.min(...tops) > 1.5 && !rows.has("t" + key)) { rows.add("t" + key); out.issues.push({ kind: "fileira", detail: `fotos começam em alturas diferentes (${tops.map((t) => Math.round(t)).join("/")})`, text: key }); }
      const prices = g.map((k) => [...k.querySelectorAll("*")].find((e) => ownText(e) && /(R\$|US\$|€|£|\$)\s?\d/.test(e.textContent) && e.getBoundingClientRect().height > 0));
      if (prices.every(Boolean)) {
        const pb = prices.map((p) => p.getBoundingClientRect().top);
        if (Math.max(...pb) - Math.min(...pb) > 2 && !rows.has("p" + key)) { rows.add("p" + key); out.issues.push({ kind: "fileira", detail: `preços em alturas diferentes (${pb.map((t) => Math.round(t)).join("/")})`, text: prices.map(label).join(" | ") }); }
      }
    }
  }
  // Primeira tela vazia (só celular): faixa vertical coberta por algo desenhado.
  if (width <= 420) {
    const H = innerHeight, cover = new Uint8Array(H);
    for (const el of scope.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= H || r.width < 1) continue;
      if (!(ownText(el) || ["IMG", "SVG", "VIDEO", "CANVAS", "INPUT"].includes(el.tagName.toUpperCase()) || boxed(el))) continue;
      if (r.width >= innerWidth - 1 && r.height >= H - 1 && !["IMG", "VIDEO", "CANVAS"].includes(el.tagName)) continue;
      for (let y = Math.max(0, Math.floor(r.top)); y < Math.min(H, Math.ceil(r.bottom)); y++) cover[y] = 1;
    }
    // Página curta que termina antes do pé da tela não conta: só o vazio acima do último traço.
    let last = H - 1; while (last > 0 && !cover[last]) last--;
    let gaps = 0; for (let y = 0; y <= last; y++) if (!cover[y]) gaps++;
    const empty = gaps / H;
    if (empty > 0.5) out.issues.push({ kind: "vazio", detail: `${Math.round(empty * 100)}% da primeira tela sem nada`, text: "" });
  }
  // Texto sobre foto: o primeiro fundo opaco embaixo do centro da linha é uma imagem.
  for (const { el, media } of leaves) {
    if (media) continue;
    // Só o texto do próprio elemento: um filho escondido para leitor de tela tem caixa própria.
    const rects = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).flatMap((n) => { const range = document.createRange(); range.selectNodeContents(n); return [...range.getClientRects()]; });
    for (const rr of rects) {
      if (rr.width < 4 || rr.height < 4) continue;
      const cx = rr.left + rr.width / 2, cy = rr.top + rr.height / 2;
      if (cy < 0 || cy > innerHeight || cx < 0 || cx > innerWidth) continue;
      const stack = document.elementsFromPoint(cx, cy);
      let photo = false;
      let hidden = false;
      for (const s of stack) {
        if (s === el || el.contains(s)) continue;
        if (s.tagName === "IMG" || s.tagName === "VIDEO") { photo = true; hidden = stack.indexOf(s) < stack.indexOf(el); break; }
        const st = css(s);
        if (/url\(/.test(st.backgroundImage)) { photo = true; break; }
        if (alpha(st.backgroundColor) >= 0.9) break;
      }
      // Texto coberto pela própria foto (iniciais por baixo do retrato) não aparece.
      if (!photo || hidden) continue;
      const st = css(el);
      const size = parseFloat(st.fontSize), weight = Number(st.fontWeight) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      out.overPhoto.push({ x: rr.left, y: rr.top + scrollY, w: rr.width, h: rr.height, color: st.color, need: large ? 3 : 4.5, text: label(el) });
    }
  }
  return out;
}


async function measure(browser, id, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("pageerror", (e) => { if (!/Target container|#299/.test(e.message)) errors.push(e.message); });
  await page.goto(`${base}/block-preview.html?refy-block=none`);
  await page.evaluate(({ id, width, height, lang }) => { document.body.style.margin = "0"; document.body.innerHTML = `<iframe id="f" src="/block-preview.html?refy-block=${id}&lang=${lang}" style="border:0;width:${width}px;height:${height}px;display:block"></iframe>`; }, { id, width, height, lang });
  await page.evaluate(({ theme, mode }) => { const f = document.getElementById("f"); setInterval(() => f.contentWindow.postMessage({ type: "refy:block-theme", theme, mode }, location.origin), 150); }, { theme, mode });
  const frame = page.frameLocator("#f");
  await frame.locator("[data-refy-scope]").first().waitFor({ timeout: 20000 });
  const fr = page.frames().find((f) => f.url().includes(`refy-block=${id}`));
  await fr.evaluate(() => document.fonts.ready.then(() => new Promise((ok) => setTimeout(ok, 500))));
  // Imagem com loading="lazy" fora da tela nunca carrega: espera no máximo 3 s.
  await fr.evaluate(() => Promise.race([Promise.all([...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight).map((i) => i.complete ? 0 : new Promise((ok) => { i.addEventListener("load", ok); i.addEventListener("error", ok); }))), new Promise((ok) => setTimeout(ok, 3000))]));
  const data = await fr.evaluate(inspect, { width });
  const issues = data.issues.map((i) => ({ ...i, id, width }));
  if (data.overflow > 1) issues.push({ kind: "320", detail: `rola ${data.overflow} px para o lado`, text: "", id, width });
  if (data.overPhoto.length) {
    // Esconde o texto e o que fica por cima, fotografa cada linha e mede o pior pixel.
    await fr.evaluate(() => { const s = document.createElement("style"); s.id = "tq-hide"; s.textContent = "*{color:transparent!important;text-shadow:none!important;caret-color:transparent!important}"; document.head.appendChild(s); });
    await page.waitForTimeout(150);
    const seen = new Set();
    for (const r of data.overPhoto) {
      if (r.y + r.h > height) continue;
      const png = await page.screenshot({ clip: { x: Math.max(0, r.x), y: r.y, width: Math.min(r.w, width - Math.max(0, r.x)), height: r.h } });
      const m = r.color.match(/[\d.]+/g).map(Number);
      const worst = await page.evaluate(async ({ b64, m }) => {
        const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        const L = (r, gg, b) => 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b);
        const lt = L(m[0], m[1], m[2]);
        let w = 99;
        for (let i = 0; i < d.length; i += 4) { const lb = L(d[i], d[i + 1], d[i + 2]); w = Math.min(w, (Math.max(lt, lb) + 0.05) / (Math.min(lt, lb) + 0.05)); }
        return w;
      }, { b64: png.toString("base64"), m });
      if (worst < r.need && !seen.has(r.text)) {
        seen.add(r.text);
        issues.push({ kind: "contraste", detail: `${worst.toFixed(2)}:1 (pede ${r.need}:1)`, text: r.text, id, width, rect: r });
      }
    }
    await fr.evaluate(() => document.getElementById("tq-hide")?.remove());
  }
  if (shots && issues.length) {
    mkdirSync(shots, { recursive: true });
    await page.setViewportSize({ width, height });
    await page.screenshot({ path: join(shots, `${id}-${width}.png`) });
  }
  for (const e of errors) issues.push({ kind: "erro", detail: e.slice(0, 120), text: "", id, width });
  await page.close();
  return issues;
}

const browser = await chromium.launch(process.env.REFY_CHROMIUM ? { executablePath: process.env.REFY_CHROMIUM } : {});
const jobs = ids.flatMap((id) => [[id, 320, 700], [id, 390, 844], [id, 1440, 900]]);
const all = [];
let next = 0;
await Promise.all(Array.from({ length: workers }, async () => {
  while (next < jobs.length) {
    const [id, w, h] = jobs[next++];
    try { all.push(...(await measure(browser, id, w, h))); }
    catch (e) { all.push({ kind: "erro", detail: String(e.message).split("\n")[0].slice(0, 120), text: "", id, width: w }); }
  }
}));
await browser.close();
server.close();
all.sort((a, b) => a.id.localeCompare(b.id) || a.width - b.width || a.kind.localeCompare(b.kind));
for (const i of all) console.log(`${i.id}\t${i.width}\t${i.kind}\t${i.detail}\t${i.text}`);
const byKind = all.reduce((m, i) => ((m[i.kind] = (m[i.kind] ?? 0) + 1), m), {});
console.log(`\n${ids.length} templates, ${all.length} achados:`, JSON.stringify(byKind));
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(all, null, 2));
process.exitCode = all.length ? 1 : 0;
