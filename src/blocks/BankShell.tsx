"use client";
import type { ReactNode } from "react";
import { AppShell } from "../index";
import { photos } from "./photos";

const glyph = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

export type BankSection = "home" | "pix" | "card" | "invest" | "statement";

const sections: Record<BankSection, { label: string; icon: ReturnType<typeof glyph> }> = {
  home: { label: "Home", icon: glyph("M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z") },
  pix: { label: "Pix", icon: glyph("M12 3l4.5 4.5L12 12 7.5 7.5zM12 12l4.5 4.5L12 21l-4.5-4.5zM3 12l4.5-4.5L12 12l-4.5 4.5zM12 12l4.5-4.5L21 12l-4.5 4.5z") },
  card: { label: "Card", icon: glyph("M3 6h18v12H3zM3 10h18M7 15h4") },
  invest: { label: "Invest", icon: glyph("M4 17l5-5 4 3 7-8M15 7h5v5") },
  statement: { label: "Statement", icon: glyph("M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6") },
};

/**
 * The bank app around its pages: the menu on the computer, the same menu in a drawer on the phone.
 * The home and the Pix flow use it, so they read as one product.
 */
export function BankShell({
  active,
  onNavigate,
  actions,
  children,
}: {
  active: BankSection;
  onNavigate?: (section: BankSection) => void;
  /** What sits at the end of the top bar, such as notifications and the profile photo. */
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <AppShell
      responsiveSidebar
      contentMaxWidth={1120}
      sidebar={{
        brand: "Aurora",
        groups: [
          {
            section: "Account",
            items: (Object.keys(sections) as BankSection[]).map((id) => ({ id, label: sections[id].label, icon: sections[id].icon })),
          },
        ],
        activeId: active,
        onNavigate: (next) => onNavigate?.(next.id as BankSection),
        account: { name: "Clara", initials: "CN", src: photos.personClara },
      }}
      topbar={{ showBrand: false, composition: "dense", crumbs: [{ label: sections[active].label }], actions }}
    >
      {children}
    </AppShell>
  );
}
