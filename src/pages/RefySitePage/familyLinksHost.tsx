// Porta de entrada leve do link de componente (FamilyLinks.tsx): SiteDocs e SiteProject entram na home,
// e o catálogo de links não. O pedaço baixa quando uma página de texto aparece; até lá o texto fica sem
// os links. O build chama loadFamilyLinks antes de renderizar, e o HTML estático sai com eles.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

type Links = typeof import("./FamilyLinks");
let links: Links | undefined;
let loading: Promise<Links> | undefined;
export const loadFamilyLinks = () => (loading ??= import("./FamilyLinks").then((module) => (links = module)));

export function FamilyLinked({ children }: { children: ReactNode }) {
  const [, setReady] = useState(false);
  useEffect(() => { if (!links) void loadFamilyLinks().then(() => setReady(true)); }, []);
  return <>{links ? links.linkFamilies(children) : children}</>;
}
