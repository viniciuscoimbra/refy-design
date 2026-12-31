// Passo único antes de empurrar um trem: regenera o que é gerado e roda os mesmos passos dos jobs
// check do CI e o peso da home. Cada passo para no primeiro código diferente de zero, com o nome do passo.
// Na 1.44.0 o CI reprovou três vezes por arquivo gerado que ninguém regerou (maturidade, kit de IA,
// cobertura de interação) e por um passo que só o job consumers roda. Uso: npm run prepush:trem
import { execFileSync } from "node:child_process";

const env = { ...process.env, NODE_PATH: "" };
const step = (label, cmd, args, extra = {}) => {
  console.log(`\n== ${label}: ${cmd} ${args.join(" ")}`);
  try {
    execFileSync(cmd, args, { stdio: "inherit", env: { ...env, ...extra } });
  } catch (error) {
    console.error(`\nprepush:trem reprovou em "${label}" (código ${error.status ?? 1}).`);
    process.exit(error.status || 1);
  }
};
const node = (label, ...args) => step(label, "node", args);

// Geradores, na ordem em que um lê o que o outro escreve: tokens e docs antes do kit de IA, a
// maturidade depois dos testes de IA, e o kit de novo no fim porque ele lê maturidade e índice.
node("tokens", "scripts/tokens.mjs");
node("inventário de tokens", "scripts/check-tokens.mjs", "--inventory");
node("docs dos componentes", "scripts/component-docs.mjs");
node("histórico da API", "scripts/api-history.mjs");
node("kit de IA", "scripts/agent-kit.mjs");
node("testes de IA", "scripts/ai-tests.mjs");
node("maturidade", "scripts/maturity-evidence.mjs");
node("componentes nativos", "scripts/native-components.mjs");
node("paridade nativa", "scripts/native-parity.mjs");
node("cobertura de interação", "scripts/interaction-coverage.mjs");
node("índice de templates", "scripts/template-index.mjs");
node("CHANGELOG pt e es", "scripts/changelog-i18n.mjs");
node("kit de IA, de novo", "scripts/agent-kit.mjs");

// Gerado e não guardado reprova no CI e passa aqui: o docs-sync local lê a árvore de trabalho.
const dirty = execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim();
if (dirty) {
  console.error(`\nOs geradores mudaram arquivos. Guarde no commit (e rode docs-sync record se pedir) antes de empurrar:\n${dirty}`);
  process.exit(1);
}

// O job check, rápido (2 a 3 min) e o que mais reprovava. Storybook, consumidores e navegador ficam com o
// CI do PR, que roda os três em paralelo: repetir aqui era metade dos 94 min antes do PR da 1.46.0
// (decisão de 31/12/2026, conserto das subidas).
step("check (job check)", "npm", ["run", "check"]);
// Os cartões de compartilhar levam ~15 min e não entram no peso da home: cópia, como no CI.
step("site para o peso da home", "npm", ["run", "build:site"], { REFY_OG_CARDS: "copy" });
// Base do delta: o tronco de trabalho mais novo do remoto, ou o main onde não houver um.
const trunk = execFileSync("git", ["for-each-ref", "--sort=-refname", "--format=%(refname:short)", "refs/remotes/origin/trabalho/"], { encoding: "utf8" }).split("\n")[0] || "origin/main";
node("peso da home e quanto esta branch soma", "scripts/home-budget.mjs", "dist-site", "--base", trunk);
console.log("\nprepush:trem verde: pode empurrar.");
