import { useEffect, useSyncExternalStore } from "react";
import type { RefyTheme } from "../lib/ThemeProvider";
import type { FontSet } from "../lib/fontSets";

/** A theme configuration file: everything that changes between themes lives in the JSON. */
export type ThemeFile = RefyTheme & {
  label: string;
  description: string;
  /** Font set the theme was designed with (`fontSets` key). */
  fonts: FontSet;
  /** Position in the site's hero switcher; absent means not listed there. */
  featured?: number;
};

// Every file in src/themes is a theme. Adding a theme is dropping a JSON file in that folder.
// A home do site carrega de cada tema só o nome e o conjunto de fontes, e o arquivo inteiro só do
// Refy, o tema padrão. O import nomeado com a query ?meta é outro módulo, e deixa o resto do JSON
// fora do pacote. O arquivo dos outros temas chega quando a página pede (loadSkin, useSkin) ou
// importa ./allSkins. Com todos inteiros na home, os sete temas da galeria e os quatro do seletor
// punham 9 KB gzip na primeira carga e estouravam o orçamento de 256 KB (12/2026).
const id = (path: string) => path.replace(/^.*\/(.+)\.json$/, "$1");
const byPath = <T,>(files: Record<string, T>) => Object.fromEntries(Object.entries(files).map(([path, value]) => [id(path), value]));
const labels = byPath(import.meta.glob<string>("../themes/*.json", { eager: true, query: "?meta", import: "label" }));
const fontsById = byPath(import.meta.glob<FontSet>("../themes/*.json", { eager: true, query: "?meta", import: "fonts" }));
// Os temas do seletor da home, com a posição de cada um. scripts/check-themes.mjs recusa um tema com
// `featured` fora desta lista; um tema da lista sem `featured` quebra o build.
const featuredById = byPath(
  import.meta.glob<number>(
    ["../themes/refy-site.json", "../themes/gradient.json", "../themes/terracota.json", "../themes/cobalto.json", "../themes/vidro.json"],
    { eager: true, query: "?meta", import: "featured" },
  ),
);
const loaders = byPath(import.meta.glob<ThemeFile>("../themes/*.json", { import: "default" }));
const bodies: Record<string, ThemeFile> = byPath(import.meta.glob<ThemeFile>("../themes/refy-site.json", { eager: true, import: "default" }));
// refy.json só guarda os tokens de fundação (objeto vazio) e não é um tema escolhível: existe um único
// Refy, o de refy-site.json, que vem primeiro e é o padrão. Os outros seguem a ordem da pasta.
const ids = ["refy-site", ...Object.keys(labels).filter((key) => key !== "refy" && key !== "refy-site").sort()];

export type SkinEntry = { label: string; fonts: FontSet; readonly description: string; readonly theme?: RefyTheme; featured?: number };
export const skins: Record<string, SkinEntry> = Object.fromEntries(
  ids.filter((key) => labels[key]).map((key) => [
    key,
    {
      label: labels[key],
      fonts: fontsById[key],
      get description() { return bodies[key]?.description ?? ""; },
      get theme() { return bodies[key]; },
      featured: featuredById[key],
    },
  ]),
);

let version = 0;
const listeners = new Set<() => void>();
const changed = () => { version += 1; listeners.forEach((listener) => listener()); };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

/** Põe no registro os arquivos de tema já importados (./allSkins faz isso com todos). */
export function registerSkins(files: Record<string, ThemeFile>) {
  let added = false;
  for (const [path, file] of Object.entries(files)) if (!bodies[id(path)]) { bodies[id(path)] = file; added = true; }
  if (added) changed();
}
export const skinLoaded = (key: string) => Boolean(bodies[key]) || !loaders[key];
/** Baixa o arquivo de um tema que a página ainda não tem. */
export function loadSkin(key: string): Promise<void> {
  if (skinLoaded(key)) return Promise.resolve();
  return loaders[key]().then((file) => registerSkins({ [`../themes/${key}.json`]: file }));
}
/** Garante o arquivo do tema e redesenha quando ele chega. Devolve se ele já está na página. */
export function useSkin(key: string): boolean {
  useSyncExternalStore(subscribe, () => version, () => version);
  useEffect(() => { void loadSkin(key); }, [key]);
  return skinLoaded(key);
}
