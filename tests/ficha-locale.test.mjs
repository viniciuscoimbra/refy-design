import { test } from "node:test";
import assert from "node:assert/strict";
import { englishLines, fichaPhrases, missingFichaText, translated } from "../scripts/ficha-locale.mjs";

test("toda frase da ficha tem tradução em pt e es", () => {
  assert.deepEqual(missingFichaText().map((item) => `${item.family} · ${item.locale} · ${item.where}: ${item.text}`), []);
});

test("frase sem entrada no dicionário reprova; nome próprio e frase em português passam", () => {
  const doc = {
    id: "Hero",
    examples: [{ label: "Layout hooks", description: "" }, { label: "Playground", description: "" }],
    api: [{ name: "Hero", props: [{ name: "width", description: "Page width, the same as Section." }] }],
  };
  const dict = { docs: {}, site: {}, source: { "Item acionável.": "Actionable item." }, names: {} };
  const missing = fichaPhrases(doc).filter((phrase) => !translated(dict, phrase)).map((phrase) => phrase.text);
  assert.deepEqual(missing, ["Layout hooks", "Page width, the same as Section."]);
  assert.equal(translated(dict, { where: "prop Card.x", text: "Item acionável." }), true);
});

test("inglês na tela: recusa a frase do exemplo do Hero e deixa passar prosa traduzida que cita prop", () => {
  assert.deepEqual(englishLines(["Buy and sell with people around you. Every listing shows the seller, the distance and the price before you open it."]).length, 1);
  assert.deepEqual(englishLines(["The new plan is live and you can use it."]).length, 1);
  assert.deepEqual(englishLines([
    "Passe eta com from e to para a janela de chegada.",
    "Fuso de qual lugar usar. Padrão \"from\"; horários de chegada usam \"to\".",
    "for (const item of items) {",
    "Compre e venda com gente perto de você.",
  ]), []);
});
