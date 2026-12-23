/** Where the VLibras widget comes from. It is a Brazilian government service, loaded from its own server. */
export const VLIBRAS_SRC = "https://vlibras.gov.br/app/vlibras-plugin.js";

type VLibrasWindow = Window & {
  VLibras?: { Widget?: (rootPath: string) => void };
  VLibrasWidget?: { open?: () => void };
};

// O VLibras é um só por página (window.VLibras): a primeira origem carregada vale para todas.
let load: Promise<void> | null = null;

/**
 * Loads the VLibras widget once per page and opens it. Nothing is requested before the first call:
 * the AccessibilityPanel calls it only when the person picks Libras. The first `src` wins for the
 * whole page. A failed load is forgotten, so the next call tries again.
 */
export function openVLibras(src: string = VLIBRAS_SRC): Promise<void> {
  const view = window as VLibrasWindow;
  if (!load) {
    load = new Promise<void>((resolve, reject) => {
      let url: URL;
      try {
        url = new URL(src, document.baseURI);
      } catch (error) {
        // Endereço inválido: esquece a tentativa, e a próxima chamada pode usar outro.
        load = null;
        reject(error);
        return;
      }
      const script = document.createElement("script");
      script.src = url.href;
      script.async = true;
      script.dataset.refyVlibras = "";
      const fail = (reason: unknown) => {
        script.remove();
        load = null;
        reject(reason instanceof Error ? reason : new Error(`VLibras did not load from ${url.href}`));
      };
      script.onload = () => {
        try {
          if (typeof view.VLibras?.Widget !== "function") throw new Error(`No VLibras widget at ${url.href}`);
          // Os arquivos do widget ficam na mesma pasta do script, também numa cópia própria: sem
          // isso o VLibras busca imagens e o app em vlibras.gov.br.
          view.VLibras.Widget(new URL(".", url).href.replace(/\/$/, ""));
          // Sem o open, o widget não abre: é falha, não sucesso calado.
          if (typeof view.VLibrasWidget?.open !== "function") throw new Error(`VLibras widget at ${url.href} has no open()`);
          resolve();
        } catch (error) {
          fail(error);
        }
      };
      script.onerror = () => fail(null);
      try {
        document.body.appendChild(script);
      } catch (error) {
        // Trusted Types ou CSP podem recusar o script na hora.
        fail(error);
      }
    });
  }
  return load.then(() => {
    // O próprio VLibras reabre o que ficou aberto na visita anterior; não abrir duas vezes.
    if (document.getElementById("vlibras-app-root")?.dataset.active === "true") return;
    view.VLibrasWidget?.open?.();
  });
}
