import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { ReactElement, Ref } from "react";
import { AccessibilityInfo, ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import type { ListRenderItemInfo, ViewProps } from "react-native";
import type {
  VirtualListAlign,
  VirtualListCoreProps,
  VirtualListHandle,
  VirtualListKey,
  VirtualListScrollOptions,
} from "@refy-design/web/contracts";
import { useRefy } from "../theme";

export type { VirtualListAlign, VirtualListHandle, VirtualListKey, VirtualListScrollOptions };
export interface VirtualListProps<T> extends VirtualListCoreProps<T>, Omit<ViewProps, "children"> {}

/** FlatList não tem "auto": vira "start" (0); "center" é 0,5 e "end" é 1. */
const viewPosition: Record<VirtualListAlign, number> = { auto: 0, start: 0, center: 0.5, end: 1 };

/** "Mais 40 itens carregados": o mesmo texto da web em português. */
export function virtualListAdded(n: number) {
  return `Mais ${n} ${n === 1 ? "item carregado" : "itens carregados"}`;
}

/**
 * Lista longa sobre FlatList, com o mesmo contrato da web. Com `itemHeight`, usa getItemLayout
 * (scrollToIndex exato e sem medir); sem ele, a FlatList mede cada linha e `scrollToIndex` para uma
 * linha ainda não medida rola até a posição estimada e tenta de novo. Teclado e roving tabindex não
 * se aplicam: o leitor de tela percorre as linhas com o gesto dele.
 */
function VirtualListInner<T>(
  {
    items,
    renderItem,
    getKey,
    label,
    itemHeight,
    estimateHeight = 48,
    overscan = 4,
    height = 400,
    selectable = false,
    selectedKey,
    defaultSelectedKey = null,
    onSelect,
    onEndReached,
    endReachedThreshold = 5,
    loading = false,
    hasMore = true,
    emptyState,
    style,
    ...rest
  }: VirtualListProps<T>,
  forwarded: Ref<VirtualListHandle>,
) {
  const t = useRefy();
  const list = useRef<FlatList<T>>(null);
  const [innerSelected, setInnerSelected] = useState<VirtualListKey | null>(defaultSelectedKey);
  const selected = selectedKey !== undefined ? selectedKey : innerSelected;
  const keyOf = useCallback((item: T, index: number) => (getKey ? getKey(item, index) : index), [getKey]);
  const count = items.length;
  const rowHeight = itemHeight ?? estimateHeight;

  useImperativeHandle(
    forwarded,
    () => ({
      scrollToIndex: (index, options = {}) => {
        if (!count) return;
        const i = Math.max(0, Math.min(count - 1, Math.round(index)));
        list.current?.scrollToIndex({ index: i, viewPosition: viewPosition[options.align ?? "auto"], animated: options.smooth ?? true });
      },
    }),
    [count],
  );

  // Uma chamada por tamanho da lista, nunca durante o carregamento: a FlatList pode disparar mais de uma vez.
  const calledAt = useRef(-1);
  const reachEnd = () => {
    if (!onEndReached || !hasMore || loading || !count || calledAt.current === count) return;
    calledAt.current = count;
    onEndReached();
  };

  const loadedFrom = useRef<number | null>(null);
  useEffect(() => {
    if (loading) {
      loadedFrom.current = count;
      AccessibilityInfo.announceForAccessibility("Carregando mais…");
    } else if (loadedFrom.current !== null) {
      const added = count - loadedFrom.current;
      loadedFrom.current = null;
      if (added > 0) AccessibilityInfo.announceForAccessibility(virtualListAdded(added));
    }
  }, [loading, count]);

  const ink3 = t.pick<string>("--ink-3");
  const text = { color: ink3, fontSize: t.pick<number>("--text-sm", 14), ...t.font("--font-body", "--weight-regular") };
  const footer = loading ? (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: t.pick<number>("--space-3", 12) }}>
      <ActivityIndicator color={ink3} />
      <Text style={text}>Carregando mais…</Text>
    </View>
  ) : null;

  const row = ({ item, index }: ListRenderItemInfo<T>) => {
    const key = keyOf(item, index);
    const content = renderItem(item, index);
    if (!selectable) {
      return (
        <View role="listitem" style={itemHeight != null ? { height: itemHeight } : undefined}>
          {content}
        </View>
      );
    }
    const isSelected = selected === key;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        accessibilityHint={`${index + 1} de ${count}`}
        onPress={() => {
          if (selectedKey === undefined) setInnerSelected(key);
          onSelect?.(item, key, index);
        }}
        style={({ pressed }) => ({
          minHeight: 44,
          height: itemHeight,
          backgroundColor: isSelected ? t.pick<string>("--primary-soft") : pressed ? t.pick<string>("--surface-2") : "transparent",
        })}
      >
        {content}
      </Pressable>
    );
  };

  return (
    <View {...rest} style={[{ height, borderWidth: 1, borderColor: t.pick<string>("--line"), borderRadius: t.pick<number>("--radius-default", 8), backgroundColor: t.pick<string>("--surface"), overflow: "hidden" }, style]}>
      <FlatList
        ref={list}
        data={items}
        role="list"
        accessibilityLabel={label}
        accessibilityState={{ busy: loading }}
        keyExtractor={(item, index) => String(keyOf(item, index))}
        renderItem={row}
        extraData={selected}
        getItemLayout={itemHeight != null ? (_, index) => ({ length: itemHeight, offset: itemHeight * index, index }) : undefined}
        initialNumToRender={Math.ceil(height / rowHeight) + overscan}
        maxToRenderPerBatch={Math.max(10, overscan * 2)}
        windowSize={Math.max(3, 1 + Math.ceil((overscan * rowHeight * 2) / height))}
        onEndReached={reachEnd}
        onEndReachedThreshold={(endReachedThreshold * rowHeight) / height}
        onScrollToIndexFailed={(info) => {
          // Linha ainda não medida: vai à posição estimada e tenta de novo quando ela existir.
          list.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false });
          setTimeout(() => list.current?.scrollToIndex({ index: info.index, animated: false }), 50);
        }}
        ListFooterComponent={footer}
        ListEmptyComponent={loading ? null : (
          <View style={{ minHeight: 160, alignItems: "center", justifyContent: "center", padding: t.pick<number>("--space-4", 16) }}>
            {typeof emptyState === "string" || emptyState == null ? <Text style={text}>{emptyState ?? "Nada por aqui ainda"}</Text> : emptyState}
          </View>
        )}
      />
    </View>
  );
}

export const VirtualList = forwardRef(VirtualListInner) as <T>(props: VirtualListProps<T> & { ref?: Ref<VirtualListHandle> }) => ReactElement | null;
