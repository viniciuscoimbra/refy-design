import { useState } from "react";
import { ScrollView, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { FilterBarCoreProps, FilterBarItem } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { Button } from "./Button";
import { Chip } from "./Chip";
import { Drawer } from "./Drawer";
import { Popover } from "./Popover";

export type { FilterBarItem };
export interface FilterBarProps extends FilterBarCoreProps, Omit<ViewProps, "children"> {
  /** Gaveta aberta (controlado). Sem isso, a própria barra abre e fecha a gaveta. */
  moreFiltersOpen?: boolean;
  /** Chamado quando a gaveta abre ou fecha. */
  onMoreFiltersOpenChange?: (open: boolean) => void;
}

const format = (n: number) => new Intl.NumberFormat("pt-BR").format(n);
const active = (n: number) => `${n} ${n === 1 ? "ativo" : "ativos"}`;

/**
 * Pílulas de filtro numa linha que rola de lado, "Mais filtros" com contador abrindo a gaveta de
 * baixo e "Limpar" quando há filtro ligado. Pílula sem `content` liga e desliga; com `content`,
 * abre um Popover.
 */
export function FilterBar({ label, filters, onToggle, moreFilters, activeCount, resultCount, onClear, onApply, sticky = false, moreFiltersOpen, onMoreFiltersOpenChange, style, ...rest }: FilterBarProps) {
  const t = useRefy();
  const [openId, setOpenId] = useState<string | null>(null);
  const [innerDrawer, setInnerDrawer] = useState(false);
  const drawerOpen = moreFiltersOpen ?? innerDrawer;
  const setDrawer = (next: boolean) => {
    if (moreFiltersOpen === undefined) setInnerDrawer(next);
    onMoreFiltersOpenChange?.(next);
  };
  const count = activeCount ?? filters.filter((item) => item.active || item.value).length;
  const ink = t.pick<string>("--ink-1");

  const pill = (item: FilterBarItem) => {
    const on = Boolean(item.active || item.value);
    const text = item.value ? `${item.label}: ${item.value}` : item.label;
    if (!item.content)
      return (
        <Chip key={item.id} selected={on} leadingIcon={item.icon} disabled={item.disabled} onPress={() => onToggle?.(item.id)}>
          {text}
        </Chip>
      );
    return (
      <Popover key={item.id} open={openId === item.id} onOpenChange={(next) => setOpenId(next ? item.id : null)} label={item.label} content={item.content}>
        <Chip selected={on} leadingIcon={item.icon} disabled={item.disabled} accessibilityRole="button" onPress={() => setOpenId(openId === item.id ? null : item.id)}>
          {`${text} ▾`}
        </Chip>
      </Popover>
    );
  };

  return (
    <View
      accessible={false}
      accessibilityRole="toolbar"
      accessibilityLabel={label}
      {...rest}
      style={[
        { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8, minWidth: 0 },
        sticky && { backgroundColor: t.pick<string>("--surface"), borderBottomWidth: 1, borderBottomColor: t.pick<string>("--line-soft", "--line"), zIndex: 10 },
        style,
      ]}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 2, alignItems: "center" }}>
        {filters.map(pill)}
      </ScrollView>
      {onClear && count > 0 && !moreFilters && (
        <Button size="sm" variant="ghost" onPress={onClear}>Limpar</Button>
      )}
      {moreFilters ? (
        <Button
          size="sm"
          variant="secondary"
          accessibilityLabel={count > 0 ? `Mais filtros, ${active(count)}` : "Mais filtros"}
          accessibilityState={{ expanded: drawerOpen }}
          onPress={() => setDrawer(true)}
          leadingIcon={<Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round"><Path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><Circle cx={16} cy={7} r={2} /><Circle cx={10} cy={17} r={2} /></Svg>}
        >
          {count > 0 ? `Mais filtros · ${format(count)}` : "Mais filtros"}
        </Button>
      ) : null}
      {moreFilters ? (
        <Drawer
          open={drawerOpen}
          onOpenChange={setDrawer}
          side="bottom"
          title="Filtros"
          footer={
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              {onClear ? <Button variant="ghost" disabled={count === 0} onPress={onClear}>Limpar tudo</Button> : <View />}
              <Button variant="primary" onPress={() => { onApply?.(); setDrawer(false); }}>
                {resultCount == null ? "Mostrar resultados" : `Mostrar ${format(resultCount)} ${resultCount === 1 ? "resultado" : "resultados"}`}
              </Button>
            </View>
          }
        >
          {moreFilters}
        </Drawer>
      ) : null}
    </View>
  );
}
