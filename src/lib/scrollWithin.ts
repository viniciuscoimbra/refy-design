/**
 * Mostra `target` rolando só os contêineres que ficam dentro de `boundary` (a lista do componente).
 * A janela e as caixas da página não se movem.
 *
 * Por quê: `scrollIntoView({ block: "nearest" })` rola todo ancestral, a janela inclusive. Um
 * Combobox aberto de início (`defaultOpen`) no meio de uma página longa fazia a página abrir rolada
 * até ele, com o título e a trilha fora da tela (1.45.1, coleções do refy.design).
 */
export function scrollWithin(target: HTMLElement | null | undefined, boundary: HTMLElement | null | undefined): void {
  if (!target || !boundary || typeof getComputedStyle === "undefined") return;
  for (let el = target.parentElement; el; el = el.parentElement) {
    const inside = el === boundary || boundary.contains(el);
    if (!inside) return;
    const overflow = getComputedStyle(el).overflowY;
    if ((overflow === "auto" || overflow === "scroll") && el.scrollHeight > el.clientHeight) {
      const box = el.getBoundingClientRect();
      const item = target.getBoundingClientRect();
      if (item.top < box.top) el.scrollTop -= box.top - item.top;
      else if (item.bottom > box.bottom) el.scrollTop += item.bottom - box.bottom;
      return;
    }
    if (el === boundary) return;
  }
}
