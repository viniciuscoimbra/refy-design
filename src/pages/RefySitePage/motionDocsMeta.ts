// Rótulo, descrição e seções da página /docs/movimento: ficam na primeira carga porque a barra
// lateral e o sumário precisam deles. O corpo (SiteMotionDocs.tsx) baixa sob demanda.
import type { Locale } from "./i18n";

export type MotionSection = "o-que-e" | "ver" | "instalar" | "react" | "molas" | "sem-react" | "galeria" | "menu" | "mobile" | "acessivel" | "gsap";

export const motionDocsMeta: Record<Locale, { label: string; description: string; sections: Record<MotionSection, string> }> = {
  pt: { label: "Movimento", description: "Revelar, texto por partes, FLIP, galeria, magnético e as molas do Material 3, num caminho opcional.", sections: { "o-que-e": "O que é", ver: "Ver funcionando", instalar: "Instalar", react: "React", molas: "Molas do Material 3", "sem-react": "Sem React", galeria: "Galeria", menu: "Menu e carregamento", mobile: "Mobile", acessivel: "Acessibilidade", gsap: "E o GSAP?" } },
  en: { label: "Motion", description: "Reveal, split text, FLIP, gallery, magnetic and the Material 3 springs, in an optional path.", sections: { "o-que-e": "What it is", ver: "See it working", instalar: "Install", react: "React", molas: "Material 3 springs", "sem-react": "Without React", galeria: "Gallery", menu: "Menu and loading", mobile: "Mobile", acessivel: "Accessibility", gsap: "What about GSAP?" } },
  es: { label: "Movimiento", description: "Revelar, texto por partes, FLIP, galería, magnético y los resortes de Material 3, en un camino opcional.", sections: { "o-que-e": "Qué es", ver: "Verlo funcionando", instalar: "Instalar", react: "React", molas: "Resortes de Material 3", "sem-react": "Sin React", galeria: "Galería", menu: "Menú y carga", mobile: "Mobile", acessivel: "Accesibilidad", gsap: "¿Y GSAP?" } },
};
