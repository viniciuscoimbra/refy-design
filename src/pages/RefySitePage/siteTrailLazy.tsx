// A trilha visível das páginas do site. O Breadcrumb não entra no pacote da home (orçamento de JS):
// a trilha carrega à parte e, até chegar, o rótulo antigo ocupa o lugar dela.
import { Suspense, lazy } from "react";

export interface TrailItem { label: string; href?: string }
export interface SiteTrailProps { items: TrailItem[]; onLink: (href: string) => void }

const Trail = lazy(() => import("./SiteTrail").then((module) => ({ default: module.SiteTrail })));

export function SiteTrail({ fallback, ...props }: SiteTrailProps & { fallback: string }) {
  return <Suspense fallback={fallback}><Trail {...props} /></Suspense>;
}
