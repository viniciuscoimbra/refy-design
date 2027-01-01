// Lista "Feito com refy" (site/showcase.json): confere cada site no ar e regrava a lista.
// Fica na lista o site cujo HTML servido tem um link para o refy.design, o selo ou um link de
// texto (decisão de 01/01/2027). O selo é o jeito recomendado e é o que a página oferece para colar.
// Candidatos: quem já está na lista e as issues "Feito com Refy: <endereço>" do refy-design,
// abertas e fechadas. Sem rastreio: o selo não carrega nada do refy.design; quem confere é este script.
//
// Site que abriu sem o link sai. Site que não respondeu fica como estava, até 30 dias; nunca trava
// o deploy: a etapa toda tem 90 s, quatro sites por vez, e quem não coube fica como estava.
// Issue com o rótulo "recusado", que só quem mantém o repositório põe, recusa o site (pelo host). Respeita o robots.txt e se apresenta como refy-showcase/1.0.
// Roda antes do build:site no publicar (site-publish.mjs) e no promote.mjs:
//   node scripts/showcase-check.mjs [pasta-do-repositório] [--sem-issues]
import http from "node:http";
import https from "node:https";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkUrl, resolvePublic } from "../tools/refy-agent/theme-extract.mjs";

export const AGENT = "refy-showcase/1.0 (+https://refy.design/feito-com-refy)";
const ISSUES = "https://api.github.com/repos/viniciuscoimbra/refy-design/issues?state=all&per_page=100";
const BADGE_PATHS = new Set(["/feito-com-refy", "/en/built-with-refy", "/es/hecho-con-refy", "/docs/feito-com-refy", "/en/docs/built-with-refy", "/es/docs/hecho-con-refy"]);
const STALE_DAYS = 30;

const host = (url) => new URL(url).hostname.replace(/^www\./, "");
const key = (url) => { const u = new URL(url); return `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}`; };
const decode = (text) => text.replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (_, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: " " })[e]).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
/** O que o navegador mostra como link: sem comentário, script, style e template. */
const live = (html) => html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|template)\b[\s\S]*?<\/\1\s*>/gi, "");
const attr = (tag, name) => decode(tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"))?.slice(1).find((v) => v !== undefined) ?? "");

/** Link para o refy.design no HTML servido (`link`) e se algum é o selo, que leva à lista (`badge`). */
export function credit(html, base) {
  let link = false, badge = false;
  for (const [tag] of live(html).matchAll(/<a\b[^>]*>/gi)) {
    let url;
    try { url = new URL(attr(tag, "href"), base); } catch { continue; }
    if (!/^https?:$/.test(url.protocol) || !/^(www\.)?refy\.design$/i.test(url.hostname)) continue;
    link = true;
    if (BADGE_PATHS.has(url.pathname.replace(/\/$/, "") || "/")) badge = true;
  }
  return { link, badge };
}

const cut = (text, max) => {
  if (text.length <= max) return text;
  const slice = text.slice(0, max - 1);
  return `${slice.slice(0, slice.lastIndexOf(" ") > max / 2 ? slice.lastIndexOf(" ") : slice.length).replace(/[\s,.;:]+$/, "")}…`;
};
/** Nome do site: og:site_name, se houver; senão o <title> antes do primeiro separador. A linha vem da meta description, cortada. */
export function siteInfo(html, url) {
  const head = live(html);
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => tag);
  const meta = (name) => { const tag = metas.find((t) => [attr(t, "name"), attr(t, "property")].some((v) => v.toLowerCase() === name)); return tag ? decode(attr(tag, "content")).replace(/\s+/g, " ").trim() : ""; };
  const title = decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const name = meta("og:site_name") || title.split(/\s+[|·—–-]\s+/)[0].trim() || new URL(url).hostname;
  const line = meta("description");
  return { name: cut(name, 80), line: cut(line, 160) };
}

/** robots.txt: vale o grupo do refy-showcase; sem ele, o do *. Allow mais longo que o Disallow vence. */
export function robotsAllows(txt, path) {
  const groups = []; let current = null, lastWasAgent = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const [, key, value = ""] = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/) ?? [];
    if (!key) continue;
    if (key.toLowerCase() === "user-agent") {
      if (!lastWasAgent) groups.push(current = { agents: [], rules: [] });
      current.agents.push(value.toLowerCase()); lastWasAgent = true; continue;
    }
    lastWasAgent = false;
    if (current && /^(allow|disallow)$/i.test(key)) current.rules.push({ allow: key.toLowerCase() === "allow", path: value });
  }
  const group = groups.find((g) => g.agents.some((a) => a.startsWith("refy-showcase"))) ?? groups.find((g) => g.agents.includes("*"));
  if (!group) return true;
  const matches = (rule) => new RegExp(`^${rule.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$")}`).test(path);
  const match = group.rules.filter((r) => r.path && matches(r.path)).sort((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow))[0];
  return !match || match.allow;
}

