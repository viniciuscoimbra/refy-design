// Link da citação de componente (familyCitations.mjs) com as famílias do catálogo e o endereço da ficha
// em português; o i18n troca pelo do idioma no navegador, e o build pelo prefixLinks. A home não
// importa este módulo: docs, Para IAs e versões o carregam por familyLinksHost.tsx; blog, Fundamentos
// e Padrões, que já baixam sob demanda, o importam direto.
import type { ReactNode } from "react";
import { componentCatalog } from "../PlaygroundPage/catalog";
import { familyHref } from "./SiteCatalog";
import { linkFamilyCitations } from "./familyCitations.mjs";

const families = new Set(componentCatalog.map((item) => item.id));
export const linkFamilies = (body: ReactNode) => linkFamilyCitations(body, (name) => families.has(name), familyHref);
