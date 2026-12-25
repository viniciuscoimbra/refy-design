// Publica em <build>/demo as fotos e a mídia de demonstração dos exemplos da documentação.
// O código de exemplo aponta para https://refy.design/demo/<arquivo>, que precisa existir.
// Uso: node scripts/site-demo-assets.mjs <pasta-do-build>   (ex.: dist-site)
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "dist-site");
if (!existsSync(out)) throw Error(`${out} não existe; rode o build do site antes.`);
const target = join(out, "demo");
mkdirSync(target, { recursive: true });
let count = 0;
for (const dir of ["src/blocks/photos", "src/blocks/media"]) {
  for (const name of readdirSync(dir)) {
    if (!/\.(webp|jpg|png|mp3|webm)$/.test(name)) continue;
    copyFileSync(join(dir, name), join(target, name));
    count++;
  }
}
// Prévias de família e de template (scripts/site-previews.mjs), que o tradutor mostra na conversa.
let previews = 0;
for (const sub of ["", "templates"]) {
  const from = join("site/previews", sub);
  if (!existsSync(from)) continue;
  mkdirSync(join(out, "previews", sub), { recursive: true });
  for (const name of readdirSync(from)) {
    if (!name.endsWith(".webp")) continue;
    copyFileSync(join(from, name), join(out, "previews", sub, name));
    previews++;
  }
}
console.log(`OK: ${count} arquivos de demonstração em ${target} e ${previews} prévias em ${join(out, "previews")}.`);
