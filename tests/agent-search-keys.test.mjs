import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { transformSync } from 'esbuild';

// Chave repetida num literal de objeto vale só a última: a primeira entrada some sem aviso.
// "configuracoes" estava duas vezes no glossário da busca (31/12/2026).
test('glossário e mapas da busca sem chave duplicada', () => {
  const file = new URL('../tools/refy-agent/search.mjs', import.meta.url);
  const { warnings } = transformSync(readFileSync(file, 'utf8'), { loader: 'js', format: 'esm', logLevel: 'silent', sourcefile: 'tools/refy-agent/search.mjs' });
  const duplicates = warnings.filter((warning) => /^Duplicate key/.test(warning.text)).map((warning) => `${warning.text} (linha ${warning.location?.line})`);
  assert.deepEqual(duplicates, []);
});
