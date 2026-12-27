// Moeda pelo idioma (1.37.0): os templates em inglês e espanhol mostravam R$ fixo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync("src/lib/currencyOf.ts", "utf8");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { currencyOf } = await import(`data:text/javascript,${encodeURIComponent(js)}`);

test("currencyOf: a moeda sai da região do idioma, e tag inválida cai em dólar", () => {
  assert.equal(currencyOf("pt-BR"), "BRL");
  assert.equal(currencyOf("pt"), "BRL");
  assert.equal(currencyOf("en"), "USD");
  assert.equal(currencyOf("en-US"), "USD");
  assert.equal(currencyOf("en-GB"), "GBP");
  assert.equal(currencyOf("es"), "EUR");
  assert.equal(currencyOf("es-MX"), "MXN");
  assert.equal(currencyOf("pt-PT"), "EUR");
  assert.equal(currencyOf("de"), "EUR");
  assert.equal(currencyOf("nada válido"), "USD");
});

test("nenhum template fora do Pix escreve BRL ou R$ fixo", () => {
  const blocks = ["AreaSearch", "AssistantSearch", "Bank", "Bento", "Checkout", "Contract", "Delivery", "FlightSearch", "Menu", "MenuItem", "Order", "ProductPage", "SeatSelect", "Spreadsheet", "StaySearch", "Store", "Swipe", "Visit"];
  for (const name of blocks) {
    const code = readFileSync(`src/blocks/${name}Block.tsx`, "utf8");
    assert.doesNotMatch(code, /currency: "BRL"|currency={?"BRL"|R\$/, `${name}Block`);
  }
});
