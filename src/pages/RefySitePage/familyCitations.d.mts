import type { ReactNode } from "react";
/** Primeira citação em código de cada família vira link para a ficha (familyCitations.mjs). */
export function linkFamilyCitations(node: ReactNode, isFamily: (name: string) => boolean, href: (name: string) => string): ReactNode;
