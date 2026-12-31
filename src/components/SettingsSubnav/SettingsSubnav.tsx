import { useState } from "react";
import type { MouseEventHandler, ReactElement, ReactNode } from "react";
import { cn } from "../../lib/cn";
import styles from "./SettingsSubnav.module.css";

import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
/** Uma subpágina do menu secundário. */
export interface SettingsSubnavItem {
  href: string;
  label: string;
  /** Linha secundária opcional (ex.: "Perfil, senha, 2FA"). */
  description?: string;
  /** Ícone opcional via ReactNode (não bundleamos ícones). */
  icon?: ReactNode;
}

/** Grupo de subpáginas com título opcional (ex.: "Pessoal", "Workspace"). */
export interface SettingsSubnavGroup {
  title?: string;
  /** Page of the group itself (an index of its items): the title becomes a link, marked active when it matches `activeHref`. */
  href?: string;
  items: SettingsSubnavItem[];
}

/** Props que o link padrão (ou o `renderLink` injetado) recebe prontas. */
export interface SettingsSubnavLinkProps {
  href: string;
  className: string;
  "aria-current"?: "page";
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
}

/** Props for the SettingsSubnav secondary menu. */
export interface SettingsSubnavProps {
  /** Ungrouped items. Ignored if `groups` is passed. */
  items?: SettingsSubnavItem[];
  /** Items grouped with a section title. */
  groups?: SettingsSubnavGroup[];
  /** `href` of the active item (gets `aria-current="page"`). */
  activeHref?: string;
  /** Initial active item when uncontrolled: a click changes it on its own. */
  defaultActiveHref?: string;
  /** `aria-label` of the `<nav>`. */
  label?: string;
  /**
   * Injectable link rendering, matches the router Link without coupling:
`renderLink={(item, p) => <Link {...p} href={item.href} />}`.
Default: `<a {...p} />`.
   */
  renderLink?: (item: SettingsSubnavItem, linkProps: SettingsSubnavLinkProps) => ReactElement;
  /** Fired on any item click (besides navigation). */
  onNavigate?: (item: SettingsSubnavItem) => void;
  /** Switches sections on the same screen: with it, a click does not follow the link (Ctrl/Cmd-click still opens it), marks the item active and returns its `href`. Use with `activeHref` or `defaultActiveHref`. */
  onChange?: (href: string, item: SettingsSubnavItem) => void;
  className?: string;
}

/**
 * SettingsSubnav — menu secundário vertical de subpáginas do MESMO assunto
 * (ex.: Configurações → Conta/Geral/Time/Projetos), coluna esquerda das telas
 * `settings_*`. Cada item é um link real; o ativo casa com `activeHref` e
 * recebe `aria-current="page"`. Use `renderLink` para integrar com o Link do
 * Next/router sem acoplar a lib.
 *
 *   <SettingsSubnav activeHref="/settings/account" groups={[...]} />
 */
export function SettingsSubnav({
  items,
  groups,
  activeHref: activeHrefProp,
  defaultActiveHref,
  label: labelProp,
  renderLink,
  onNavigate,
  onChange,
  className,
}: SettingsSubnavProps) {
  const m = useComponentMessages("settingsSubnav", enMessages.settingsSubnav);
  const label = labelProp ?? m.label;
  const [internalHref, setInternalHref] = useState(defaultActiveHref);
  const activeHref = activeHrefProp ?? internalHref;
  const resolvedGroups: SettingsSubnavGroup[] = groups ?? (items ? [{ items }] : []);

  const clickFor = (item: SettingsSubnavItem): SettingsSubnavLinkProps["onClick"] =>
    onNavigate || onChange || defaultActiveHref !== undefined
      ? (event) => {
          onNavigate?.(item);
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
          if (onChange) event.preventDefault();
          if (activeHrefProp === undefined) setInternalHref(item.href);
          onChange?.(item.href, item);
        }
      : undefined;

  function renderTitle(group: SettingsSubnavGroup) {
    if (group.title == null) return null;
    if (!group.href) return <div className={styles.groupTitle}>{group.title}</div>;
    const item: SettingsSubnavItem = { href: group.href, label: group.title };
    const isActive = group.href === activeHref;
    const linkProps: SettingsSubnavLinkProps = {
      href: group.href,
      className: cn(styles.groupTitle, styles.groupLink, isActive && styles.groupActive),
      "aria-current": isActive ? "page" : undefined,
      onClick: clickFor(item),
      children: group.title,
    };
    return renderLink ? renderLink(item, linkProps) : <a {...linkProps} />;
  }

  function renderItem(item: SettingsSubnavItem) {
    const isActive = item.href === activeHref;
    const linkProps: SettingsSubnavLinkProps = {
      href: item.href,
      className: cn(styles.item, isActive && styles.active),
      "aria-current": isActive ? "page" : undefined,
      onClick: clickFor(item),
      children: (
        <>
          {item.icon != null && (
            <span className={styles.icon} aria-hidden="true">
              {item.icon}
            </span>
          )}
          <span className={styles.text}>
            <span className={styles.itemLabel}>{item.label}</span>
            {item.description != null && (
              <span className={styles.itemDesc}>{item.description}</span>
            )}
          </span>
        </>
      ),
    };
    return (
      <li key={item.href}>
        {renderLink ? renderLink(item, linkProps) : <a {...linkProps} />}
      </li>
    );
  }

  return (
    <nav className={cn(styles.subnav, className)} aria-label={label}>
      {resolvedGroups.map((group, gi) => (
        <div className={styles.group} key={group.title ?? gi}>
          {renderTitle(group)}
          <ul className={styles.list}>{group.items.map(renderItem)}</ul>
        </div>
      ))}
    </nav>
  );
}
