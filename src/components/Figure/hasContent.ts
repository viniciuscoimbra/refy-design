import { Fragment, isValidElement, type ReactNode } from "react";

/**
 * Legenda que mostra algo: nem vazia, nem só espaços, nem booleano, nem lista ou fragmento vazios.
 * `0` conta, e qualquer elemento conta: apagar a legenda de quem escreveu é pior que um nome fraco,
 * e quem precisa de outro nome para a área passa `scrollLabel`.
 */
export function hasContent(node: ReactNode): boolean {
  if (node == null || typeof node === "boolean") return false;
  if (typeof node === "string") return node.trim() !== "";
  if (Array.isArray(node)) return node.some(hasContent);
  if (isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment) return hasContent(node.props.children);
  if (typeof node === "object" && Symbol.iterator in node) return Array.from(node as Iterable<ReactNode>).some(hasContent);
  return true;
}

type RegionName = { kind: "caption" } | { kind: "label"; label: string } | { kind: "none" };

/**
 * Nome da área de rolagem: `scrollLabel`, quando vem, decide; senão a legenda que mostra algo;
 * senão o `alt`, e por último `aria-label`. Quem tem legenda que não diz o que a imagem é tem saída.
 */
export function regionName({ scrollLabel, caption, alt, ariaLabel }: { scrollLabel?: string; caption?: ReactNode; alt?: string; ariaLabel?: string }): RegionName {
  const explicit = scrollLabel?.trim();
  if (explicit) return { kind: "label", label: explicit };
  if (hasContent(caption)) return { kind: "caption" };
  const fallback = [alt, ariaLabel].map((name) => name?.trim()).find(Boolean);
  return fallback ? { kind: "label", label: fallback } : { kind: "none" };
}
