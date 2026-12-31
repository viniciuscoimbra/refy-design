// Uma imagem de compartilhamento por página: /og/<endereço>.jpg, 1200×630, citada no og:image de cada
// HTML pelo site-seo.mjs. Antes era uma imagem só (a home) para as mil páginas: o link do tema Onyx
// mostrava a home, sem o tema nem a tela.
// O cartão é o site/og-card.tsx, feito com o refy e vestido com o tema da página. A tela do cartão é
// real: a prévia do template (site/previews), a vitrine da ficha ou, nos temas, o template rodando no
// tema, capturado aqui do próprio build.
// Uso: depois de site-seo.mjs, node scripts/site-og-cards.mjs <pasta-do-build>   (ex.: dist-site)
import { createServer as createHttp } from "node:http";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { createServer } from "vite";
import { chromium } from "@playwright/test";

const dist = resolve(process.argv[2] ?? "dist-site");
const listFile = join(dist, "og-cards.json");
if (!existsSync(listFile)) throw Error(`${listFile} não existe; rode scripts/site-seo.mjs antes.`);
let cards = JSON.parse(readFileSync(listFile, "utf8"));
const started = Date.now();
// Os testes do CI constroem o site cinco vezes por rodada só para ler a home e as fichas, e nenhum lê
// o cartão: lá, REFY_OG_CARDS=copy grava a og.png em cada endereço (segundos, não minutos). O build que
// vai para o ar (promote.mjs e o deploy do Mac) roda sem a variável e gera os cartões de verdade.
if (process.env.REFY_OG_CARDS === "copy") {
  for (const card of cards) { mkdirSync(dirname(join(dist, card.out)), { recursive: true }); copyFileSync("site/og.png", join(dist, card.out)); }
  rmSync(listFile);
  console.log(`site-og-cards: REFY_OG_CARDS=copy, ${cards.length} cópias da og.png (só para teste, não publicar).`);
  process.exit(0);
}

