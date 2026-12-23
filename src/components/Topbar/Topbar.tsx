import type { ReactNode } from "react";
import { BrandLogo, type BrandLogoBrand } from "../BrandLogo";
import { Breadcrumb } from "../Breadcrumb";
import { Kbd } from "../Kbd";
import { Segmented, type SegmentedOption } from "../Segmented";
import { Tabs, type TabItem } from "../Tabs";
import { cn } from "../../lib/cn";
import styles from "./Topbar.module.css";

import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export interface Crumb {
  label: string;
  href?: string;
  onClick?: () => void;
}

export type TopbarComposition = "search" | "tabs" | "dense" | "plain";

export interface TopbarProps {
  crumbs?: Crumb[];
  brand?: BrandLogoBrand;
  /** Your product's logo or name in place of the refy brand: an `<img>`, an SVG or text. Hidden with `showBrand={false}`. */
  logo?: ReactNode;
  showBrand?: boolean;
  /** What sits in the middle of the bar: `search` (default) the search button, `tabs` the `tabs`, `dense` a compact bar with `segments`, `plain` nothing, only brand, `leading`, crumbs and `actions`. */
  composition?: TopbarComposition;
  searchPlaceholder?: string;
  onSearchClick?: () => void;
  tabs?: TabItem[];
  tabValue?: string;
  tabDefaultValue?: string;
  onTabChange?: (id: string) => void;
  segments?: SegmentedOption[];
  segmentValue?: string;
  segmentDefaultValue?: string;
  onSegmentChange?: (value: string) => void;
  leading?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** App bar canônica: busca, tabs em pílula ou composição densa segmentada. */
export function Topbar({
  crumbs = [],
  brand = "refy",
  showBrand = true,
  logo,
  composition = "search",
  searchPlaceholder: searchPlaceholderProp,
  onSearchClick,
  tabs = [],
  tabValue,
  tabDefaultValue,
  onTabChange,
  segments = [],
  segmentValue,
  segmentDefaultValue,
  onSegmentChange,
  leading,
  actions,
  className,
}: TopbarProps) {
  const m = useComponentMessages("topbar", enMessages.topbar);
  const searchPlaceholder = searchPlaceholderProp ?? m.search;
  return (
    <header className={cn(styles.topbar, composition === "dense" && styles.dense, className)}>
      {leading}
      {showBrand && (logo !== undefined ? <span className={styles.logo}>{logo}</span> : <BrandLogo brand={brand} size={composition === "dense" ? "xs" : "sm"} className={styles.brand} symbol />)}
      {showBrand && crumbs.length > 0 && <span className={styles.divider} aria-hidden="true" />}
      {crumbs.length > 0 && (
        <Breadcrumb
          className={styles.crumb}
          items={crumbs.map((crumb) => ({ label: crumb.label, href: crumb.href, onClick: crumb.onClick }))}
        />
      )}

      <span className={styles.spacer} />

      {composition === "search" && (
        <button type="button" className={styles.search} onClick={onSearchClick}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <span className={styles.searchText}>{searchPlaceholder}</span>
          <Kbd className={styles.kbd} aria-hidden="true">⌘K</Kbd>
        </button>
      )}

      {composition === "tabs" && tabs.length > 0 && (
        <Tabs
          items={tabs}
          variant="pill"
          value={tabValue}
          defaultValue={tabDefaultValue}
          onChange={onTabChange}
          className={styles.tabs}
        />
      )}

      {composition === "dense" && segments.length > 0 && (
        <Segmented
          options={segments}
          value={segmentValue}
          defaultValue={segmentDefaultValue}
          onChange={onSegmentChange}
          label={m.viewMode}
          className={styles.segmented}
        />
      )}

      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
