import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, FlatList, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { AccessibilityActionEvent, ListRenderItemInfo, NativeScrollEvent, NativeSyntheticEvent, TextStyle, ViewProps } from "react-native";
import type { LogEntry, LogGroup, LogLevel, LogViewerCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { hitSlopFor } from "../primitives";
import { detectLevel, findMatches, parseAnsi, splitPieces, stripAnsi } from "./logText";
import type { AnsiColor } from "./logText";

export type { LogEntry, LogGroup, LogLevel };
export { parseAnsi, stripAnsi, detectLevel };

export interface LogViewerProps extends LogViewerCoreProps, Omit<ViewProps, "children"> {
  /**
   * Só no nativo: grava na área de transferência (ex.: `Clipboard.setStringAsync` do expo-clipboard).
   * O pacote não traz essa dependência; sem ela, copiar linha e link não aparece.
   */
  copyToClipboard?: (text: string) => void | Promise<void>;
  /** Só no nativo: idioma da hora (Intl.DateTimeFormat) e dos números. Padrão "pt-BR". */
  locale?: string;
}

// Os mesmos textos da web em português (src/lib/messages/pt.ts, logViewer).
const text = {
  search: "Buscar no log",
  previous: "Ocorrência anterior",
  next: "Próxima ocorrência",
  matches: (current: number, total: number) => `${current} de ${total}`,
  noMatches: "Nenhuma ocorrência",
  levels: "Níveis",
  level: { debug: "Debug", info: "Info", warn: "Avisos", error: "Erros" } as Record<LogLevel, string>,
  tag: { debug: "DEBUG", info: "INFO", warn: "AVISO", error: "ERRO" } as Record<LogLevel, string>,
  wrap: "Quebrar linhas",
  follow: "Seguir o fim",
  jumpToEnd: "Ir para o fim",
  live: "Ao vivo",
  selectLine: (line: number) => `Selecionar linha ${line}`,
  copyLine: (line: number) => `Copiar linha ${line}`,
  copyLink: (line: number) => `Copiar link da linha ${line}`,
  copiedLine: (line: number) => `Linha ${line} copiada`,
  copiedLink: (line: number) => `Link da linha ${line} copiado`,
  groupLines: (count: number) => (count === 1 ? "1 linha" : `${count} linhas`),
  newErrors: (count: number) => (count === 1 ? "1 erro novo" : `${count} erros novos`),
  finished: (lines: string) => `Log encerrado, ${lines} linhas`,
  empty: "Nenhuma linha no log ainda.",
  filtered: "Nenhuma linha passa no filtro de nível.",
};

const ALL_LEVELS: LogLevel[] = ["debug", "info", "warn", "error"];
const ROW = 28;
const GROUP_ROW = 44;

interface Line {
  n: number;
  raw: string;
  plain: string;
  level?: LogLevel;
  time?: Date;
  group?: string;
}
type Row = { kind: "line"; line: Line } | { kind: "group"; group: LogGroup; count: number; open: boolean; errors: number; n: number };
type Match = { n: number; k: number };

const rowKey = (row: Row) => (row.kind === "line" ? String(row.line.n) : `g:${row.group.id}:${row.n}`);

function toDate(time: LogEntry["time"]) {
  if (time === undefined || time === null || time === "") return undefined;
  const d = time instanceof Date ? time : new Date(time);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/**
 * Log em streaming sobre FlatList, com o mesmo contrato da web: nível por linha em palavra e cor,
 * busca com "3 de 12", filtro por nível, seguir o fim (arrastar para cima desliga e mostra "Ir para o
 * fim"), grupos que recolhem e cores ANSI em tokens. Copiar linha e link é pelo toque longo e pelas
 * ações do leitor de tela, com `copyToClipboard`. Erros novos e o fim do streaming são anunciados.
 */
export function LogViewer({
  lines,
  entries,
  label,
  streaming = false,
  follow: followProp,
  defaultFollow = true,
  onFollowChange,
  levels: levelsProp,
  defaultLevels = ALL_LEVELS,
  onLevelsChange,
  levelFilters,
  levelLabels,
  height = 400,
  showTimestamps = true,
  timeFormat,
  wrap: wrapProp,
  defaultWrap = false,
  onWrapChange,
  searchable = true,
  groups,
  lineHref,
  onCopy,
  emptyState,
  selectedLine,
  onLineSelect,
  copyToClipboard,
  locale = "pt-BR",
  style,
  ...rest
}: LogViewerProps) {
  const t = useRefy();
  const list = useRef<FlatList<Row>>(null);

  const all = useMemo<Line[]>(() => {
    const source: readonly (LogEntry | string)[] = entries ?? lines ?? [];
    return source.map((item, i) => {
      const raw = typeof item === "string" ? item : item.text;
      const plain = stripAnsi(raw);
      return typeof item === "string"
        ? { n: i + 1, raw, plain, level: detectLevel(plain) }
        : { n: i + 1, raw, plain, level: item.level ?? detectLevel(plain), time: toDate(item.time), group: item.group };
    });
  }, [entries, lines]);

  const [innerLevels, setInnerLevels] = useState<LogLevel[]>(() => [...defaultLevels]);
  const levels = levelsProp ?? innerLevels;
  const toggleLevel = (level: LogLevel) => {
    const next = levels.includes(level) ? levels.filter((l) => l !== level) : ALL_LEVELS.filter((l) => l === level || levels.includes(l));
    if (levelsProp === undefined) setInnerLevels(next);
    onLevelsChange?.(next);
  };
  const [innerWrap, setInnerWrap] = useState(defaultWrap);
  const wrap = wrapProp ?? innerWrap;
  const toggleWrap = () => {
    if (wrapProp === undefined) setInnerWrap(!wrap);
    onWrapChange?.(!wrap);
  };
  const [innerFollow, setInnerFollow] = useState(defaultFollow);
  const follow = followProp ?? innerFollow;
  const followRef = useRef(follow);
  followRef.current = follow;
  const setFollow = useCallback(
    (next: boolean) => {
      if (next === followRef.current) return;
      followRef.current = next;
      if (followProp === undefined) setInnerFollow(next);
      onFollowChange?.(next);
    },
    [followProp, onFollowChange],
  );

  const counts = useMemo(() => {
    const c: Record<LogLevel, number> = { debug: 0, info: 0, warn: 0, error: 0 };
    for (const line of all) c[line.level ?? "info"]++;
    return c;
  }, [all]);
  const filtered = useMemo(() => all.filter((line) => levels.includes(line.level ?? "info")), [all, levels]);

  const groupMap = useMemo(() => new Map((groups ?? []).map((g) => [g.id, g])), [groups]);
  const [openState, setOpenState] = useState<Record<string, boolean>>({});
  const isOpen = useCallback((id: string) => openState[id] ?? groupMap.get(id)?.defaultOpen ?? true, [openState, groupMap]);
  const toggleGroup = (id: string, open = !isOpen(id)) => setOpenState((s) => ({ ...s, [id]: open }));

  const rows = useMemo(() => {
    const totals = new Map<string, { count: number; errors: number }>();
    for (const line of filtered) {
      if (!line.group || !groupMap.has(line.group)) continue;
      const tt = totals.get(line.group) ?? { count: 0, errors: 0 };
      tt.count++;
      if (line.level === "error") tt.errors++;
      totals.set(line.group, tt);
    }
    const out: Row[] = [];
    let current: string | undefined;
    for (const line of filtered) {
      const group = line.group && groupMap.has(line.group) ? line.group : undefined;
      if (group !== current) {
        current = group;
        if (group) {
          const tt = totals.get(group)!;
          out.push({ kind: "group", group: groupMap.get(group)!, count: tt.count, errors: tt.errors, open: isOpen(group), n: line.n });
        }
      }
      if (!group || isOpen(group)) out.push({ kind: "line", line });
    }
    return out;
  }, [filtered, groupMap, isOpen]);

  const [query, setQuery] = useState("");
  const [matchIndex, setMatchIndex] = useState(0);
  const matches = useMemo(() => {
    const out: Match[] = [];
    if (!query) return out;
    for (const line of filtered) findMatches(line.plain, query).forEach((_, k) => out.push({ n: line.n, k }));
    return out;
  }, [filtered, query]);
  const current = matches.length ? matches[Math.min(matchIndex, matches.length - 1)] : undefined;

  const pendingLine = useRef<number | null>(null);
  const goTo = (index: number) => {
    if (!matches.length) return;
    const i = (index + matches.length) % matches.length;
    setMatchIndex(i);
    setFollow(false);
    const line = all[matches[i].n - 1];
    if (line?.group && groupMap.has(line.group) && !isOpen(line.group)) toggleGroup(line.group, true);
    pendingLine.current = matches[i].n;
  };
  useEffect(() => {
    if (pendingLine.current === null) return;
    const index = rows.findIndex((r) => r.kind === "line" && r.line.n === pendingLine.current);
    pendingLine.current = null;
    if (index >= 0) list.current?.scrollToIndex({ index, viewPosition: 0.5, animated: false });
  });

  // Erros novos agrupados em 1 s e o fim do streaming; nunca cada linha.
  const number = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const seenErrors = useRef<number | null>(null);
  const pendingErrors = useRef(0);
  useEffect(() => {
    if (seenErrors.current === null) {
      seenErrors.current = counts.error;
      return;
    }
    const added = counts.error - seenErrors.current;
    seenErrors.current = counts.error;
    if (added <= 0) return;
    pendingErrors.current += added;
    const timer = setTimeout(() => {
      AccessibilityInfo.announceForAccessibility(text.newErrors(pendingErrors.current));
      pendingErrors.current = 0;
    }, 1000);
    return () => clearTimeout(timer);
  }, [counts.error]);
  const wasStreaming = useRef(streaming);
  useEffect(() => {
    if (wasStreaming.current && !streaming) AccessibilityInfo.announceForAccessibility(text.finished(number.format(all.length)));
    wasStreaming.current = streaming;
  }, [streaming, all.length, number]);

  const timeFmt = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, timeFormat ?? { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch {
      return null;
    }
  }, [locale, timeFormat]);
  const hasTime = showTimestamps && all.some((line) => line.time);

  // Seguir o fim: a cada linha nova (ou ao religar), vai para a última.
  const atEnd = useRef(true);
  const dragging = useRef(false);
  useEffect(() => {
    if (follow && rows.length) list.current?.scrollToEnd({ animated: false });
  }, [follow, rows.length]);
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    atEnd.current = contentOffset.y + layoutMeasurement.height >= contentSize.height - ROW / 2;
    if (!dragging.current) return;
    if (!atEnd.current) setFollow(false);
    else setFollow(true);
  };

  const copy = async (value: string, kind: "line" | "link", n: number) => {
    if (!copyToClipboard) return;
    await copyToClipboard(value);
    onCopy?.(value, kind);
    AccessibilityInfo.announceForAccessibility(kind === "line" ? text.copiedLine(n) : text.copiedLink(n));
  };
  const hrefOf = (n: number) => (lineHref ? lineHref(n) : `#L${n}`);

  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const ink3 = t.pick<string>("--ink-3");
  const line = t.pick<string>("--line");
  const surface = t.pick<string>("--log-viewer-background", "--surface");
  const surface2 = t.pick<string>("--surface-2");
  const levelInk: Record<LogLevel, string> = {
    error: t.pick<string>("--critical-ink", "--critical"),
    warn: t.pick<string>("--weak-ink", "--legacy-warn-ink"),
    info: t.pick<string>("--info-ink", "--info"),
    debug: ink3,
  };
  const levelSoft: Partial<Record<LogLevel, string>> = { error: t.pick<string>("--critical-soft"), warn: t.pick<string>("--weak-soft") };
  const fg: Record<AnsiColor, string> = {
    black: ink2,
    red: levelInk.error,
    green: t.pick<string>("--good-ink", "--good"),
    yellow: levelInk.warn,
    blue: levelInk.info,
    magenta: t.pick<string>("--primary-ink", "--primary"),
    cyan: levelInk.info,
    white: ink1,
  };
  const bg: Partial<Record<AnsiColor, string>> = {
    red: t.pick<string>("--critical-soft"),
    green: t.pick<string>("--good-soft"),
    yellow: t.pick<string>("--weak-soft"),
    blue: t.pick<string>("--info-soft"),
    cyan: t.pick<string>("--info-soft"),
  };
  const fontSize = t.pick<number>("--log-viewer-font-size", "--text-xs", 12);
  const mono: TextStyle = { ...t.font("--font-mono", "--weight-regular"), fontSize, lineHeight: 20, color: ink1 };
  const small: TextStyle = { ...t.font("--font-body", "--weight-medium"), fontSize: t.pick<number>("--text-xs", 12), color: ink2 };
  const radius = t.pick<number>("--log-viewer-radius", "--radius-default", 8);
  const pill = t.pick<number>("--radius-pill", 999);
  const charWidth = fontSize * 0.62;
  const maxChars = useMemo(() => (wrap ? 0 : filtered.reduce((max, l) => Math.max(max, l.plain.length), 0)), [filtered, wrap]);

  const toggle = (labelText: string, on: boolean, onPress: () => void, extra?: string) => (
    <Pressable
      key={labelText}
      accessibilityRole="togglebutton"
      accessibilityLabel={extra ? `${labelText} ${extra}` : labelText}
      accessibilityState={{ checked: on }}
      hitSlop={hitSlopFor(28)}
      onPress={onPress}
      style={{ minHeight: 28, paddingHorizontal: 10, borderRadius: pill, borderWidth: 1, borderColor: on ? t.pick<string>("--line-strong", "--line") : line, backgroundColor: on ? surface2 : "transparent", flexDirection: "row", alignItems: "center", gap: 4 }}
    >
      <Text style={[small, { color: on ? ink1 : ink2, textDecorationLine: on ? "none" : "line-through" }]}>{labelText}</Text>
      {extra ? <Text style={[small, { color: ink2 }]}>{extra}</Text> : null}
    </Pressable>
  );

  const renderItem = ({ item: row }: ListRenderItemInfo<Row>) => {
    if (row.kind === "group") {
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${row.group.title}, ${text.groupLines(row.count)}${row.errors ? `, ${text.tag.error} ${row.errors}` : ""}${row.group.meta ? `, ${row.group.meta}` : ""}`}
          accessibilityState={{ expanded: row.open }}
          onPress={() => toggleGroup(row.group.id)}
          style={{ height: GROUP_ROW, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 8, backgroundColor: surface2, borderTopWidth: 1, borderTopColor: line }}
        >
          <Text style={[small, { color: ink1 }]}>{row.open ? "▾" : "▸"}</Text>
          <Text style={[small, { color: ink1, ...t.font("--font-body", "--weight-semi") }]}>{row.group.title}</Text>
          <Text style={small}>{text.groupLines(row.count)}</Text>
          {row.errors ? <Text style={[small, { color: levelInk.error }]}>{`${text.tag.error} ${row.errors}`}</Text> : null}
          {row.group.meta ? <Text style={small}>{row.group.meta}</Text> : null}
        </Pressable>
      );
    }
    const l = row.line;
    const starts = query ? findMatches(l.plain, query) : [];
    const pieces = splitPieces(parseAnsi(l.raw), starts, query.length);
    const currentK = current && current.n === l.n ? current.k : -1;
    const actions = copyToClipboard
      ? [
          { name: "copyLine", label: text.copyLine(l.n) },
          { name: "copyLink", label: text.copyLink(l.n) },
        ]
      : undefined;
    const time = l.time && timeFmt ? timeFmt.format(l.time) : "";
    return (
      <Pressable
        accessible
        accessibilityRole={onLineSelect ? "button" : "text"}
        accessibilityState={onLineSelect ? { selected: selectedLine === l.n } : undefined}
        accessibilityHint={onLineSelect ? text.selectLine(l.n) : undefined}
        onPress={onLineSelect ? () => onLineSelect(l.n) : undefined}
        hitSlop={hitSlopFor(ROW)}
        accessibilityLabel={[String(l.n), l.level ? text.tag[l.level] : "", hasTime ? time : "", l.plain].filter(Boolean).join(", ")}
        accessibilityActions={actions}
        onAccessibilityAction={(event: AccessibilityActionEvent) => {
          if (event.nativeEvent.actionName === "copyLine") copy(l.plain, "line", l.n);
          else if (event.nativeEvent.actionName === "copyLink") copy(hrefOf(l.n), "link", l.n);
        }}
        onLongPress={copyToClipboard ? () => copy(l.plain, "line", l.n) : undefined}
        style={{
          minHeight: ROW,
          height: wrap ? undefined : ROW,
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 8,
          paddingRight: 12,
          paddingVertical: 4,
          borderLeftWidth: 3,
          borderLeftColor: l.level === "error" || l.level === "warn" ? levelInk[l.level] : "transparent",
          backgroundColor: selectedLine === l.n ? t.mix(t.pick<string>("--primary"), 8, t.pick<string>("--surface")) : (l.level && levelSoft[l.level]) || "transparent",
          ...(selectedLine === l.n ? { borderWidth: 1, borderLeftWidth: 3, borderColor: t.pick<string>("--primary") } : null),
        }}
      >
        <Text style={[mono, { width: charWidth * 6, textAlign: "right", color: ink2 }]}>{l.n}</Text>
        <Text style={[mono, { width: charWidth * 6, color: l.level ? levelInk[l.level] : ink2, ...t.font("--font-mono", "--weight-semi") }]}>{l.level ? text.tag[l.level] : ""}</Text>
        {hasTime ? <Text style={[mono, { color: ink2 }]}>{time}</Text> : null}
        <Text style={[mono, { flex: wrap ? 1 : undefined }]} numberOfLines={wrap ? undefined : 1}>
          {pieces.length
            ? pieces.map((p, i) => (
                <Text
                  key={i}
                  style={{
                    color: p.dim ? ink2 : p.fg ? fg[p.fg] : ink1,
                    backgroundColor: p.match !== undefined ? t.pick<string>(p.match === currentK ? "--weak" : "--weak-soft") : p.bg ? bg[p.bg] : undefined,
                    fontWeight: p.bold ? "600" : undefined,
                    fontStyle: p.italic ? "italic" : undefined,
                    textDecorationLine: p.underline ? "underline" : undefined,
                  }}
                >
                  {p.text}
                </Text>
              ))
            : " "}
        </Text>
      </Pressable>
    );
  };

  // Sem quebra, cada linha tem altura fixa: o deslocamento é a soma das alturas (linha 28, passo 44).
  const offsets = useMemo(() => {
    const out = new Array<number>(rows.length);
    let y = 0;
    rows.forEach((row, i) => {
      out[i] = y;
      y += row.kind === "group" ? GROUP_ROW : ROW;
    });
    return out;
  }, [rows]);

  const counter = query ? (matches.length ? text.matches(Math.min(matchIndex, matches.length - 1) + 1, matches.length) : text.noMatches) : "";
  const listView = (
    <FlatList
      ref={list}
      data={rows}
      keyExtractor={rowKey}
      renderItem={renderItem}
      accessibilityLabel={label}
      getItemLayout={wrap ? undefined : (_, index) => ({ length: rows[index]?.kind === "group" ? GROUP_ROW : ROW, offset: offsets[index] ?? 0, index })}
      initialNumToRender={30}
      windowSize={9}
      onScroll={onScroll}
      scrollEventThrottle={64}
      onScrollBeginDrag={() => {
        dragging.current = true;
      }}
      onScrollEndDrag={() => {
        dragging.current = false;
      }}
      onContentSizeChange={() => {
        if (followRef.current) list.current?.scrollToEnd({ animated: false });
      }}
      onScrollToIndexFailed={({ averageItemLength, index }) => list.current?.scrollToOffset({ offset: averageItemLength * index, animated: false })}
      ListEmptyComponent={
        <View style={{ padding: 24, alignItems: "center" }}>
          {all.length || emptyState == null ? <Text style={small}>{all.length ? text.filtered : text.empty}</Text> : typeof emptyState === "string" ? <Text style={small}>{emptyState}</Text> : emptyState}
        </View>
      }
    />
  );

  return (
    <View accessibilityLabel={label} style={[{ gap: 8 }, style]} {...rest}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
        {searchable ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4, flexGrow: 1, minWidth: 220 }}>
            <View style={{ flex: 1, flexDirection: "row", alignItems: "center", height: 38, borderWidth: 1, borderColor: line, borderRadius: radius, paddingHorizontal: 10, backgroundColor: surface }}>
              <TextInput
                accessibilityLabel={text.search}
                placeholder={text.search}
                placeholderTextColor={ink3}
                value={query}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                onChangeText={(value) => {
                  setQuery(value);
                  setMatchIndex(0);
                  const first = value ? filtered.find((l) => findMatches(l.plain, value).length) : undefined;
                  if (first) {
                    setFollow(false);
                    if (first.group && groupMap.has(first.group) && !isOpen(first.group)) toggleGroup(first.group, true);
                    pendingLine.current = first.n;
                  }
                }}
                onSubmitEditing={() => goTo(matchIndex + 1)}
                style={[small, { flex: 1, color: ink1, paddingVertical: 0 }]}
              />
              <Text accessibilityLiveRegion="polite" style={small}>{counter}</Text>
            </View>
            {(["previous", "next"] as const).map((dir) => (
              <Pressable
                key={dir}
                accessibilityRole="button"
                accessibilityLabel={text[dir]}
                accessibilityState={{ disabled: !matches.length }}
                disabled={!matches.length}
                hitSlop={hitSlopFor(32, 32)}
                onPress={() => goTo(matchIndex + (dir === "next" ? 1 : -1))}
                style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center", opacity: matches.length ? 1 : 0.5 }}
              >
                <Text style={[small, { color: ink1 }]}>{dir === "next" ? "↓" : "↑"}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        <View accessibilityLabel={text.levels} style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
          {levelFilters === false ? null : ALL_LEVELS.filter((level) => !levelFilters || levelFilters.includes(level)).map((level) => toggle(levelLabels?.[level] ?? text.level[level], levels.includes(level), () => toggleLevel(level), number.format(counts[level])))}
        </View>
        {toggle(text.wrap, wrap, toggleWrap)}
        {toggle(text.follow, follow, () => setFollow(!follow))}
        {streaming ? <Text style={[small, { color: t.pick<string>("--good-ink", "--good") }]}>{`● ${text.live}`}</Text> : null}
      </View>
      <View style={{ height, borderWidth: 1, borderColor: t.pick<string>("--log-viewer-border", "--line"), borderRadius: radius, backgroundColor: surface, overflow: "hidden" }}>
        {wrap ? (
          listView
        ) : (
          <ScrollView horizontal contentContainerStyle={{ minWidth: "100%", height: "100%" }}>
            <View style={{ height: "100%", width: Math.max(320, maxChars * charWidth + charWidth * 22 + (hasTime ? charWidth * 10 : 0)) }}>{listView}</View>
          </ScrollView>
        )}
        {!follow && rows.length ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={text.jumpToEnd}
            onPress={() => setFollow(true)}
            style={{ position: "absolute", right: 12, bottom: 12, minHeight: 44, paddingHorizontal: 14, borderRadius: pill, backgroundColor: t.pick<string>("--surface"), borderWidth: 1, borderColor: line, alignItems: "center", justifyContent: "center" }}
          >
            <Text style={[small, { color: ink1 }]}>{`↓ ${text.jumpToEnd}`}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
