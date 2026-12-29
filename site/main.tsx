// Entrada do site refy.design: a mesma página do Storybook, servida sozinha, sem o Storybook.
import { siteLocale } from "./locale";
import { registerLocaleChunks } from "./localeChunks";
import { canonicalPath, loadReferenceText, loadSiteText, pageHasOwnText } from "../src/pages/RefySitePage/i18n";
import { loadSkin, skinLoaded } from "../src/stories/skins";
import "../src/tokens/tokens.css";
import "../src/styles/fonts.css";
import "../src/styles/global.css";
import "./site.css";

// A tab opened before a deploy still asks for the previous build's chunks, which the new deploy
// no longer has: the page lost its styles mid-navigation. Reload once to get the current build.
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  const key = "refy:reloaded-for-build";
  try { if (sessionStorage.getItem(key) === location.pathname) return; sessionStorage.setItem(key, location.pathname); } catch { /* no storage */ }
  location.reload();
});

// Os textos do idioma chegam antes da página: há frase traduzida no nível de módulo, que precisa
// do dicionário já carregado quando o módulo roda. Cada visita baixa só o próprio idioma; a ficha
// dos componentes e os exemplos chegam com a primeira página que os mostra (useReferenceText).
registerLocaleChunks();
// Fora da home, a página só aparece com a ficha carregada (useReferenceText): o pedido sai junto com
// o dicionário, e não depois que o app monta, o que custava uma ida e volta inteira antes do LCP.
const path = canonicalPath(location.pathname);
if (path !== "/" && !pageHasOwnText(path)) loadReferenceText(siteLocale).catch(() => undefined);
// O tema guardado (ou o pedido pela moldura) pode ser um dos que não vêm na primeira carga: nesse caso
// o arquivo desse tema chega antes da página, e a primeira pintura já sai nele.
const wanted = (() => {
  try { return new URLSearchParams(location.search).get("refySkin") ?? localStorage.getItem("refy:skin"); } catch { return null; }
})();
const allThemes = wanted && !skinLoaded(wanted) ? loadSkin(wanted).catch(() => undefined) : undefined;
Promise.all([loadSiteText(siteLocale), allThemes]).then(() => import("./app")).then(({ mount }) => mount());