/** Issues "Feito com Refy": o endereço vem do título, depois do prefixo, ou é o primeiro do corpo.
 *  A issue propõe o site (`add`); com o rótulo "recusado", posto por quem mantém o repositório, o recusa (`block`). */
export function issueUrls(issues) {
  const add = [], block = [];
  for (const issue of issues) {
    if (issue.pull_request || !/^\s*feito com refy\b/i.test(issue.title ?? "")) continue;
    const raw = `${issue.title}\n${issue.body ?? ""}`.match(/https?:\/\/[^\s<>()"'`]+/)?.[0];
    if (!raw) continue;
    let url;
    try { url = checkUrl(raw.replace(/[.,;:!?]+$/, "")).href; } catch { continue; }
    ((issue.labels ?? []).some((l) => (typeof l === "string" ? l : l?.name) === "recusado") ? block : add).push(url);
  }
  const blocked = new Set(block.map(host));
  return { add: [...new Set(add)].filter((url) => !blocked.has(host(url))), block: [...new Set(block)] };
}

const days = (from, to) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

/** Confere quem está na lista e os candidatos; devolve a lista nova e o que aconteceu com cada um.
 *  `forbidden` são os padrões que a árvore pública não pode ter. Eles ficam fora dela, então o
 *  chamador passa a lista; sem ela nada é filtrado e a lista grava só nome e endereço, sem a linha. */
export async function refresh({ entries, candidates, blocked = [], load, today, forbidden = null, budgetMs = 90_000, concurrency = 4, now = Date.now }) {
  const log = [], seen = new Set(), refused = new Set(blocked.map(host));
  const queue = [];
  for (const { url: raw, before } of [...entries.map((e) => ({ url: e.url, before: e })), ...candidates.map((url) => ({ url }))]) {
    let url;
    try { url = checkUrl(raw).href; } catch { log.push(`${raw}: endereço recusado`); continue; }
    if (seen.has(key(url))) continue;
    seen.add(key(url));
    if (refused.has(host(url))) { log.push(`${url}: recusado na issue; ${before ? "sai" : "não entra"}`); continue; }
    queue.push({ url, before });
  }
  const kept = (item, why) => {
    const { url, before } = item;
    if (before && days(before.checked, today) <= STALE_DAYS) return { entry: before, note: `${url}: ${why}; fica como estava (conferido em ${before.checked})` };
    return { note: `${url}: ${why}; ${before ? "sai, sem resposta há mais de 30 dias" : "não entra"}` };
  };
  const check = async (item) => {
    const { url, before } = item;
    try {
      const reply = await load(new URL("/robots.txt", url).href);
      const robots = typeof reply === "string" ? reply : reply.text;
      if (!robotsAllows(robots, new URL(url).pathname)) return { note: `${url}: o robots.txt não deixa conferir; ${before ? "sai" : "não entra"}` };
    } catch (error) {
      // robots.txt ausente (4xx) libera; servidor com erro ou sem resposta não deixa conferir agora.
      if (!(error.status >= 400 && error.status < 500)) return kept(item, `robots.txt sem resposta (${String(error.message ?? error).slice(0, 80)})`);
    }
    let html, final = url;
    try {
      const reply = await load(url);
      [html, final] = typeof reply === "string" ? [reply, url] : [reply.text, reply.url];
      // Redirecionou para outro host: vale também o robots.txt de lá.
      if (host(final) !== host(url)) {
        let robots = "";
        try { robots = await load(new URL("/robots.txt", final).href); robots = typeof robots === "string" ? robots : robots.text; } catch (error) { if (!(error.status >= 400 && error.status < 500)) throw error; }
        if (!robotsAllows(robots, new URL(final).pathname)) return { note: `${url}: o robots.txt de ${host(final)} não deixa conferir; ${before ? "sai" : "não entra"}` };
      }
    } catch (error) { return kept(item, String(error.message ?? error).slice(0, 120)); }
    if (!credit(html, final).link) return { note: `${url}: abriu sem link para o refy.design; ${before ? "sai" : "não entra"}` };
    const info = siteInfo(html, url);
    if (!forbidden) info.line = "";
    else if (forbidden.some(([re]) => re.test(`${url} ${info.name} ${info.line}`))) return { note: `${url}: nome ou texto que a lista pública não publica; não entra` };
    return { entry: { url, ...info, checked: today }, note: `${url}: ${before ? "fica" : "entra"}` };
  };
  const results = new Array(queue.length);
  const deadline = now() + budgetMs;
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (next < queue.length) {
      const index = next++;
      if (now() > deadline) { results[index] = kept(queue[index], "sem tempo nesta conferência"); continue; }
      // O orçamento é teto: site que ainda está sendo lido quando o tempo acaba fica como estava.
      let timer;
      const late = new Promise((done) => { timer = setTimeout(() => done(kept(queue[index], "sem tempo nesta conferência")), Math.max(0, deadline - now())); });
      results[index] = await Promise.race([check(queue[index]).catch((error) => kept(queue[index], String(error.message ?? error).slice(0, 120))), late]);
      clearTimeout(timer);
    }
  }));
  for (const result of results) log.push(result.note);
  const entriesOut = results.filter((r) => r.entry).map((r) => (forbidden ? r.entry : { ...r.entry, line: "" }));
  return { entries: entriesOut, log };
}

