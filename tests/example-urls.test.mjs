import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

// Os exemplos da ficha rodam no site e vão para o código que a pessoa copia. Um endereço que só existe
// no Storybook (iframe.html?id=...&viewMode=story) abria 404 dentro do DeviceFrame no refy.design até a 1.44.3.
const dir = "src/pages/PlaygroundPage/documentation";

const literal = /(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g;
const srcLiteral = /\bsrc\s*(?::|=\{?)\s*(['"`])([^'"`]*)\1/g;

export function exampleUrlProblems(code) {
  const problems = [];
  for (const [, , value] of code.matchAll(literal)) {
    if (/viewMode=story|^iframe\.html\b/.test(value)) problems.push(`endereço do Storybook: ${value}`);
  }
  for (const [, , value] of code.matchAll(srcLiteral)) {
    // Caminho relativo muda de destino conforme a página que mostra o exemplo; esquema próprio (invalid:, data:) é proposital.
    if (value && !/^(\/|[a-z][a-z0-9+.-]*:)/i.test(value)) problems.push(`src relativo: ${value}`);
  }
  return problems;
}

test("exemplo de ficha não carrega endereço que só existe no Storybook nem src relativo", () => {
  const found = [];
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".json"))) {
    const doc = JSON.parse(readFileSync(`${dir}/${file}`, "utf8"));
    for (const example of doc.examples ?? []) {
      for (const problem of exampleUrlProblems(example.code ?? "")) found.push(`${file} · ${example.id}: ${problem}`);
    }
  }
  assert.deepEqual(found, []);
});

test("recusa o caso do DeviceFrame e deixa passar os vizinhos", () => {
  assert.equal(exampleUrlProblems("const page =\n  'iframe.html?id=components-molecules-sectionheader--playground&viewMode=story';").length, 1);
  assert.equal(exampleUrlProblems('<DeviceFrame src="pages/home.html" />').length, 1);
  assert.deepEqual(exampleUrlProblems("const page = '/';"), []);
  assert.deepEqual(exampleUrlProblems('<Video src="https://example.com/a.mp4" />'), []);
  assert.deepEqual(exampleUrlProblems("{ src: 'invalid://property-photo' }"), []);
  assert.deepEqual(exampleUrlProblems("<img src={photo} />"), []);
});