// Só as imagens que mudaram: cada cartão tem uma chave feita do que entra nele (o próprio cartão, o
// código do gerador e do tema do site e, por imagem, os arquivos de que ela depende). Chave já vista,
// a imagem sai do cache (~/.cache/refy-og, fora do repositório para sobreviver ao npm ci e às cópias
// de promoção; REFY_OG_CACHE troca a pasta e "off" desliga) e não abre
// navegador. Gerar as 1.149 leva uns 15 min; uma versão que muda três componentes refaz só os
// cartões deles, nas três línguas.
const CACHE = process.env.REFY_OG_CACHE === "off" ? null : resolve(process.env.REFY_OG_CACHE || join(homedir(), ".cache", "refy-og"));
const sha = (...parts) => { const h = createHash("sha256"); for (const p of parts) h.update(typeof p === "string" ? p : p ?? ""); return h.digest("hex").slice(0, 32); };
const fileText = new Map();
const read = (file) => { if (!fileText.has(file)) fileText.set(file, existsSync(file) ? readFileSync(file) : Buffer.from("ausente")); return fileText.get(file); };
const walk = (dir) => existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]).sort() : [];
// Fecho dos imports relativos a partir de um arquivo: o componente, as peças que ele usa, a história
// que a vitrine mostra e o CSS de cada um.
const closureCache = new Map();
const closure = (entries) => {
  const seen = new Set();
  const visit = (file) => {
    if (seen.has(file) || !existsSync(file) || statSync(file).isDirectory()) return;
    seen.add(file);
    if (!/\.(tsx?|css)$/.test(file)) return;
    for (const m of read(file).toString().matchAll(/(?:from|import|composes:[^;]*from)\s*["'](\.{1,2}\/[^"']+)["']|@import\s+["'](\.{1,2}\/[^"']+)["']/g)) {
      const base = join(dirname(file), m[1] ?? m[2]);
      const hit = [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")].find((f) => existsSync(f) && statSync(f).isFile());
      if (hit) visit(hit);
    }
  };
  entries.forEach(visit);
  return [...seen].sort();
};
const demoDict = { pt: JSON.parse(read("src/pages/RefySitePage/locales/demo.pt.json")), es: JSON.parse(read("src/pages/RefySitePage/locales/demo.es.json")) };
const langOf = (path = "") => (path.startsWith("/en/") ? "en" : path.startsWith("/es/") ? "es" : "pt");
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").toLowerCase();
// O nome da família no endereço é o da pasta em kebab-case, salvo siglas (OAuthButton, Matrix2x2): esses
// casam pelo nome sem hífen.
const familyDirs = new Map(readdirSync("src/components").flatMap((d) => [[kebab(d), join("src/components", d)], [d.toLowerCase(), join("src/components", d)]]));
const familyDir = (slug) => familyDirs.get(slug) ?? familyDirs.get(slug.replace(/-/g, ""));
// Código do site (o texto da página já vem no HTML estático).
const siteCode = walk("src/pages/RefySitePage").filter((f) => /\.(tsx?|css)$/.test(f));
// Do script, só conta a parte que desenha (do servidor do build em diante): mudança na lista, no cache ou
// no modo rápido não invalida as 1.152 imagens.
const RENDER = read("scripts/site-og-cards.mjs").toString().split("// O build servido" + " como na Cloudflare").pop();
const GLOBAL = sha(RENDER, ...["site/og-card.tsx", "site/og-card.module.css", "site/og-card.html", "src/themes/refy-site.json", "src/pages/PlaygroundPage/ComponentArea.tsx", "src/pages/PlaygroundPage/Workbench.module.css", "src/pages/PlaygroundPage/ComponentDocumentation.module.css", ...walk("src/tokens"), ...walk("src/styles"), ...walk("site/fonts")].map(read));
const imageKey = (ref) => {
  if (ref.template) return sha("t", read(`site/previews/templates/${ref.template}${ref.lang === "pt" ? "" : `.${ref.lang}`}.webp`));
  if (ref.family) {
    const dir = familyDir(ref.family);
    // Família sem pasta conhecida não entra no cache: refaz sempre, em vez de arriscar imagem velha.
    if (!dir) return null;
    if (!closureCache.has(dir)) closureCache.set(dir, closure(walk(dir)));
    const files = closureCache.get(dir);
    const lang = langOf(ref.page);
    const words = lang === "en" ? "" : JSON.stringify(files.map((f) => demoDict[lang][f] ?? null));
    return sha("f", ref.page, words, ...files.flatMap((f) => [f, read(f)]));
  }
  if (ref.theme) {
    const block = walk("src/blocks").filter((f) => /\.tsx$/.test(f) && read(f).toString().includes(`"${ref.block}"`));
    const files = closure([...block, ...walk("src/blocks").filter((f) => f.includes("Shell"))]);
    return sha("th", JSON.stringify(ref), read(`src/themes/${ref.theme}.json`), read("src/pages/PlaygroundPage/blockRegistry.tsx"), ...files.map(read));
  }
  if (ref.page) {
    // A página que se fotografa inteira: o HTML estático dela (texto e menu), sem os nomes de arquivo
    // que mudam a cada build, e o código do site.
    const html = read(join(dist, `${ref.page === "/" ? "index" : ref.page.replace(/^\//, "")}.html`)).toString()
      .replace(/<(script|link)\b[^>]*>(<\/script>)?/g, "").replace(/<meta (property|name)="(og|twitter):[^>]*>/g, "");
    return sha("p", html, ...siteCode.map(read));
  }
  return null;
};
const cardKey = (card) => {
  const keys = card.spec.images.map(imageKey);
  return keys.includes(null) ? null : sha(GLOBAL, JSON.stringify({ ...card.spec, images: undefined }), ...keys);
};
const ALT = /(<meta (?:property="og:image:alt"|name="twitter:image:alt") content=")[^"]*(")/g;
const pageOf = (card) => join(dist, card.out.replace(/^\/og\//, "").replace(/\.jpg$/, ".html"));
let reused = 0;
if (CACHE) {
  mkdirSync(CACHE, { recursive: true });
  // Cada versão invalida parte das imagens (~100 kB cada) e o espaço da máquina é curto: o que nenhum build
  // usou em 30 dias sai. Imagem reaproveitada tem a data renovada.
  const old = Date.now() - 30 * 864e5;
  for (const name of readdirSync(CACHE)) if (statSync(join(CACHE, name)).mtimeMs < old) rmSync(join(CACHE, name));
  cards = cards.filter((card) => {
    card.key = cardKey(card);
    if (!card.key || !existsSync(join(CACHE, `${card.key}.jpg`))) return true;
    const file = join(dist, card.out);
    mkdirSync(dirname(file), { recursive: true });
    copyFileSync(join(CACHE, `${card.key}.jpg`), file);
    const now = new Date();
    utimesSync(join(CACHE, `${card.key}.jpg`), now, now);
    if (existsSync(join(CACHE, `${card.key}.alt`))) utimesSync(join(CACHE, `${card.key}.alt`), now, now);
    const alt = existsSync(join(CACHE, `${card.key}.alt`)) ? readFileSync(join(CACHE, `${card.key}.alt`), "utf8") : null;
    if (alt !== null) { const page = pageOf(card); writeFileSync(page, readFileSync(page, "utf8").replace(ALT, `$1${alt}$2`)); }
    reused++;
    return false;
  });
  if (!cards.length) {
    rmSync(listFile);
    console.log(`OK: ${reused} cartões de compartilhamento, todos do cache (${Math.round((Date.now() - started) / 1000)} s).`);
    process.exit(0);
  }
}

// REFY_OG_CARDS=rapido (scripts/site-publish.mjs): o site sobe sem esperar navegador. O cartão que não
// está no cache sai do site no ar (REFY_OG_PREVIOUS, a pasta do último deploy) ou, em página nova, da
// og.png; a lista fica para a segunda passada, que roda depois do deploy e gera os de verdade. Na
// 1.51.0 os 1.152 cartões refeitos levaram 706 s dos 13 min do deploy.
if (process.env.REFY_OG_CARDS === "rapido") {
  const previous = process.env.REFY_OG_PREVIOUS ? resolve(process.env.REFY_OG_PREVIOUS) : null;
  const live = process.env.REFY_OG_LIVE ?? "https://refy.design";
  let kept = 0, fetched = 0;
  const queue = [...cards];
  // Sem cópia local do deploy anterior (primeira publicação na máquina), o cartão vem do site no ar.
  await Promise.all(Array.from({ length: 24 }, async () => {
    for (let card; (card = queue.shift());) {
      const file = join(dist, card.out);
      mkdirSync(dirname(file), { recursive: true });
      const old = previous && join(previous, card.out);
      if (old && existsSync(old)) { copyFileSync(old, file); kept++; continue; }
      const res = live ? await fetch(live + card.out).catch(() => null) : null;
      if (res?.ok && /image/.test(res.headers.get("content-type") ?? "")) { writeFileSync(file, Buffer.from(await res.arrayBuffer())); fetched++; continue; }
      copyFileSync("site/og.png", file);
    }
  }));
  console.log(`site-og-cards rápido: ${reused} do cache, ${kept} da cópia do deploy anterior, ${fetched} baixados do site no ar, ${cards.length - kept - fetched} com a og.png; ${cards.length} refeitos depois do deploy (${Math.round((Date.now() - started) / 1000)} s).`);
  process.exit(0);
}

// O build servido como na Cloudflare, mais uma página-anfitriã que entrega o tema à prévia do template
// (a prévia só aceita tema da janela que a contém).
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".webm": "video/webm" };
const host = (block, lang, theme, mode) => `<!doctype html><html><body style="margin:0">
<iframe id="f" style="border:0;width:1024px;height:640px;display:block" src="/block-preview.html?refy-block=${block}&lang=${lang}"></iframe>
<script>const theme=${JSON.stringify(theme)};addEventListener("message",(e)=>{if(e.data&&e.data.type==="refy:block-ready")document.getElementById("f").contentWindow.postMessage({type:"refy:block-theme",theme,mode:${JSON.stringify(mode)}},location.origin)});</script></body></html>`;
const hosts = new Map();
const http = createHttp((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (hosts.has(path)) { res.writeHead(200, { "content-type": "text/html" }); res.end(hosts.get(path)); return; }
  const file = [path, `${path}.html`, join(path, "index.html")].map((p) => join(dist, p)).find((p) => p.startsWith(dist) && existsSync(p) && statSync(p).isFile());
  if (!file) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
}).listen(0);
const built = `http://127.0.0.1:${http.address().port}`;

const browser = await chromium.launch({ executablePath: process.env.REFY_CHROMIUM || undefined });

// Tela de cada tema: o template dele, no idioma da página, capturado da prévia do build.
const themeShots = new Map();
const shotContext = await browser.newContext({ viewport: { width: 1024, height: 640 }, deviceScaleFactor: 1.5, reducedMotion: "reduce" });
const themeShot = async ({ theme, block, mode, lang }) => {
  const key = `${theme} ${block} ${mode} ${lang}`;
  if (themeShots.has(key)) return themeShots.get(key);
  const path = `/__og-host/${theme}-${block}-${lang}`;
  hosts.set(path, host(block, lang, JSON.parse(readFileSync(`src/themes/${theme}.json`, "utf8")), mode));
  const tab = await shotContext.newPage();
  await tab.goto(built + path, { waitUntil: "networkidle" });
  const frame = tab.frameLocator("#f");
  await frame.locator("#root *").first().waitFor({ timeout: 20000 });
  await tab.waitForTimeout(1200);
  const jpg = await tab.locator("#f").screenshot({ type: "jpeg", quality: 85 });
  await tab.close();
  const url = `data:image/jpeg;base64,${jpg.toString("base64")}`;
  themeShots.set(key, url);
  return url;
};
// Vitrine de cada ficha, no idioma da página, em densidade 3 e recortada no componente: a prévia
// estática (site/previews) tem 480 px e ficava borrada, e a vitrine inteira deixava o componente
// pequeno num palco vazio.
const familyShots = new Map();
// Recorte da vitrine: união das caixas do que aparece dentro dela (e do que ela abriu fora dela, como
// menu ou calendário), com 16 px de folga. Devolve também o texto visível, que vira o alt do cartão.
const pieceBox = (roots) => {
  let clipped = false, broken = false, hscroll = false, nodeIndex = 0;
  const said = [], sliced = [];
  const leaves = [];
  const boxes = [];
  const texts = [];
  for (const root of roots) for (const el of [root, ...root.querySelectorAll("*")]) {
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    if (r.width <= 1 || r.height <= 1 || style.visibility === "hidden" || style.display === "contents") continue;
    // Texto só para leitor de tela (pular para o conteúdo) e o que está fora da janela não aparecem na foto.
    if (style.clip.startsWith("rect(0") || style.clipPath === "inset(50%)" || r.bottom < 0 || r.right < 0) continue;
    // Contam as folhas e o que pinta (fundo, borda, sombra); invólucro de layout ocupa a largura toda.
    const paints = style.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(style.borderTopWidth) > 0 || style.boxShadow !== "none" || /^(svg|img|canvas|input|button|video|textarea|select)$/i.test(el.tagName);
    // Texto direto conta mesmo com filho (o título do Hero tem o ponto num span): sem isso, a primeira linha ficava fora.
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if ((el.children.length || el === root) && !paints && !ownText) continue;
    if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
    // Calendário e menu fechados ficam no DOM com opacidade 0; não entram no recorte. aria-hidden conta:
    // é decoração que aparece (trilho do switch, estrelas).
    let hidden = false;
    for (let a = el; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).opacity === "0") { hidden = true; break; }
    if (hidden || el.closest("[hidden],[popover]:not(:popover-open)")) continue;
    // Folha de texto em bloco (label, p) ocupa a linha toda; o que conta é a caixa do texto.
    let b = r;
    if (!paints && ownText) {
      const range = document.createRange(); range.selectNodeContents(el); b = range.getBoundingClientRect();
    }
    // O que está rolado ou cortado por um contêiner não aparece na foto: a caixa vale só até a borda
    // dele (a lista do TimePicker contava os horários de baixo e empurrava a peça para o canto).
    let l = b.left, t = b.top, rr = b.right, bb = b.bottom, cutRight = null;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const o = getComputedStyle(a);
      if (o.overflowX === "visible" && o.overflowY === "visible") continue;
      const c = a.getBoundingClientRect();
      if (o.overflowX !== "visible" && a.scrollWidth > a.clientWidth + 1 && (b.left < c.left || b.right > c.right)) hscroll = true;
      if (o.overflowX !== "visible" && b.right > c.right + 1 && !cutRight) cutRight = a;
      l = Math.max(l, c.left); t = Math.max(t, c.top); rr = Math.min(rr, c.right); bb = Math.min(bb, c.bottom);
    }
    if (rr - l < 1 || bb - t < 1) continue;
    // Perder até 15% da caixa é máscara de animação (palavra do Hero), não corte. Mais que isso, a peça
    // rola ou está cortada, e o texto fatiado sai inteiro do recorte.
    const lost = (rr - l) * (bb - t) < 0.85 * b.width * b.height;
    if (lost) clipped = true;
    // Cartão do trilho cortado pela borda direita (Coverflow): o recorte termina antes dele, em vez de
    // mostrar o rótulo partido ("Volume 02 — Órb").
    if (ownText && lost && cutRight) {
      let item = el;
      while (item.parentElement && item.parentElement !== cutRight && cutRight.contains(item.parentElement) && item.parentElement.getBoundingClientRect().width < cutRight.getBoundingClientRect().width * 0.9) item = item.parentElement;
      const left = item.getBoundingClientRect().left;
      if (left > cutRight.getBoundingClientRect().left + 40) sliced.push(left);
    }
    if (ownText && lost) continue;
    b = { left: l, top: t, right: rr, bottom: bb, width: rr - l, height: bb - t };
    if (ownText) {
      // O texto do elemento inteiro, com o trecho marcado dentro dele (Marker); atalho de teclado fica fora.
      if (!el.closest("kbd") && !said.some((p) => p.contains(el))) { texts.push(el.textContent.trim()); said.push(el); }
      // Palavra partida em duas linhas, ou texto em cima de texto: a largura estreita não serve.
      const id = nodeIndex++;
      for (const node of el.childNodes) if (node.nodeType === 3 && node.textContent.trim()) {
        for (const m of node.textContent.matchAll(/\S+/g)) {
          const word = document.createRange(); word.setStart(node, m.index); word.setEnd(node, m.index + m[0].length);
          if (word.getClientRects().length > 1) broken = true;
        }
        // Linha a linha, só o texto do próprio nó: o trecho marcado dentro de um parágrafo não é texto em cima de texto.
        const range = document.createRange(); range.selectNodeContents(node);
        const lines = [...range.getClientRects()].filter((x) => x.width > 1);
        for (const x of lines) leaves.push({ left: x.left, top: x.top, right: x.right, bottom: x.bottom, id });
        // Rótulo curto (até quatro palavras) em duas linhas é peça espremida: "4 / membros" no NavCard.
        const words = node.textContent.trim().split(/\s+/).length;
        const rows = new Set(lines.map((x) => Math.round(x.top))).size;
        if (words > 1 && words <= 4 && rows > 1) broken = true;
        // Rótulo de até oito palavras que deixa uma palavra sozinha na última linha também está espremido.
        if (words <= 8 && rows > 1) {
          const lastTop = Math.max(...lines.map((x) => x.top));
          const tail = node.textContent.trim().split(/\s+/).filter((w, i, all) => { const m = [...node.textContent.matchAll(/\S+/g)][i]; const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length); return r.getBoundingClientRect().top >= lastTop - 1; });
          if (tail.length === 1) broken = true;
        }
      }
    }
    // Título com entrelinha apertada desenha a letra fora da caixa da linha: 20% do corpo de folga, depois do corte pelo contêiner.
    if (ownText) {
      const grow = parseFloat(style.fontSize) * 0.2;
      b = { left: b.left, right: b.right, top: b.top - grow, bottom: b.bottom + grow, width: b.width, height: b.height + 2 * grow };
    }
    // A sombra é parte da peça: recortada rente, ela virava um degrau reto de cinza na borda da foto.
    if (style.boxShadow !== "none") {
      const reach = Math.min(40, Math.max(...style.boxShadow.split(/,(?![^(]*\))/).map((s) => { const n = (s.replace(/rgba?\([^)]*\)/, "").match(/-?[\d.]+px/g) ?? []).map(parseFloat); return Math.abs(n[0] ?? 0) + Math.abs(n[1] ?? 0) + (n[2] ?? 0) + Math.max(0, n[3] ?? 0); })));
      b = { left: b.left - reach, right: b.right + reach, top: b.top - reach, bottom: b.bottom + reach, width: b.width + 2 * reach, height: b.height + 2 * reach };
    }
    boxes.push({ b, thin: Math.min(b.width, b.height) <= 3 && !ownText });
  }
  // Linha fina solta (borda de contêiner, alça de coluna) só entra se estiver junto do resto: fora
  // dele, ela alargava o recorte e empurrava a peça para o lado.
  const solid = boxes.filter((x) => !x.thin);
  const union = (list) => list.reduce((u, { b }) => ({ x1: Math.min(u.x1, b.left), y1: Math.min(u.y1, b.top), x2: Math.max(u.x2, b.right), y2: Math.max(u.y2, b.bottom) }), { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity });
  const core = union(solid);
  const near = boxes.filter((x) => !x.thin || !solid.length || (x.b.left >= core.x1 - 8 && x.b.right <= core.x2 + 8 && x.b.top >= core.y1 - 8 && x.b.bottom <= core.y2 + 8));
  const u = union(near);
  if (!Number.isFinite(u.x1)) return null;
  if (sliced.length && Math.min(...sliced) > u.x1 + 120) u.x2 = Math.min(u.x2, Math.min(...sliced) - 20);
  // Peça alta e estreita (subnavegação, lista de chips) encolhia até a letra sumir: o recorte fica com a
  // parte de cima, até 1,3 vez a largura, e termina na borda de baixo de um elemento, sem fatiar linha.
  if (u.y2 - u.y1 > 1.3 * (u.x2 - u.x1) && u.y2 - u.y1 > 300) {
    const limit = u.y1 + Math.max(1.3 * (u.x2 - u.x1), 260);
    const bottoms = near.map(({ b }) => b.bottom).filter((y) => y <= limit);
    // Menos 12: a folga de 16 px abaixo pegaria o topo da linha seguinte.
    if (bottoms.length) u.y2 = Math.max(...bottoms) - 12;
  }
  const overlap = leaves.some((a, i) => leaves.slice(i + 1).some((b) => a.id !== b.id && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4));
  // O alt junta os rótulos sem pontuação solta ("..", ".,") nem repetição ("concluir., Concluir.").
  const seen = new Set();
  const text = texts.map((t) => t.replace(/\s+/g, " ").replace(/[\s✓✔×▾›‹<>]+$/u, "").replace(/[.!?…,;:]+$/, "")).filter((t) => /\p{L}{3}|\p{L}.*\d|\d.*\p{L}/u.test(t) && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase())).join("; ");
  return { x: Math.max(0, u.x1 - 16), y: Math.max(0, u.y1 - 16), width: Math.min(u.x2 - u.x1 + 32, 1150), height: Math.min(u.y2 - u.y1 + 32, 700), text, clipped, broken, overlap, hscroll, tall: u.y2 - u.y1 + 32 > 700 };
};
// Vitrine fechada não mostra o componente: estes abrem antes da foto (clique, ou mouse em cima), e os
// de diálogo recortam só o diálogo; aviso e painel solto (float) recortam só o que abriu, longe do gatilho.
const OPEN = {
  "date-picker": "click", "time-picker": "click", menu: "click", "context-menu": "right", select: "click", combobox: "click", multiselect: "click",
  modal: "dialog", drawer: "dialog", "alert-dialog": "dialog", popover: "click", "hover-card": "hover", tooltip: "hover",
  toast: "float", "floating-panel": "float", menubar: "menu", command: "dialog",
  "user-menu": "click", "help-menu": "click", "workspace-switcher": "click", "notification-bell": "click", "fab-menu": "click", "split-button": "menu",
};
// Largura inicial da foto para peças que recolhem o que as define em tela estreita: a 360 px o Topbar
// e o SiteHeader escondem a marca (largura zero, nada que dê para medir como corte) e o WizardStepper
// espreme os conectores em pontos.
const START = { topbar: 640, "site-header": 640, "wizard-stepper": 1200 };
const FLOATING = "[role=dialog], [role=alertdialog], [role=menu], [role=listbox], [role=tooltip], [popover]:popover-open, [role=alert], [role=status]:not(p)";
// A data fica parada: calendário com o dia do build mudava o cartão todo dia e envelhecia no cache das redes.
const FIXED_DAY = new Date("2026-06-15T12:00:00");
// Uma janela nova por foto: numa volta inteira, a janela compartilhada às vezes fechava no meio e
// derrubava as fotos seguintes.
const shootPiece = async (density, family, page, width = 1200) => {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: density, reducedMotion: "reduce", colorScheme: "light" });
  await context.addInitScript(`window.pieceBox = ${pieceBox.toString()}`);
  const tab = await context.newPage();
  try {
    await tab.clock.setFixedTime(FIXED_DAY);
    await tab.goto(built + page, { waitUntil: "networkidle" });
    await tab.locator("[class*=_preview]").first().waitFor({ timeout: 20000 });
    // A legenda de estado da ficha ("Escolha uma ação.") conta o que o clique fez; no cartão, sobra.
    await tab.addStyleTag({ content: "[class*=_previewContent_] p[role=status], [class*=_previewContent_] p[aria-live] { display: none !important }" });
    // Legenda e leitura de depuração (código: \"\", valor: 50) também sobram: parágrafo ou código sem classe que é irmão do componente na
    // história (nenhum ancestral com classe até o palco da demo). Texto dentro de componente tem classe por perto.
    await tab.evaluate(() => {
      for (const stage of document.querySelectorAll("[class*=_demoStage_]")) for (const p of stage.querySelectorAll("p:not([class]), code:not([class]), output:not([class]), pre:not([class])")) {
        let a = p.parentElement, bare = true;
        while (a && a !== stage) { if (a.className) { bare = false; break; } a = a.parentElement; }
        if (bare && p.parentElement.children.length > 1) { p.style.display = "none"; p.setAttribute("data-og-caption", ""); }
      }
    });
    const frame = tab.locator("[class*=_previewContent_]").first();
    const target = (await frame.count()) ? frame : tab.locator("[class*=_preview_]").first();
    await target.scrollIntoViewIfNeeded();
    await tab.waitForTimeout(400);
    const how = OPEN[family];
    // O que já estava aberto na página (outros exemplos da ficha) não entra; só o que esta vitrine abrir.
    await tab.evaluate((floating) => document.querySelectorAll(floating).forEach((el) => el.setAttribute("data-og-before", "")), FLOATING);
    if (how) {
      const trigger = target.locator(how === "menu" ? "[aria-haspopup]" : "[aria-haspopup], [aria-expanded], button, [role=combobox], select, a, [tabindex='0']").first();
      await trigger.evaluate((el) => el.setAttribute("data-og-trigger", "")).catch(() => undefined);
      if (how === "hover") await trigger.hover();
      else if (how === "right") await target.locator("*").first().click({ button: "right" });
      else await trigger.click();
      await tab.waitForTimeout(500);
    }
    const box = await tab.evaluate(({ dialog, float, floating }) => {
      const vitrine = document.querySelector("[class*=_previewContent_]") ?? document.querySelector("[class*=_preview_]");
      // Vitrine mais alta que a metade da janela começa no topo: centrada, o título do Hero ficava acima da janela.
      if (!dialog && !float && vitrine.getBoundingClientRect().height > innerHeight / 2) { vitrine.scrollIntoView({ block: "start" }); scrollBy(0, -40); }
      const open = [...document.querySelectorAll(floating)].filter((el) => !el.hasAttribute("data-og-before") && el.getBoundingClientRect().width > 0);
      // Aberto o flutuante, a foto é o gatilho e o que ele abriu: a vitrine inteira trazia o texto de trás.
      // Na barra de menus, o gatilho é a barra inteira: só o botão aberto parecia um menu suspenso solto.
      const clicked = document.querySelector("[data-og-trigger]");
      const trigger = clicked?.closest("[role=menubar]") ?? clicked;
      const opened = open;
      const roots = float && open.length ? open : dialog && open.length ? open.slice(0, 1) : opened.length && trigger ? [trigger, ...opened.filter((el) => !trigger.contains(el))] : [vitrine, ...open.filter((el) => !vitrine.contains(el))];
      // Véu de fundo (camada fixa que cobre a janela) fica transparente, mesmo quando o diálogo mora dentro dele.
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect(), st = getComputedStyle(el);
        if (st.position === "fixed" && r.width >= innerWidth * 0.8 && r.height >= innerHeight * 0.8 && st.backgroundColor !== "rgba(0, 0, 0, 0)") { el.style.setProperty("background", "transparent", "important"); el.style.setProperty("backdrop-filter", "none", "important"); }
      }
      const veil = document.createElement("style"); veil.textContent = "::backdrop { background: transparent !important; backdrop-filter: none !important }"; document.head.append(veil);
      document.querySelectorAll("[class*=scrim], [class*=backdrop], [class*=Backdrop], [class*=overlay_]").forEach((el) => { if (!roots.some((r) => r.contains(el))) el.style.visibility = "hidden"; });
      if (!dialog && !opened.length) document.activeElement?.blur?.();
      // Só a vitrine e o que ela abriu aparecem na foto: o texto da página atrás do calendário vazava no recorte.
      roots.forEach((el) => el.setAttribute("data-og-show", ""));
      const style = document.createElement("style");
      style.textContent = "body *:not([data-og-show], [data-og-show] *) { visibility: hidden !important } [data-og-show] { visibility: visible !important }";
      document.head.append(style);
      let box = window.pieceBox(roots);
      // Sem nada além da legenda, a legenda era o conteúdo (o Divider separa dois parágrafos): volta.
      if (!box || box.width < 8 || box.height < 8) {
        document.querySelectorAll("[data-og-caption]").forEach((p) => { p.style.display = ""; });
        box = window.pieceBox(roots);
      }
      // Diálogo sai sem folga (a folga mostrava o fundo escurecido) e, se for painel alto, só a parte de cima.
      if (box && dialog) { box.x += 16; box.y += 16; box.width -= 32; box.height = Math.min(box.height - 32, Math.round(box.width * 1.1)); }
      return box;
    }, { dialog: how === "dialog", float: how === "float", floating: FLOATING });
    if (!box || box.height < 8 || box.width < 8) throw Error(`${family}: vitrine vazia ${how ? "depois de abrir" : ""}`);
    return { jpg: await tab.screenshot({ type: "jpeg", quality: 90, clip: box }), box };
  } finally { await context.close(); }
};
const familyShot = async ({ family, page }) => {
  if (familyShots.has(page)) return familyShots.get(page);
  const shoot = (density, width) => shootPiece(density, family, page, width).catch(() => shootPiece(density, family, page, width));
  // Escada de larguras: primeiro a de celular, onde a peça larga quebra em linhas e cresce no palco. Se ali
  // ela rola, corta, parte palavra, sobrepõe texto ou fica alta demais, sobe para 640 e depois 1200.
  let width, jpg, box;
  const tries = [];
  for (width of [360, 480, 640, 1200].filter((w) => w >= (START[family] ?? 0))) {
    ({ jpg, box } = await shoot(3, width));
    tries.push({ width, jpg, box });
    // Linha única que rola de lado (FilterBar) fica em 480 px, com duas pílulas e a rolagem à mostra: subir
    // de largura só deixava a fileira comprida e a letra com 5 px no cartão.
    const scrollRow = width >= 480 && box.hscroll && box.height < 120 && !box.broken && !box.overlap;
    if (scrollRow || !(box.clipped || box.tall || box.broken || box.overlap || box.width > width - 20)) break;
  }
  // Peça pequena (switch, avatar) é fotografada de novo em densidade 6, para crescer no palco sem borrar.
  if (box.width < 260 && box.height < 200) jpg = (await shoot(6, width)).jpg;
  const shot = { url: `data:image/jpeg;base64,${jpg.toString("base64")}`, text: box.text, density: box.width < 260 && box.height < 200 ? 6 : 3 };
  familyShots.set(page, shot);
  return shot;
};
// Docs, blog e as páginas do projeto mostram a própria página, como ela abre no computador.
const pageShots = new Map();
const pageContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5, reducedMotion: "reduce", colorScheme: "light" });
const pageShot = async ({ page }) => {
  if (pageShots.has(page)) return pageShots.get(page);
  const tab = await pageContext.newPage();
  try {
    await tab.goto(built + page, { waitUntil: "networkidle" });
    // O texto estático (data-static) some quando o React desenha a página.
    await tab.waitForFunction(() => !document.querySelector("[data-static]") && document.querySelector("#root *"), null, { timeout: 30000 });
    // Prévia ao vivo (a galeria de temas) roda num iframe que só nasce depois do primeiro gesto ou de 3 s
    // de página parada (whenSettled.ts): um movimento do mouse, a espera, e então a tela dele.
    await tab.mouse.move(640, 400);
    await tab.waitForTimeout(3500);
    await tab.waitForFunction(() => [...document.querySelectorAll("iframe")].filter((f) => f.getBoundingClientRect().top < innerHeight).every((f) => f.contentDocument?.querySelector("#root *")), null, { timeout: 20000 }).catch(() => undefined);
    await tab.waitForTimeout(1500);
    const jpg = await tab.screenshot({ type: "jpeg", quality: 85 });
    const url = `data:image/jpeg;base64,${jpg.toString("base64")}`;
    pageShots.set(page, url);
    return url;
  } finally { await tab.close(); }
};
const esc = (t = "") => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const suffix = (lang) => (lang === "pt" ? "" : `.${lang}`);
const image = async (ref) => {
  if (ref.template) return `/previews/templates/${ref.template}${suffix(ref.lang)}.webp`;
  if (ref.family) return familyShot(ref);
  if (ref.page) return pageShot(ref);
  if (ref.theme) return themeShot(ref);
  throw Error(`imagem sem origem: ${JSON.stringify(ref)}`);
};
for (const card of cards) {
  if ((card.spec.line ?? "").length > 90) throw Error(`${card.out}: frase do cartão com ${card.spec.line.length} caracteres (máximo 90): ${card.spec.line}`);
  if (!card.spec.alt) throw Error(`${card.out}: cartão sem texto alternativo`);
}
for (const card of cards) for (const ref of card.spec.images) {
  const file = ref.template ? `site/previews/templates/${ref.template}${suffix(ref.lang)}.webp` : null;
  if (file && !existsSync(file)) throw Error(`${card.out}: ${file} não existe (gere com scripts/site-previews.mjs)`);
}

