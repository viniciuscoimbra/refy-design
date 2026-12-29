// Passo único antes de empurrar um trem: regenera o que é gerado e roda os mesmos passos dos jobs
// check e consumers do CI. Cada passo para no primeiro código diferente de zero, com o nome do passo.
// Na 1.44.0 o CI reprovou três vezes por arquivo gerado que ninguém regerou (maturidade, kit de IA,
// cobertura de interação) e por um passo que só o job consumers roda. Uso: npm run prepush:trem
import { execFileSync } from "node:child_process";

const env = { ...process.env, NODE_PATH: "" };
const step = (label, cmd, args) => {
  console.log(`\n== ${label}: ${cmd} ${args.join(" ")}`);
  try {
    execFileSync(cmd, args, { stdio: "inherit", env });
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

// Os passos dos jobs do CI, com os mesmos argumentos.
step("check (job check)", "npm", ["run", "check"]);
step("Storybook para os consumidores", "npm", ["run", "build-storybook"]);
node("consumidores (job consumers)", "scripts/test-consumers.mjs", "--", "--project=chromium");
console.log("\nprepush:trem verde: pode empurrar.");
