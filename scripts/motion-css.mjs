// Gera src/motion/motion.css a partir de src/motion/tokens.ts (molas do M3 em linear()).
// Uso: node scripts/motion-css.mjs [--check]. O --check falha se o CSS versionado não for o gerado.
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const out = join(tmpdir(), `refy-motion-tokens-${process.pid}.mjs`);
await build({ entryPoints: ["src/motion/tokens.ts"], bundle: true, format: "esm", outfile: out, logLevel: "error" });
const { motionCurves, motionEasings, motionDurations } = await import(pathToFileURL(out).href);

const kebab = (name) => name.replace(/[A-Z0-9]+/g, (part) => `-${part.toLowerCase()}`);
const springs = (scheme, indent) =>
  ["spatial", "effects"].flatMap((kind) =>
    ["fast", "default", "slow"].flatMap((speed) => {
      const curve = motionCurves(scheme)[kind][speed];
      return [`${indent}--motion-spring-${kind}-${speed}: ${curve.easing};`, `${indent}--motion-spring-${kind}-${speed}-duration: ${curve.duration}ms;`];
    }),
  );

const css = `/* Gerado por scripts/motion-css.mjs a partir de src/motion/tokens.ts. Não edite à mão. */
/* Molas do Material 3 (Compose, StandardMotionTokens e ExpressiveMotionTokens) como linear(). */
:root,
[data-motion-scheme="standard"] {
${springs("standard", "  ").join("\n")}
}

[data-motion-scheme="expressive"] {
${springs("expressive", "  ").join("\n")}
}

:root {
${Object.entries(motionEasings).map(([name, value]) => `  --motion-easing-${kebab(name)}: ${value};`).join("\n")}
${Object.entries(motionDurations).map(([name, value]) => `  --motion-duration-${kebab(name)}: ${value}ms;`).join("\n")}
}

/* Faixa em loop (Marquee): duas cópias lado a lado; a trilha anda metade do próprio tamanho. */
[data-motion-marquee] {
  --motion-marquee-gap: var(--space-8, 32px);
  position: relative;
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}
[data-motion-marquee-track] {
  display: flex;
  width: max-content;
  gap: var(--motion-marquee-gap);
  animation: refy-motion-marquee var(--motion-marquee-duration, 30s) linear infinite;
}
[data-motion-marquee="right"] [data-motion-marquee-track] { animation-direction: reverse; }
[data-motion-marquee][data-pause]:hover [data-motion-marquee-track],
[data-motion-marquee][data-pause]:focus-within [data-motion-marquee-track] { animation-play-state: paused; }
[data-motion-marquee][data-paused] [data-motion-marquee-track] { animation-play-state: paused; }
/* Botão Pausar: escondido até o foco do teclado, no meio da faixa, onde a máscara das bordas não apaga. */
[data-motion-marquee-toggle] {
  position: absolute;
  z-index: 1;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  translate: -50% -50%;
  padding: var(--space-1, 4px) var(--space-3, 12px);
  border: 0;
  border-radius: var(--radius-full, 999px);
  background: var(--ink-1, #111);
  color: var(--surface, #fff);
  font: inherit;
  font-size: var(--text-sm, 14px);
  cursor: pointer;
  clip-path: inset(50%);
  opacity: 0;
}
[data-motion-marquee-toggle]:focus-visible {
  clip-path: none;
  opacity: 1;
  outline: 2px solid var(--primary-ink, currentColor);
  outline-offset: 2px;
}
[data-motion-marquee-group] {
  display: flex;
  flex: none;
  gap: var(--motion-marquee-gap);
  align-items: center;
}
@keyframes refy-motion-marquee {
  to { transform: translateX(calc(-50% - var(--motion-marquee-gap) / 2)); }
}

/* Inclinação: o filho pode usar --motion-tilt-x/y para um brilho que segue o ponteiro. */
[data-motion-tilt] { transform-style: preserve-3d; will-change: transform; }

/* Troca de tela (viewTransition): sai com a mola de efeito, entra com a espacial. */
::view-transition-old(root) { animation: refy-motion-vt-out var(--motion-spring-effects-fast-duration) var(--motion-spring-effects-fast) both; }
::view-transition-new(root) { animation: refy-motion-vt-in var(--motion-spring-spatial-default-duration) var(--motion-spring-spatial-default) both; }
@keyframes refy-motion-vt-out { to { opacity: 0; } }
@keyframes refy-motion-vt-in { from { opacity: 0; transform: translateY(16px); } }

@media (prefers-reduced-motion: reduce) {
  [data-motion-marquee] { overflow-x: auto; mask-image: none; }
  [data-motion-marquee-track] { animation: none; }
  [data-motion-marquee-group][aria-hidden="true"] { display: none; }
  [data-motion-marquee-toggle] { display: none; }
  ::view-transition-old(root),
  ::view-transition-new(root) { animation: none; }
}
`;

const file = "src/motion/motion.css";
if (process.argv.includes("--check")) {
  if (readFileSync(file, "utf8") !== css) {
    console.error(`${file} desatualizado: rode node scripts/motion-css.mjs`);
    process.exit(1);
  }
  console.log(`${file} confere com src/motion/tokens.ts`);
} else {
  writeFileSync(file, css);
  console.log(`${file} gerado`);
}
