"use client";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { BrandLogo } from "../BrandLogo";
import type { BrandLogoBrand } from "../BrandLogo";
import { Drawer } from "../Drawer";
import { IconButton } from "../IconButton";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Sidebar } from "../Sidebar";
import type { SidebarProps } from "../Sidebar";
import { Topbar } from "../Topbar";
import type { TopbarProps } from "../Topbar";
import styles from "./AppShell.module.css";

import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
/** Props for the authenticated application shell layout. */
export interface AppShellProps {
  /** Props passed to the Sidebar. */
  sidebar: SidebarProps;
  /** Props passed to the Topbar. */
  topbar: TopbarProps;
  /** Maximum width of the content column. Default 1240px. */
  contentMaxWidth?: number;
  /** Below 720 px, the Sidebar becomes a Drawer opened from a button in the Topbar. */
  responsiveSidebar?: boolean;
  /** Bar shown at the bottom only when the shell is 720 px wide or less, such as a `BottomNav`. Without `responsiveSidebar`, it takes the place of the Sidebar there. */
  bottomNav?: ReactNode;
  navigationLabel?: string;
  /** Explicit theme. When omitted, inherits the global Storybook/app theme. */
  theme?: "light" | "dark" | "editorial";
  children: ReactNode;
  className?: string;
}

/**
 * Layout completo do app autenticado: [Sidebar] [Topbar + conteúdo].
 * É só composição — não duplica estilo dos filhos.
 */
export function AppShell({
  sidebar,
  topbar,
  contentMaxWidth = 1240,
  responsiveSidebar = false,
  bottomNav,
  navigationLabel: navigationLabelProp,
  theme,
  children,
  className,
}: AppShellProps) {
  const m = useComponentMessages("appShell", enMessages.appShell);
  const navigationLabel = navigationLabelProp ?? m.openNavigation;
  const [mobile, setMobile] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const [navigationOpen, setNavigationOpen] = useState(false);
  // In the phone drawer the main action closes the drawer first, as the menu items do: what it opens
  // (a window, a page) would otherwise sit behind the drawer, and the drawer stayed over the result.
  // The action waits until the drawer has left and given the focus back to the menu button, so a window
  // it opens returns the focus there when it closes.
  const drawerCta = sidebar.cta && {
    ...sidebar.cta,
    onClick: () => {
      setNavigationOpen(false);
      const run = sidebar.cta?.onClick;
      if (!run) return;
      let frames = 0;
      const wait = () => {
        if (document.querySelector(`.${styles.navigationDrawer}`) && frames++ < 90) window.requestAnimationFrame(wait);
        else window.requestAnimationFrame(() => run());
      };
      window.requestAnimationFrame(wait);
    },
  };
  const mainId = `${useId()}-main`;
  // Celular ou computador se decide antes da pintura, na montagem e a cada mudança de largura. Com
  // useEffect e setState comum, a largura nova pintava um quadro ainda com o menu lateral: a 375 px o
  // conteúdo ficava com 119 px e a página rolava para o lado.
  useLayoutEffect(() => {
    if (!responsiveSidebar && !bottomNav) return;
    const shell = shellRef.current;
    if (!shell) return;
    const isMobile = () => shell.getBoundingClientRect().width <= 720;
    setMobile(isMobile());
    const observer = new ResizeObserver(() => {
      const next = isMobile();
      flushSync(() => setMobile(next));
    });
    observer.observe(shell);
    return () => observer.disconnect();
  }, [responsiveSidebar, Boolean(bottomNav)]);
  const drawerNavigation = responsiveSidebar && mobile;
  const showBottomNav = Boolean(bottomNav) && mobile;
  const hideSidebar = showBottomNav && !responsiveSidebar;
  const navigationBrand = typeof sidebar.brand === "string" && ["refy"].includes(sidebar.brand) ? <BrandLogo brand={sidebar.brand as BrandLogoBrand} symbol/> : sidebar.brand ?? m.navigation;
  return (
    <div ref={shellRef} className={cn(styles.shell, className)} data-theme={theme} data-refy-app-shell="">
      <a className={styles.skip} href={`#${mainId}`} onClick={(event) => { event.preventDefault(); document.getElementById(mainId)?.focus(); }}>{m.skipToContent}</a>
      {hideSidebar ? null : drawerNavigation ? <Drawer open={navigationOpen} onOpenChange={setNavigationOpen} side="left" title={navigationBrand} className={styles.navigationDrawer}><div className={styles.mobileNavigation}><Sidebar {...sidebar} cta={drawerCta} showHeader={false} mode="expanded" onModeChange={()=>setNavigationOpen(false)} onNavigate={item=>{sidebar.onNavigate?.(item);setNavigationOpen(false);}}/></div></Drawer> : <Sidebar {...sidebar} />}
      <div className={styles.main}>
        <Topbar {...topbar} leading={drawerNavigation ? <><IconButton aria-label={navigationLabel} variant="ghost" aria-expanded={navigationOpen} icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>} onClick={()=>setNavigationOpen(true)}/>{topbar.leading}</> : topbar.leading} />
        <main id={mainId} tabIndex={-1} className={styles.body}>
          <div className={styles.content} style={{ maxWidth: contentMaxWidth }}>
            {children}
          </div>
        </main>
        {showBottomNav && <div className={styles.bottomNav}>{bottomNav}</div>}
      </div>
    </div>
  );
}
