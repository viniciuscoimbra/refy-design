// Importar este módulo põe todos os temas na página (por isso ele está em sideEffects no package.json:
// sem isso o build descarta o import sem nome). Serve a quem mostra ou edita qualquer tema
// (galeria, editor, Playground, Storybook); a home importa só ./skins, que traz inteiro só o Refy.
import { registerSkins } from "./skins";
import type { ThemeFile } from "./skins";

registerSkins(import.meta.glob<ThemeFile>("../themes/*.json", { eager: true, import: "default" }));