// O cartão roda no servidor de desenvolvimento, com o refy do próprio repositório.
// A configuração do site traz os mesmos plugins e aliases; o Vite pré-empacota o React (CommonJS) para o navegador.
// A varredura de dependências do servidor parte de build.rollupOptions.input ("site/index.html"),
// que o servidor resolve a partir da raiz "site" e não acha: sem cache em node_modules/.vite (clone
// limpo, npm ci) ela quebrava, o React não era pré-empacotado e o primeiro cartão nunca ficava pronto.
// A entrada do servidor é o próprio cartão, relativo à raiz.
const vite = await createServer({ configFile: "vite.site.config.ts", logLevel: "error", server: { port: 0, hmr: false }, optimizeDeps: { entries: ["og-card.html"] } });
await vite.listen();
const cardBase = vite.resolvedUrls.local[0].replace(/\/$/, "");
// Uma janela por aba de trabalho: aba de fundo na mesma janela não pinta, e a captura saía em branco.
const cardWindow = () => browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
const failed = [];
let done = 0;
const PARALLEL = Number(process.env.REFY_OG_PARALLEL || 4);
let next = 0;
// A primeira aba esquenta o servidor (o Vite transforma o refy inteiro na primeira visita); as outras
// abrem depois, já com tudo em cache.
const openCard = async () => {
  const tab = await (await cardWindow()).newPage();
  await tab.goto(`${cardBase}/og-card.html`, { waitUntil: "load", timeout: 180000 });
  await tab.waitForFunction(() => window.cardReady === true, null, { timeout: 180000 });
  return tab;
};
const first = await openCard();
await Promise.all(Array.from({ length: PARALLEL }, async (_, i) => {
  const tab = i === 0 ? first : await openCard();
  while (next < cards.length) {
    const card = cards[next++];
    try {
      const shots = await Promise.all(card.spec.images.map(image));
      const spec = { ...card.spec, images: shots.map((x) => x.url ?? x), density: shots[0]?.density };
      // No cartão de componente, o alt diz o que a vitrine mostra (os rótulos que aparecem nela).
      const shown = shots[0]?.text ?? "";
      if (spec.layout === "piece" && card.spec.images[0]?.family) {
        const cut = shown.lastIndexOf("; ", 90);
        // Sem item inteiro que caiba, corta na palavra e recua até a que carrega sentido ("contexto do" não fecha).
        const words = shown.slice(0, shown.lastIndexOf(" ", 90)).split(" ");
        while (words.length > 4 && /^(a|o|as|os|um|uma|de|do|da|dos|das|e|com|para|por|em|no|na|que|the|an|of|to|for|with|and|or|in|on|el|la|los|las|del|al|con|y|en)$/i.test(words.at(-1))) words.pop();
        const text = shown.length <= 90 ? shown : cut > 20 ? shown.slice(0, cut) : words.join(" ");
        // Vitrine com pouco texto (Switch, Skeleton) diz o que a peça é, pela frase do cartão.
        const alt = text.length >= 12 ? spec.alt.replace(/\.$/, `: ${text}.`) : `${spec.alt} ${spec.line ?? ""}`.trim();
        const page = join(dist, card.out.replace(/^\/og\//, "").replace(/\.jpg$/, ".html"));
        const html = readFileSync(page, "utf8");
        const tag = /(<meta (?:property="og:image:alt"|name="twitter:image:alt") content=")[^"]*(")/g;
        if ((html.match(tag) ?? []).length !== 2) throw Error(`alt do cartão não achado em ${page}`);
        writeFileSync(page, html.replace(tag, `$1${esc(alt)}$2`));
        if (CACHE && card.key) writeFileSync(join(CACHE, `${card.key}.alt`), esc(alt));
      }
      await tab.evaluate((s) => window.renderCard(s), spec);
      const file = join(dist, card.out);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, await tab.screenshot({ type: "jpeg", quality: 82, clip: { x: 0, y: 0, width: 1200, height: 630 } }));
      if (CACHE && card.key) copyFileSync(file, join(CACHE, `${card.key}.jpg`));
      done++;
    } catch (error) { failed.push(`${card.out}: ${error.message.split("\n")[0]}`); }
  }
}));
await browser.close();
await vite.close();
http.close();
rmSync(listFile);
if (failed.length) { console.error(`Sem cartão (${failed.length}):\n${failed.slice(0, 20).join("\n")}`); process.exit(1); }
console.log(`OK: ${done + reused} cartões de compartilhamento em ${join(dist, "og")}: ${done} gerados, ${reused} do cache (${Math.round((Date.now() - started) / 1000)} s).`);
