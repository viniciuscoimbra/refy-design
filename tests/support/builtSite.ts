import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { preview } from "vite";
import type { PreviewServer } from "vite";
import { expect, type Page } from "@playwright/test";

/**
 * Serve o site já construído (`npm run build:site`), como sai para o ar. REFY_SITE_DIST aponta
 * outra pasta de build, para medir uma versão anterior com o mesmo teste.
 */
export const siteDist = resolve(process.env.REFY_SITE_DIST ?? "dist-site");

export async function serveBuiltSite(options: { immutableAssets?: boolean } = {}): Promise<{ url: string; close: () => Promise<void> }> {
  if (!existsSync(resolve(siteDist, "index.html"))) throw new Error(`Falta ${siteDist}/index.html: rode npm run build:site antes.`);
  const server: PreviewServer = await preview({
    configFile: false,
    root: siteDist,
    logLevel: "silent",
    appType: "spa",
    build: { outDir: siteDist },
    preview: { host: "127.0.0.1", port: 0 },
    // Como no ar (_headers): /assets/* com cache imutável, e a recarga lê do cache sem perguntar ao
    // servidor. Sem isso a recarga revalida cada pedaço e a ordem de chegada é sempre a da rede.
    plugins: options.immutableAssets ? [{
      name: "refy-immutable-assets",
      configurePreviewServer(server) {
        server.middlewares.use((request, response, next) => {
          if (request.url?.startsWith("/assets/")) response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          next();
        });
      },
    }] : [],
  });
  const url = server.resolvedUrls?.local[0];
  if (!url) throw new Error("O servidor do site não informou o endereço.");
  return { url, close: () => server.close() };
}

/**
 * Espera o React montar a página. O build já entrega o HTML pronto, e o createRoot o troca inteiro
 * cerca de 200 ms depois. Um nó pego antes disso sai do DOM no meio da ação ("Element is not
 * attached to the DOM"), e um atributo posto nele some. Só os nós montados pelo React têm a chave
 * __reactFiber.
 */
export async function siteMounted(page: Page): Promise<void> {
  await expect.poll(() => page.evaluate(() => {
    const first = document.querySelector("#root > *");
    return !!first && Object.keys(first).some((key) => key.startsWith("__reactFiber"));
  })).toBe(true);
}
