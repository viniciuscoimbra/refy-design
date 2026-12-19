import { Children, useState } from "react";
import { Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { MasonryCoreProps, MasonryGap } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { Button } from "./Button";

export type { MasonryGap };
export interface MasonryProps extends MasonryCoreProps, Omit<ViewProps, "children"> {}

const GAPS: Record<MasonryGap, string> = { sm: "--space-2", md: "--space-4", lg: "--space-6" };

/** Cada item vai para a coluna mais baixa, na ordem: o leitor de tela lê na ordem dos filhos. */
export function placeInColumns(heights: number[], columns: number): number[][] {
  const out: number[][] = Array.from({ length: columns }, () => []);
  const tall = new Array(columns).fill(0);
  heights.forEach((height, index) => {
    const column = tall.indexOf(Math.min(...tall));
    out[column].push(index);
    tall[column] += height;
  });
  return out;
}

/**
 * Mural de colunas com alturas diferentes. As colunas seguem a largura (`minColumnWidth`), cada
 * item mede a própria altura e vai para a coluna mais baixa. O leitor de tela segue a ordem dos itens.
 */
export function Masonry({ label, children, minColumnWidth = 220, maxColumns = 5, gap = "md", hasMore = false, loading = false, onLoadMore, loadMoreLabel = "Carregar mais", style, ...rest }: MasonryProps) {
  const t = useRefy();
  const items = Children.toArray(children);
  const [width, setWidth] = useState(0);
  const [heights, setHeights] = useState<Record<number, number>>({});
  const space = t.pick<number>(GAPS[gap], 16);
  const columns = Math.max(1, Math.min(maxColumns, Math.floor((width + space) / (minColumnWidth + space)) || 1));
  const placed = placeInColumns(items.map((_, i) => heights[i] ?? 0), columns);
  return (
    <View {...rest} style={[{ gap: 24 }, style]} accessibilityLabel={label} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <View style={{ flexDirection: "row", gap: space, alignItems: "flex-start" }}>
        {placed.map((column, c) => (
          <View key={c} style={{ flex: 1, gap: space, minWidth: 0 }}>
            {column.map((index) => (
              <View key={(items[index] as { key?: string | null }).key ?? index} onLayout={(event) => { const h = event.nativeEvent.layout.height; setHeights((map) => (map[index] === h ? map : { ...map, [index]: h })); }}>
                {items[index]}
              </View>
            ))}
          </View>
        ))}
      </View>
      {loading && <Text accessibilityLiveRegion="polite" style={{ position: "absolute", opacity: 0 }}>Carregando…</Text>}
      {hasMore && onLoadMore && <View style={{ alignItems: "center" }}><Button variant="secondary" loading={loading} onPress={onLoadMore}>{loadMoreLabel}</Button></View>}
    </View>
  );
}
