// Trabalho que o primeiro quadro não mostra: a moldura viva de template da home, as fontes dos outros
// temas, a ficha para a próxima página e a contagem do GitHub. `requestIdleCallback` sozinho não
// segura nada: no celular ele dispara entre dois pedaços do próprio app, e esses pedidos dividiam a
// banda com o JS e as fontes de que o maior texto da tela depende (LCP de 4 a 6 s no Lighthouse).
// Agora o trabalho sai no primeiro gesto da pessoa ou, sem gesto, quando a página carregou e ficou
// parada por `delay` ms. O movimento do mouse conta: no computador ele vem antes do clique no seletor
// de tema, que só se habilita com as fontes dos temas baixadas.
const gestures = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;

/** Roda `run` uma vez, no primeiro gesto ou depois da carga mais `delay` ms ociosos; devolve o cancelamento. */
export function whenSettled(run: () => void, delay = 3000): () => void {
  if (typeof window === "undefined") return () => undefined;
  const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 200));
  const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
  let finished = false;
  let timer = 0;
  let handle = 0;
  const stop = () => {
    finished = true;
    gestures.forEach((name) => window.removeEventListener(name, fire, true));
    window.removeEventListener("load", wait);
    window.clearTimeout(timer);
    cancelIdle(handle);
  };
  function fire() {
    if (finished) return;
    stop();
    run();
  }
  function wait() {
    timer = window.setTimeout(() => { handle = idle(fire); }, delay);
  }
  gestures.forEach((name) => window.addEventListener(name, fire, { capture: true, passive: true }));
  if (document.readyState === "complete") wait();
  else window.addEventListener("load", wait, { once: true });
  return stop;
}
