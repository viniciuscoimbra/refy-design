"use client";
import { forwardRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import type { SiteHeaderAction, SiteHeaderCoreProps, SiteHeaderLink, SiteHeaderTone } from "../../contracts/site-header";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { useResolvedMode } from "../../lib/ThemeProvider";
import { Button } from "../Button";
import { Drawer } from "../Drawer";
import { NavigationMenu } from "../NavigationMenu";
import { isDarkChannels, isDarkColor } from "./siteHeaderInk";
import styles from "./SiteHeader.module.css";

export type { SiteHeaderAction, SiteHeaderLink, SiteHeaderTone };

/** Props for the SiteHeader component. */
export interface SiteHeaderProps extends SiteHeaderCoreProps, Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Link "Skip to content" before the header, hidden until focused. It moves focus to the element with `mainId`, or to the first `<main>`. Default `true`; turn it off only if the page already has one. */
  skipLink?: boolean;
  /** Id of the main content the skip link jumps to. Without it, the first `<main>` on the page. */
  mainId?: string;
}

const useIsoLayoutEffect = typeof window === "undefined" ? () => {} : useLayoutEffect;

/** Fundo do cabeçalho é escuro? O navegador converte qualquer notação (oklch, color()) num canvas 1×1. */
function backgroundIsDark(node: HTMLElement): boolean {
  const color = getComputedStyle(node).backgroundColor;
  const direct = isDarkColor(color);
  if (direct !== null) return direct;
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return false;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
  return a > 0 && isDarkChannels(r, g, b);
}

/**
 * SiteHeader: cabeçalho de site público. Logo que leva ao início, os links no NavigationMenu e uma
 * ação sempre à vista; na tela estreita, só os links vão para um Drawer atrás do botão Menu. O
 * cabeçalho mede o próprio fundo e mostra o logo feito para ele; sem esse, o outro vai sobre uma placa.
 */
export const SiteHeader = forwardRef<HTMLElement, SiteHeaderProps>(function SiteHeader(
  { logo, logoInverse, homeLabel, homeHref = "/", links, activeId, onNavigate, action, tone = "surface", sticky = false, skipLink = true, mainId, className, ...rest },
  ref,
) {
  const m = useComponentMessages("siteHeader", enMessages.siteHeader);
  const mode = useResolvedMode();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const own = useRef<HTMLElement | null>(null);
  const setRefs = useCallback(
    (node: HTMLElement | null) => {
      own.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  // O fundo vem do tema (marca, superfície, modo), então só dá para saber medindo; mede de novo
  // quando o tema muda acima do cabeçalho (atributos e estilo do escopo e da raiz).
  useIsoLayoutEffect(() => {
    const node = own.current;
    if (!node) return;
    const measure = () => setDark(backgroundIsDark(node));
    measure();
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(measure);
    const options = { attributes: true, attributeFilter: ["style", "class", "data-theme", "data-refy-brand"] };
    observer.observe(document.documentElement, options);
    const scope = node.parentElement?.closest("[data-refy-scope]");
    if (scope) observer.observe(scope, options);
    return () => observer.disconnect();
  }, [tone, mode]);
  // Mostra o logo feito para o fundo; se só há o outro, ele vai sobre uma placa do tom contrário.
  const fits = dark ? logoInverse : logo;
  const shownLogo: ReactNode = fits ?? logo ?? logoInverse;
  const plate = fits ? undefined : dark ? "light" : "dark";

  // Sem roteador do app, o item de submenu segue o próprio href (o Menu só devolve o id).
  const items = links.map((link) =>
    link.entries
      ? {
          ...link,
          entries: link.entries.map((entry) => ({
            id: entry.id,
            label: entry.label,
            onSelect: !onNavigate && entry.href ? () => window.location.assign(entry.href as string) : undefined,
          })),
        }
      : link,
  );
  const drawerLink = (item: { id: string; label: string; href?: string }) => (
    <a
      key={item.id}
      href={item.href ?? "#"}
      className={styles.drawerLink}
      aria-current={activeId === item.id ? "page" : undefined}
      onClick={(event: MouseEvent) => {
        if (onNavigate || !item.href) event.preventDefault();
        onNavigate?.(item.id);
        setOpen(false);
      }}
    >
      {item.label}
    </a>
  );

  const skipToMain = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = (mainId ? document.getElementById(mainId) : null) ?? document.querySelector("main");
    if (!target) return;
    event.preventDefault();
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus();
    target.scrollIntoView({ block: "start" });
  };

  return (
    <>
      {skipLink && (
        <a className={styles.skip} href={mainId ? `#${mainId}` : "#main"} onClick={skipToMain}>
          {m.skipToContent}
        </a>
      )}
      <header ref={setRefs} className={cn(styles.header, sticky && styles.sticky, className)} data-tone={tone} data-ink={dark ? "light" : "dark"} {...rest}>
        <div className={styles.bar}>
          <a href={homeHref} className={styles.home} aria-label={shownLogo ? homeLabel : undefined} data-plate={plate}>
            {shownLogo ?? <span className={styles.homeText}>{homeLabel}</span>}
          </a>
          <div className={styles.links}>
            <NavigationMenu items={items} activeId={activeId} onNavigate={onNavigate} label={m.navigation} />
          </div>
          {action && (
            <Button
              className={styles.action}
              variant={tone === "brand" ? "secondary" : "primary"}
              href={action.href}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          )}
          <Button variant="ghost" className={styles.menuButton} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}>
            {m.menu}
          </Button>
        </div>
      </header>
      {/* Irmão do header, não filho: o header tem container-type e, fixo, z-index; ali dentro a gaveta ficaria presa. */}
      <Drawer open={open} onOpenChange={setOpen} side="right" title={m.menu}>
        <nav aria-label={m.navigation} className={styles.drawerNav}>
          {links.map((item) =>
            item.entries ? (
              <div key={item.id} role="group" aria-label={item.label} className={styles.drawerGroup}>
                <span className={styles.drawerGroupTitle} aria-hidden="true">
                  {item.label}
                </span>
                {item.entries.map(drawerLink)}
              </div>
            ) : (
              drawerLink(item)
            ),
          )}
        </nav>
      </Drawer>
    </>
  );
});
