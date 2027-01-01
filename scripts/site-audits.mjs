// Mede de novo cada site de site/audits/ com a árvore atual e regrava o relatório. Rodar no
// fechamento da versão, depois do bump: o relatório diz com qual versão do Refy foi medido, e o
// comando de refazer que ele traz só funciona com uma versão publicada que já tem `refy audit`.
// Precisa de rede; a nuvem não alcança todos os sites, então roda no computador de quem publica.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { handle } from "../tools/refy-agent/mcp-server.mjs";

const dir = "site/audits";
for (const file of readdirSync(dir).filter((name) => name.endsWith(".json"))) {
  const before = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const reply = await handle({ method: "tools/call", params: { name: "refy_audit", arguments: { url: before.target.url } } });
  if (reply.isError) throw Error(`${file}: ${reply.content[0].text}`);
  const after = reply.structuredContent;
  writeFileSync(join(dir, file), `${JSON.stringify(after, null, 2)}\n`);
  console.log(`${file}: ${before.grade?.letter ?? "sem nota"} (${before.measuredWith.version}) -> ${after.grade?.letter ?? "sem nota"} (${after.measuredWith.version})`);
}
