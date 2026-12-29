// Citação em código de um nome de família (<code>Drawer</code>) vira link para a ficha dela, na primeira
// vez que aparece na página. A auditoria de 12/2026 achou 690 citações em docs, blog e Para IAs, e
// nenhuma com link; o primeiro conserto ligava só o HTML estático, e o robô recebia um link que a
// pessoa não via. Esta função roda na árvore React, então o pré-render (scripts/site-seo.mjs) e o
// navegador (FamilyLinks.tsx) saem iguais. Fica em .mjs para o node --test importar sem build.
// O nome difere de FamilyLinks.tsx de propósito: num sistema de arquivos que não distingue maiúsculas, "./FamilyLinks"
// achava este .mjs primeiro (o Vite tenta .mjs antes de .tsx) e o build do site quebrava.
import { cloneElement, createElement, isValidElement } from "react";

const NAME = /^[A-Z][A-Za-z0-9]+$/;

/**
 * Devolve a árvore com a primeira citação de cada família envolta em <a href>. Não entra em <pre>,
 * em link nem em elemento com href (cartão, botão), e só olha os filhos: o que um componente desenha
 * por dentro fica como está.
 * @param {import("react").ReactNode} node
 * @param {(name: string) => boolean} isFamily
 * @param {(name: string) => string} href
 */
export function linkFamilyCitations(node, isFamily, href) {
  const seen = new Set();
  const visit = (item) => {
    if (Array.isArray(item)) return item.map(visit);
    if (!isValidElement(item)) return item;
    const props = item.props;
    if (item.type === "pre" || item.type === "a" || props.href !== undefined) return item;
    if (item.type === "code") {
      const name = typeof props.children === "string" ? props.children : "";
      if (!NAME.test(name) || !isFamily(name) || seen.has(name)) return item;
      seen.add(name);
      return createElement("a", item.key == null ? { href: href(name) } : { key: item.key, href: href(name) }, item);
    }
    if (props.children === undefined) return item;
    const children = visit(props.children);
    return Array.isArray(props.children) ? cloneElement(item, undefined, ...children) : cloneElement(item, undefined, children);
  };
  return visit(node);
}