const TIMEOUT = 8_000, LIMIT = 3_000_000;
/** Um GET pelo IP que resolvePublic conferiu (o nome não é resolvido de novo), com User-Agent próprio. */
export function request(url, { address, family }) {
  return new Promise((done, fail) => {
    const req = (url.protocol === "https:" ? https : http).get(url, {
      headers: { "user-agent": AGENT, accept: "text/html,text/plain;q=0.9,*/*;q=0.1" },
      lookup: (_host, options, callback) => options?.all ? callback(null, [{ address, family }]) : callback(null, address, family),
      timeout: TIMEOUT,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        try { return done({ redirect: new URL(res.headers.location, url).href }); } catch { return fail(Error("redirecionamento com endereço inválido")); }
      }
      if (res.statusCode < 200 || res.statusCode >= 300) { res.resume(); return fail(Object.assign(Error(`respondeu ${res.statusCode}`), { status: res.statusCode })); }
      const chunks = []; let size = 0;
      res.on("data", (chunk) => { size += chunk.length; if (size <= LIMIT) chunks.push(chunk); else res.destroy(); });
      res.on("close", () => done({ text: Buffer.concat(chunks).toString("utf8") }));
      res.on("error", fail);
    });
    // `timeout` mede conexão parada; este é o teto do pedido inteiro, contra quem manda um byte por vez.
    const total = setTimeout(() => req.destroy(Error(`não terminou em ${TIMEOUT / 1000} s`)), TIMEOUT);
    req.on("close", () => clearTimeout(total));
    req.on("timeout", () => req.destroy(Error(`não respondeu em ${TIMEOUT / 1000} s`)));
    req.on("error", fail);
  });
}
/** GET com o endereço conferido a cada salto: nada de rede interna, nem por troca de DNS. */
export async function load(raw) {
  let next = raw;
  for (let hop = 0; hop <= 5; hop++) {
    let timer;
    const target = await Promise.race([resolvePublic(next), new Promise((_, fail) => { timer = setTimeout(() => fail(Error("DNS sem resposta")), TIMEOUT); })]).finally(() => clearTimeout(timer));
    const reply = await request(target.url, target);
    if (reply.text !== undefined) return { text: reply.text, url: target.url.href };
    next = reply.redirect;
  }
  throw Error("redireciona demais");
}

async function issues() {
  const all = [];
  for (let page = 1; page <= 5; page++) {
    // No CI, o token do próprio job tira o limite de 60 pedidos por hora da API sem login.
    const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    const reply = await fetch(`${ISSUES}&page=${page}`, { headers: { "user-agent": AGENT, accept: "application/vnd.github+json", ...(token ? { authorization: `Bearer ${token}` } : {}) }, signal: AbortSignal.timeout(TIMEOUT) });
    if (!reply.ok) throw Error(`issues: ${reply.status}`);
    const batch = await reply.json();
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Nada aqui trava a publicação: qualquer falha deixa a lista como estava e sai com 0.
  try {
    const args = process.argv.slice(2);
    const at = args.indexOf("--forbidden-from");
    const from = at >= 0 ? args[at + 1] : null;
    const root = resolve(args.find((a, i) => !a.startsWith("--") && !(at >= 0 && i === at + 1)) ?? ".");
    // A lista do que não pode vazar mora na árvore privada; quem publica passa o caminho.
    let forbidden = null;
    if (from) {
      try { forbidden = (await import(pathToFileURL(resolve(from)).href)).FORBIDDEN ?? null; } catch (error) { console.warn(`showcase-check: --forbidden-from não carregou (${error.message})`); }
    }
    if (!forbidden) console.warn("showcase-check: sem a lista do que não pode vazar; grava só nome e endereço");
    const file = join(root, "site/showcase.json");
    const data = JSON.parse(readFileSync(file, "utf8"));
    let found = { add: [], block: [] };
    if (!process.argv.includes("--sem-issues")) {
      try { found = issueUrls(await issues()); } catch (error) { console.warn(`showcase-check: issues não lidas (${error.message}); confere só a lista`); }
    }
    const { entries, log } = await refresh({ entries: data.entries, candidates: found.add, blocked: found.block, load, today: new Date().toISOString().slice(0, 10), forbidden });
    writeFileSync(file, `${JSON.stringify({ ...data, entries }, null, 2)}\n`);
    console.log(`showcase-check: ${entries.length} site(s) na lista\n${log.map((l) => `  ${l}`).join("\n")}`);
  } catch (error) {
    console.warn(`showcase-check: lista mantida como estava (${error.message})`);
  }
  // Conexão pendurada de algum site não segura o processo.
  process.exit(0);
}
