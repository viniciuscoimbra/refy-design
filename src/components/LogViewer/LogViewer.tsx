"use client";
import { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, FocusEvent, HTMLAttributes, KeyboardEvent, ReactNode, UIEvent } from "react";
import type { LogEntry, LogGroup, LogLevel, LogViewerCoreProps } from "../../contracts/log-viewer";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale, LocaleOverride } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Button } from "../Button";
import { IconButton } from "../IconButton";
import { Input } from "../Input";
import { VirtualList } from "../VirtualList";
import type { VirtualListHandle } from "../VirtualList";
import { detectLevel, findMatches, parseAnsi, splitPieces, stripAnsi } from "./logText";
import type { AnsiSegment, LogPiece } from "./logText";
import styles from "./LogViewer.module.css";

export type { LogEntry, LogGroup, LogLevel };
export { parseAnsi, stripAnsi, detectLevel };

/** Props for the LogViewer component. */
export interface LogViewerProps extends LogViewerCoreProps, Omit<HTMLAttributes<HTMLElement>, "children" | "onCopy"> {}

const ALL_LEVELS: LogLevel[] = ["debug", "info", "warn", "error"];
const ROW = 28;
const NUMBER_FORMAT_CACHE = new Map<string, Intl.NumberFormat>();

/** Linha já normalizada: número original (1, 2, 3…), texto sem ANSI para a busca e a cópia. */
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

function toDate(time: LogEntry["time"]) {
  if (time === undefined || time === null || time === "") return undefined;
  const d = time instanceof Date ? time : new Date(time);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

function rowKey(row: Row) {
  return row.kind === "line" ? row.line.n : `g:${row.group.id}:${row.n}`;
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn(styles.chevron, open && styles.chevronOpen)}>
      <path d="M6 4l4 4-4 4" />
    </svg>
  );
}
const icons = {
  up: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 10l4-4 4 4" /></svg>,
  down: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>,
  search: <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>,
  copy: <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5" /><path d="M10.5 5V3.5A1.5 1.5 0 009 2H3.5A1.5 1.5 0 002 3.5V9a1.5 1.5 0 001.5 1.5H5" /></svg>,
  link: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 9.5l3-3M7 4.5l1-1a2.8 2.8 0 014 4l-1 1M9 11.5l-1 1a2.8 2.8 0 01-4-4l1-1" /></svg>,
  end: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 5l4 4 4-4M4 12h8" /></svg>,
};

function Pieces({ pieces, current }: { pieces: LogPiece[]; current: number }) {
  return (
    <>
      {pieces.map((p, i) => {
        const cls = cn(
          p.fg && styles[`fg-${p.fg}`],
          p.bg && styles[`bg-${p.bg}`],
          p.bold && styles.bold,
          p.dim && styles.dim,
          p.italic && styles.italic,
          p.underline && styles.underline,
        );
        const text = cls ? <span className={cls}>{p.text}</span> : p.text;
        if (p.match === undefined) return <span key={i}>{text}</span>;
        return (
          <mark key={i} className={styles.match} data-current={p.match === current || undefined}>
            {text}
          </mark>
        );
      })}
    </>
  );
}

/**
 * LogViewer: log de build ou de servidor em streaming sobre o VirtualList (milhares de linhas, só as
 * visíveis no DOM). Nível por linha em palavra e cor, busca com ocorrências e "3 de 12", filtro por
 * nível, seguir o fim (rolar para cima desliga e mostra "Ir para o fim"), copiar linha e link, quebra
 * de linha e cores ANSI convertidas em tokens, sem HTML injetado. Anuncia só erros novos (agrupados) e
 * o fim do streaming, nunca cada linha.
 */
export const LogViewer = forwardRef<HTMLElement, LogViewerProps>(function LogViewer(props, ref) {
  return (
    <LocaleOverride locale={props.locale}>
      <LogViewerScoped {...props} ref={ref} />
    </LocaleOverride>
  );
});

