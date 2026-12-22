// Molas do @refy-design/web/motion: os valores do Compose viram curvas que fazem o que o M3 descreve.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const out = join(tmpdir(), `refy-motion-test-${process.pid}.mjs`);
await build({ entryPoints: ["src/motion/core.ts"], bundle: true, format: "esm", outfile: out, logLevel: "error" });
const core = await import(pathToFileURL(out).href);
const tokensOut = join(tmpdir(), `refy-motion-tokens-test-${process.pid}.mjs`);
await build({ entryPoints: ["src/motion/tokens.ts"], bundle: true, format: "esm", outfile: tokensOut, logLevel: "error" });
const { motionCurves, motionSprings } = await import(pathToFileURL(tokensOut).href);

const peak = (spring) => {
  let max = 0;
  for (let t = 0; t < 2; t += 0.001) max = Math.max(max, springPositionOf(spring, t));
  return max;
};
const springPositionOf = (spring, t) => {
  const w0 = Math.sqrt(spring.stiffness);
  if (spring.damping >= 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const wd = w0 * Math.sqrt(1 - spring.damping ** 2);
  return 1 - Math.exp(-spring.damping * w0 * t) * (Math.cos(wd * t) + ((spring.damping * w0) / wd) * Math.sin(wd * t));
};

test("efeito nunca passa do destino; espacial expressivo rápido passa e volta", () => {
  for (const scheme of ["standard", "expressive"]) for (const speed of ["fast", "default", "slow"]) assert.ok(peak(motionSprings[scheme].effects[speed]) <= 1.0001, `${scheme} effects ${speed}`);
  assert.ok(peak(motionSprings.expressive.spatial.fast) > 1.05, "expressive spatial fast tem passagem visível");
  assert.ok(peak(motionSprings.standard.spatial.fast) < 1.01, "standard spatial fast quase sem passagem");
});

test("rápido < padrão < lento, nos dois esquemas", () => {
  for (const scheme of ["standard", "expressive"]) {
    const c = motionCurves(scheme);
    for (const kind of ["spatial", "effects"]) {
      assert.ok(c[kind].fast.duration < c[kind].default.duration && c[kind].default.duration < c[kind].slow.duration, `${scheme} ${kind}`);
      for (const speed of ["fast", "default", "slow"]) {
        assert.match(c[kind][speed].easing, /^linear\(0, .*, 1\)$/);
        assert.ok(c[kind][speed].duration > 100 && c[kind][speed].duration <= 700, `${scheme} ${kind} ${speed}: ${c[kind][speed].duration}ms`);
      }
    }
  }
});

test("motion.css traz as 6 molas de cada esquema", () => {
  const css = readFileSync("src/motion/motion.css", "utf8");
  const curve = motionCurves("expressive").spatial.fast;
  assert.ok(css.includes(`--motion-spring-spatial-fast: ${curve.easing};`));
  assert.ok(css.includes(`--motion-spring-spatial-fast-duration: ${curve.duration}ms;`));
  assert.equal(css.match(/--motion-spring-[a-z]+-[a-z]+:/g).length, 12);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test("sequência: início, fim, centro e bordas", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => core.staggerDelay(i, 5, 10)), [0, 10, 20, 30, 40]);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => core.staggerDelay(i, 5, 10, "end")), [40, 30, 20, 10, 0]);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => core.staggerDelay(i, 5, 10, "center")), [20, 10, 0, 10, 20]);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => core.staggerDelay(i, 5, 10, "edges")), [0, 10, 20, 10, 0]);
});

test("fora do navegador nada anima e o movimento conta como reduzido", () => {
  assert.equal(core.prefersReducedMotion(), true);
  assert.equal(core.animate({}, [{ opacity: 0 }, { opacity: 1 }]), null);
});

test("galeria: cortina e morph terminam na hora fora do navegador", async () => {
  await core.wipe({}, {}, "left");
  const box = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }) };
  await core.morph(box, box);
  await core.morph(box, box, { reverse: true });
  for (const preset of ["clip-down", "clip-right", "circle"]) assert.ok(core.revealPresets[preset], preset);
});

test("cortina do menu termina na hora fora do navegador", async () => {
  await core.curtain({}, null);
  await core.curtain({}, { x: 0, y: 0 }, { reverse: true });
});