/** O corpo do LogViewer, já dentro do idioma da prop `locale`. */
const LogViewerScoped = forwardRef<HTMLElement, LogViewerProps>(function LogViewerScoped(
  { locale: _locale,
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
    className,
    style,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("logViewer", enMessages.logViewer);
  const locale = useLocale();
  const listRef = useRef<VirtualListHandle>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const counterId = useId();

  // Normalização incremental: no streaming só as linhas novas passam pelo parser.
  const cache = useRef<Line[]>([]);
  const all = useMemo(() => {
    const source: readonly (LogEntry | string)[] = entries ?? lines ?? [];
    const prev = cache.current;
    const out: Line[] = new Array(source.length);
    for (let i = 0; i < source.length; i++) {
      const item = source[i];
      const raw = typeof item === "string" ? item : item.text;
      const old = prev[i];
      if (old && old.raw === raw && (typeof item === "string" || (old.level === (item.level ?? old.level) && old.group === item.group))) {
        out[i] = old;
        continue;
      }
      const plain = stripAnsi(raw);
      out[i] =
        typeof item === "string"
          ? { n: i + 1, raw, plain, level: detectLevel(plain) }
          : { n: i + 1, raw, plain, level: item.level ?? detectLevel(plain), time: toDate(item.time), group: item.group };
    }
    cache.current = out;
    return out;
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

  // Grupos: abertos por padrão (ou pelo defaultOpen); o estado guarda só o que a pessoa mudou.
  const groupMap = useMemo(() => new Map((groups ?? []).map((g) => [g.id, g])), [groups]);
  const [openState, setOpenState] = useState<Record<string, boolean>>({});
  const isOpen = useCallback((id: string) => openState[id] ?? groupMap.get(id)?.defaultOpen ?? true, [openState, groupMap]);
  const toggleGroup = (id: string, open = !isOpen(id)) => setOpenState((s) => ({ ...s, [id]: open }));

  const rows = useMemo(() => {
    const totals = new Map<string, { count: number; errors: number }>();
    for (const line of filtered) {
      if (!line.group || !groupMap.has(line.group)) continue;
      const t = totals.get(line.group) ?? { count: 0, errors: 0 };
      t.count++;
      if (line.level === "error") t.errors++;
      totals.set(line.group, t);
    }
    const out: Row[] = [];
    let current: string | undefined;
    for (const line of filtered) {
      const group = line.group && groupMap.has(line.group) ? line.group : undefined;
      if (group !== current) {
        current = group;
        if (group) {
          const t = totals.get(group)!;
          out.push({ kind: "group", group: groupMap.get(group)!, count: t.count, errors: t.errors, open: isOpen(group), n: line.n });
        }
      }
      if (!group || isOpen(group)) out.push({ kind: "line", line });
    }
    return out;
  }, [filtered, groupMap, isOpen]);

  const rowIndexOf = useCallback((n: number) => rows.findIndex((r) => r.kind === "line" && r.line.n === n), [rows]);

  // Busca: ocorrências em todas as linhas filtradas, inclusive dentro de grupos fechados.
  const [query, setQuery] = useState("");
  const [matchIndex, setMatchIndex] = useState(0);
  const matches = useMemo(() => {
    const out: Match[] = [];
    if (!query) return out;
    for (const line of filtered) findMatches(line.plain, query).forEach((_, k) => out.push({ n: line.n, k }));
    return out;
  }, [filtered, query]);
  const current = matches.length ? matches[Math.min(matchIndex, matches.length - 1)] : undefined;

  const programmaticAt = useRef(0);
  const pendingLine = useRef<number | null>(null);
  const scrollToRow = useCallback((index: number, align: "center" | "end" = "center") => {
    programmaticAt.current = Date.now();
    listRef.current?.scrollToIndex(index, { align, smooth: false });
  }, []);

  const goTo = (index: number) => {
    if (!matches.length) return;
    const i = (index + matches.length) % matches.length;
    setMatchIndex(i);
    setFollow(false);
    const target = matches[i];
    const line = all[target.n - 1];
    if (line?.group && groupMap.has(line.group) && !isOpen(line.group)) toggleGroup(line.group, true);
    pendingLine.current = target.n;
  };

  // Depois de abrir um grupo, a linha só tem índice no próximo render.
  useLayoutEffect(() => {
    if (pendingLine.current === null) return;
    const index = rowIndexOf(pendingLine.current);
    pendingLine.current = null;
    if (index >= 0) scrollToRow(index);
  });

  // Seguir o fim: cada linha nova leva a vista para a última.
  useLayoutEffect(() => {
    if (follow && rows.length) scrollToRow(rows.length - 1, "end");
  }, [follow, rows.length, scrollToRow]);

  const lastTop = useRef(0);
  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    const top = el.scrollTop;
    const atEnd = el.scrollHeight - top - el.clientHeight < ROW / 2;
    const user = Date.now() - programmaticAt.current > 200;
    if (user && !atEnd && top < lastTop.current - 1) setFollow(false);
    else if (user && atEnd && top > lastTop.current) setFollow(true);
    lastTop.current = top;
  };

  // Linha do endereço (#L12): marca e leva até ela uma vez, ao montar.
  const [highlighted, setHighlighted] = useState<number | null>(null);
  useEffect(() => {
    if (lineHref || typeof window === "undefined") return;
    const hit = /^#L(\d+)$/.exec(window.location.hash);
    if (!hit) return;
    const n = Number(hit[1]);
    setHighlighted(n);
    setFollow(false);
    pendingLine.current = n;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Região live moderada: erros novos agrupados em 1 s e o fim do streaming; nunca cada linha.
  const [announce, setAnnounce] = useState("");
  const errorCount = counts.error;
  const seenErrors = useRef<number | null>(null);
  const pendingErrors = useRef(0);
  useEffect(() => {
    if (seenErrors.current === null) {
      seenErrors.current = errorCount;
      return;
    }
    const added = errorCount - seenErrors.current;
    seenErrors.current = errorCount;
    if (added <= 0) return;
    pendingErrors.current += added;
    const timer = setTimeout(() => {
      setAnnounce(m.newErrors(pendingErrors.current));
      pendingErrors.current = 0;
    }, 1000);
    return () => clearTimeout(timer);
  }, [errorCount, m]);
  const wasStreaming = useRef(streaming);
  const number = useMemo(() => {
    let f = NUMBER_FORMAT_CACHE.get(locale);
    if (!f) NUMBER_FORMAT_CACHE.set(locale, (f = new Intl.NumberFormat(locale)));
    return f;
  }, [locale]);
  useEffect(() => {
    if (wasStreaming.current && !streaming) setAnnounce(m.finished(number.format(all.length)));
    wasStreaming.current = streaming;
  }, [streaming, all.length, m, number]);

  const timeFmt = useMemo(
    () => new Intl.DateTimeFormat(locale, timeFormat ?? { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    [locale, timeFormat],
  );
  const hasTime = showTimestamps && all.some((line) => line.time);

  // Ações da linha só entram no Tab da linha em foco: o resto da lista é uma parada só.
  const [focusedKey, setFocusedKey] = useState<string | number | null>(null);
  const onFocusRow = (event: FocusEvent<HTMLDivElement>) => {
    const el = (event.target as HTMLElement).closest<HTMLElement>("[data-index]");
    if (!el) return;
    const row = rows[Number(el.dataset.index)];
    if (row) setFocusedKey(rowKey(row));
  };
  const onRowKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (!target.hasAttribute("data-index")) return;
    // Subir pela lista é sair do fim: desliga já, sem esperar o evento de rolagem.
    if (event.key === "ArrowUp" || event.key === "PageUp" || event.key === "Home") setFollow(false);
    if (event.key !== "Enter" && event.key !== " ") return;
    const row = rows[Number(target.dataset.index)];
    if (row?.kind !== "group") return;
    event.preventDefault();
    toggleGroup(row.group.id);
  };

  const hrefOf = (n: number) => {
    if (lineHref) return lineHref(n);
    if (typeof window === "undefined") return `#L${n}`;
    const { origin, pathname, search } = window.location;
    return `${origin}${pathname}${search}#L${n}`;
  };
  const copy = async (text: string, kind: "line" | "link", n: number) => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      return;
    }
    onCopy?.(text, kind);
    setAnnounce(kind === "line" ? m.copiedLine(n) : m.copiedLink(n));
  };

  const maxChars = useMemo(() => (wrap ? 0 : filtered.reduce((max, line) => Math.max(max, line.plain.length), 0)), [filtered, wrap]);

  const renderRow = (row: Row) => {
    const tab = rowKey(row) === focusedKey ? 0 : -1;
    if (row.kind === "group") {
      return (
        <div className={styles.group} data-errors={row.errors || undefined}>
          <button type="button" className={styles.groupButton} aria-expanded={row.open} tabIndex={tab} onClick={() => toggleGroup(row.group.id)}>
            <Chevron open={row.open} />
            <span className={styles.groupTitle}>{row.group.title}</span>
            <span className={styles.groupMeta}>{m.groupLines(row.count)}</span>
            {row.errors ? <span className={styles.groupErrors}>{`${m.tag.error} ${number.format(row.errors)}`}</span> : null}
            {row.group.meta ? <span className={styles.groupMeta}>{row.group.meta}</span> : null}
          </button>
        </div>
      );
    }
    const { line } = row;
    const starts = query ? findMatches(line.plain, query) : [];
    const segments: AnsiSegment[] = parseAnsi(line.raw);
    const pieces = splitPieces(segments, starts, query.length);
    const currentK = current && current.n === line.n ? current.k : -1;
    return (
      <div
        className={styles.line}
        data-level={line.level}
        data-highlighted={highlighted === line.n || undefined}
        data-current={currentK >= 0 || undefined}
        data-selected={selectedLine === line.n || undefined}
        data-selectable={onLineSelect ? "" : undefined}
        onClick={onLineSelect ? (event) => { if (!(event.target as HTMLElement).closest("button")) onLineSelect(line.n); } : undefined}
      >
        {onLineSelect ? (
          <button type="button" className={cn(styles.number, styles.numberButton)} aria-label={m.selectLine(line.n)} aria-pressed={selectedLine === line.n} tabIndex={tab} onClick={() => onLineSelect(line.n)}>{line.n}</button>
        ) : (
          <span className={styles.number}>{line.n}</span>
        )}
        <span className={styles.tag}>{line.level ? m.tag[line.level] : ""}</span>
        {hasTime ? (
          <span className={styles.time}>{line.time ? <time dateTime={line.time.toISOString()}>{timeFmt.format(line.time)}</time> : null}</span>
        ) : null}
        <span className={styles.text}>{pieces.length ? <Pieces pieces={pieces} current={currentK} /> : "\u00a0"}</span>
        <span className={styles.actions}>
          <IconButton type="button" size="sm" aria-label={m.copyLine(line.n)} icon={icons.copy} tabIndex={tab} onClick={() => copy(line.plain, "line", line.n)} />
          <IconButton type="button" size="sm" aria-label={m.copyLink(line.n)} icon={icons.link} tabIndex={tab} onClick={() => copy(hrefOf(line.n), "link", line.n)} />
        </span>
      </div>
    );
  };

  const counter = query ? (matches.length ? m.matches(Math.min(matchIndex, matches.length - 1) + 1, matches.length) : m.noMatches) : "";
  const onSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      goTo(matchIndex + (event.shiftKey ? -1 : 1));
    } else if (event.key === "Escape" && query) {
      event.preventDefault();
      setQuery("");
    }
  };

  const rootStyle = { ...style, "--log-viewer-chars": maxChars, "--log-viewer-height": `${height}px` } as CSSProperties;
  const empty: ReactNode = all.length ? m.filtered : emptyState ?? m.empty;

  return (
    <section ref={ref} aria-label={label} className={cn(styles.root, className)} style={rootStyle} data-wrap={wrap || undefined} {...rest}>
      <div className={styles.toolbar}>
        {searchable ? (
          <div className={styles.search}>
            <Input
              type="search"
              aria-label={m.search}
              aria-describedby={counterId}
              placeholder={m.search}
              value={query}
              prefix={icons.search}
              suffix={<span id={counterId} className={styles.counter} aria-live="polite">{counter}</span>}
              onChange={(event) => {
                setQuery(event.target.value);
                setMatchIndex(0);
                if (event.target.value) {
                  // Como a busca do navegador: digitar já leva à primeira ocorrência.
                  const first = filtered.find((line) => findMatches(line.plain, event.target.value).length);
                  if (first) {
                    setFollow(false);
                    if (first.group && groupMap.has(first.group) && !isOpen(first.group)) toggleGroup(first.group, true);
                    pendingLine.current = first.n;
                  }
                }
              }}
              onKeyDown={onSearchKey}
            />
            <IconButton type="button" size="sm" aria-label={m.previous} icon={icons.up} disabled={!matches.length} onClick={() => goTo(matchIndex - 1)} />
            <IconButton type="button" size="sm" aria-label={m.next} icon={icons.down} disabled={!matches.length} onClick={() => goTo(matchIndex + 1)} />
          </div>
        ) : null}
        {levelFilters !== false && <div role="group" aria-label={m.levels} className={styles.levels}>
          {ALL_LEVELS.filter((level) => !levelFilters || levelFilters.includes(level)).map((level) => (
            <button key={level} type="button" className={styles.levelButton} data-level={level} aria-pressed={levels.includes(level)} onClick={() => toggleLevel(level)}>
              <span className={styles.levelDot} aria-hidden="true" />
              {levelLabels?.[level] ?? m.level[level]}
              <span className={styles.levelCount}>{number.format(counts[level])}</span>
            </button>
          ))}
        </div>}
        <div className={styles.toggles}>
          <button type="button" className={styles.toggle} aria-pressed={wrap} onClick={toggleWrap}>
            {m.wrap}
          </button>
          <button type="button" className={styles.toggle} aria-pressed={follow} onClick={() => setFollow(!follow)}>
            {m.follow}
          </button>
          {streaming ? (
            <span className={styles.live}>
              <span className={styles.liveDot} aria-hidden="true" />
              {m.live}
            </span>
          ) : null}
        </div>
      </div>
      <div ref={bodyRef} className={styles.body} onFocus={onFocusRow} onKeyDown={onRowKey}>
        <VirtualList
          ref={listRef}
          className={styles.list}
          items={rows}
          getKey={rowKey}
          renderItem={renderRow}
          label={label}
          itemHeight={wrap ? undefined : ROW}
          estimateHeight={ROW}
          overscan={8}
          height={height}
          onScroll={onScroll}
          onWheel={(event) => {
            if (event.deltaY < 0) setFollow(false);
          }}
          onTouchMove={() => setFollow(false)}
          onPointerDown={(event) => {
            // Só a barra de rolagem: o alvo é o próprio rolador, não uma linha.
            if ((event.target as HTMLElement).firstElementChild?.getAttribute("role") === "list") setFollow(false);
          }}
          emptyState={empty}
        />
        {!follow && rows.length ? (
          <Button type="button" size="sm" variant="secondary" className={styles.jump} leadingIcon={icons.end} onClick={() => setFollow(true)}>
            {m.jumpToEnd}
          </Button>
        ) : null}
      </div>
      <span role="status" className={styles.srOnly}>
        {announce}
      </span>
    </section>
  );
});
