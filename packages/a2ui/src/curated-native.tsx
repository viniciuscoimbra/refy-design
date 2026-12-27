// As famílias da curadoria desenhadas com o @refy-design/mobile: o mesmo JSON de curated.ts, as
// mesmas regras de curated-web.tsx (valor ligado com `setX`, depois a `action`).
import type { ComponentProps, ComponentType, ReactNode } from "react";
import { Image, Linking, View } from "react-native";
import type { ComponentApi } from "@a2ui/web_core";
import {
  Accordion,
  ActivityItem,
  AvatarGroup,
  Carousel,
  Item as RefyItem,
  Questionnaire,
  ScoreGauge,
  Switch,
  Video,
  AreaChart,
  Drawer,
  Avatar,
  Badge,
  Callout,
  EmptyState,
  PageHeader,
  Segmented,
  Tabs,
  BarChart,
  DeliveryTracker,
  DonutChart,
  EntityCard,
  GeoAreaPicker,
  ImageGallery,
  InstallmentPicker,
  KeyValueList,
  LineChart,
  ProgressBar,
  ReferenceRange,
  Rating,
  Sparkline,
  Stat,
  Table,
  Ticket,
  BulkActionBar,
  Calendar,
  CompareSlider,
  Countdown,
  DataGrid,
  DiffView,
  EmojiPicker,
  FilterBar,
  Gantt,
  GuestPicker,
  InlineEdit,
  KeyValueEditor,
  LogViewer,
  Masonry,
  Mentions,
  NumberInput,
  OverflowList,
  PasswordInput,
  PresenceAvatars,
  PropertyPicker,
  QRCode,
  Reactions,
  SeatMap,
  SortableList,
  TagsInput,
  TimePicker,
  TreeView,
  Truncate,
  UptimeBar,
  VariantPicker,
  WeekCalendar,
} from "@refy-design/mobile";
import type {
  DataGridColumn,
  DrawerDetent,
  GuestCategory,
  GuestCategoryId,
  GuestCounts,
  KeyValuePair,
  LogEntry,
  LogGroup,
  LogLevel,
  PresencePerson,
  PropertyPickerProperty,
  PropertyPickerValue,
} from "@refy-design/mobile";

import { createCuratedApis } from "./curated.js";
import { currentProps, useEcho, videoUrl } from "./curated-hooks.js";
import type { BasicApis } from "./curated.js";
import {
  after,
  answerMap,
  calendarDays,
  formatDateTime,
  formatDay,
  gridColumns,
  gridRowId,
  numberFormatter,
  numberList,
  tableColumns,
  moveWeekEvent,
  numberOr,
  objectList,
  optionalText,
  parseDateTime,
  parseDay,
  safeRegExp,
  stringList,
  text,
  toggleReaction,
  weekEvents,
} from "./curated-data.js";
import type { Props, ReactionData, TableRow } from "./curated-data.js";

// Tipos dos itens tirados das próprias props do componente: valem igual na web e no celular.
type Item<T> = T extends readonly (infer U)[] ? U : never;
type BarChartItem = Item<ComponentProps<typeof BarChart>["items"]>;
type DeliveryStage = Item<ComponentProps<typeof DeliveryTracker>["stages"]>;
type TicketProps = ComponentProps<typeof Ticket>;
type TicketField = Item<NonNullable<TicketProps["fields"]>>;
type TicketTime = Item<NonNullable<TicketProps["times"]>>;
type TicketBadge = Item<NonNullable<TicketProps["badges"]>>;
type TicketCode = NonNullable<TicketProps["code"]>;
type DeliveryMapData = NonNullable<ComponentProps<typeof DeliveryTracker>["map"]>;
type DonutSegment = Item<NonNullable<ComponentProps<typeof DonutChart>["segments"]>>;
type GalleryImage = Item<ComponentProps<typeof ImageGallery>["images"]>;
type GeoNeighborhood = Item<ComponentProps<typeof GeoAreaPicker>["neighborhoods"]>;
type InstallmentOption = Item<NonNullable<ComponentProps<typeof InstallmentPicker>["options"]>>;
type KeyValueItem = Item<ComponentProps<typeof KeyValueList>["items"]>;
type LineSeries = Item<NonNullable<ComponentProps<typeof LineChart>["series"]>>;
type StatDelta = NonNullable<ComponentProps<typeof Stat>["delta"]>;

type BuildChild = (id: string, basePath?: string) => ReactNode;
type Render = ComponentType<{ props: Props; buildChild: BuildChild; properties?: unknown }>;

/** Peça filha pelo id, como o `chart` do Stat: o agente manda o id de um Button, por exemplo. */
const slot = (id: unknown, buildChild: BuildChild) => (typeof id === "string" && id ? buildChild(id) : undefined);
type TabData = { id: string; label: string; badge?: string | number; status?: "complete" | "warning"; disabled?: boolean };
type AccordionData = { id: string; title: string; disabled?: boolean };

function weighted(props: Props, node: ReactNode) {
  return typeof props.weight === "number" ? <View style={{ flexGrow: props.weight, flexBasis: 0, minWidth: 0 }}>{node}</View> : node;
}

function children(list: unknown, buildChild: BuildChild): ReactNode[] {
  if (!Array.isArray(list)) return [];
  return list.map((child: string | { id: string; basePath?: string }) => (typeof child === "string" ? buildChild(child) : buildChild(child.id, child.basePath)));
}

const image = (url: unknown, description: unknown) => (
  <Image
    source={{ uri: text(url) }}
    accessibilityLabel={text(description)}
    accessible={Boolean(description)}
    resizeMode="cover"
    style={{ width: "100%", height: "100%" }}
  />
);

/** Props comuns do LineChart e do AreaChart: o formato do Intl vira `formatY`. */
function lineChartProps(p: Props) {
  return {
    title: text(p.title),
    showTitle: p.showTitle,
    data: Array.isArray(p.data) ? numberList(p.data) : undefined,
    series: Array.isArray(p.series) ? objectList<LineSeries>(p.series) : undefined,
    xLabels: Array.isArray(p.xLabels) ? stringList(p.xLabels) : undefined,
    pointLabels: Array.isArray(p.pointLabels) ? stringList(p.pointLabels) : undefined,
    yTitle: p.yTitle,
    xTitle: p.xTitle,
    formatY: numberFormatter(p.format),
    max: p.max,
    showLegend: p.showLegend,
    stacked: p.stacked,
    curve: p.curve,
    label: text(p.label),
  };
}

/** As peças nativas da curadoria, no formato do catálogo nativo (API do A2UI + `render`). */
export function createCuratedNativeComponents(basic: BasicApis) {
  const a = createCuratedApis(basic);
  const impl = (api: ComponentApi, draw: (props: Props, buildChild: BuildChild) => ReactNode) => {
    const render: Render = ({ props, buildChild, properties }) => {
      const own = currentProps(props, properties);
      return <>{weighted(own, draw(own, buildChild))}</>;
    };
    return { name: api.name, schema: api.schema, allowedParents: api.allowedParents, allowedChildren: api.allowedChildren, render };
  };

  return [
    impl(a.NumberInputApi, (p) => (
      <NumberInput
        label={text(p.label)}
        value={numberOr(p.value)}
        onChange={(value) => p.setValue?.(value)}
        min={p.min}
        max={p.max}
        step={p.step}
        hint={optionalText(p.hint)}
        size={p.size}
        disabled={p.disabled === true}
      />
    )),
    impl(a.TreeViewApi, (p) => (
      <TreeView
        label={text(p.label)}
        items={objectList(p.items)}
        selected={optionalText(p.selected) ?? null}
        defaultExpanded={stringList(p.expanded)}
        onSelect={(id) => after(p, () => p.setSelected?.(id))}
      />
    )),
    impl(a.BulkActionBarApi, (p) => {
      const actions = objectList<{ id: string; label: string; tone?: "neutral" | "danger"; disabled?: boolean; action?: () => void }>(p.actions);
      return (
        <BulkActionBar
          count={numberOr(p.count, 0) ?? 0}
          total={numberOr(p.total) ?? undefined}
          actions={actions.map(({ action: _action, ...rest }) => rest)}
          onAction={(id) => void actions.find((item) => item.id === id)?.action?.()}
          onClear={() => void p.clear?.()}
          onSelectAll={p.selectAll ? () => void p.selectAll() : undefined}
          maxVisible={p.maxVisible}
          placement={p.placement}
          label={optionalText(p.label)}
        />
      );
    }),
    impl(a.MasonryApi, (p, buildChild) => (
      <Masonry
        label={text(p.label)}
        minColumnWidth={p.minColumnWidth}
        maxColumns={p.maxColumns}
        gap={p.gap}
        hasMore={p.hasMore === true}
        onLoadMore={p.loadMore ? () => void p.loadMore() : undefined}
        loadMoreLabel={optionalText(p.loadMoreLabel)}
      >
        {children(p.children, buildChild)}
      </Masonry>
    )),
    impl(a.TruncateApi, (p) => (
      <Truncate lines={p.lines} moreLabel={optionalText(p.moreLabel)} lessLabel={optionalText(p.lessLabel)} fade={p.fade}>
        {text(p.text)}
      </Truncate>
    )),
    impl(a.PasswordInputApi, (p) => (
      <PasswordInput
        label={text(p.label)}
        value={text(p.value)}
        onChange={(value) => p.setValue?.(value)}
        hint={optionalText(p.hint)}
        showStrength={p.showStrength}
        autoComplete={p.autoComplete}
        disabled={p.disabled === true}
      />
    )),
    impl(a.TimePickerApi, (p) => (
      <TimePicker
        label={text(p.label)}
        value={optionalText(p.value) || null}
        onChange={(value) => p.setValue?.(value ?? "")}
        step={p.step}
        min={p.min}
        max={p.max}
        hint={optionalText(p.hint)}
        size={p.size}
        disabled={p.disabled === true}
      />
    )),
    impl(a.TagsInputApi, (p) => (
      <TagsInput
        label={text(p.label)}
        value={stringList(p.value)}
        onChange={(tags) => p.setValue?.(tags)}
        placeholder={optionalText(p.placeholder)}
        suggestions={p.suggestions}
        max={p.max}
        allowDuplicates={p.allowDuplicates}
        hint={optionalText(p.hint)}
        disabled={p.disabled === true}
      />
    )),
    impl(a.QRCodeApi, (p) => <QRCode value={text(p.value)} label={text(p.label)} size={p.size} level={p.level} caption={optionalText(p.caption)} />),
    impl(a.ReactionsApi, (p) => {
      const reactions = objectList<ReactionData>(p.value);
      const toggle = (emoji: string) => after(p, () => p.setValue?.(toggleReaction(reactions, emoji)));
      return (
        <Reactions
          reactions={reactions}
          onToggle={toggle}
          onAdd={toggle}
          options={p.options}
          max={p.max}
          label={optionalText(p.label)}
          size={p.size}
          disabled={p.disabled === true}
        />
      );
    }),
    impl(a.MentionsApi, (p) => (
      <Mentions
        label={text(p.label)}
        value={text(p.value)}
        onChange={(value) => p.setValue?.(value)}
        options={objectList(p.options)}
        trigger={p.trigger}
        rows={p.rows}
        maxLength={p.maxLength}
        placeholder={optionalText(p.placeholder)}
        hint={optionalText(p.hint)}
        disabled={p.disabled === true}
      />
    )),
    impl(a.CalendarApi, (p) => {
      const { dayInfo, isDateDisabled } = calendarDays(p);
      return (
        <Calendar
          mode="single"
          value={parseDay(p.value) ?? null}
          onChange={(value) => value instanceof Date && after(p, () => p.setValue?.(formatDay(value)))}
          dayInfo={dayInfo}
          isDateDisabled={isDateDisabled}
          min={parseDay(p.min)}
          max={parseDay(p.max)}
          defaultMonth={parseDay(p.month) ?? parseDay(p.value)}
          numberOfMonths={p.numberOfMonths}
          weekStartsOn={p.weekStartsOn}
        />
      );
    }),
    impl(a.FilterBarApi, (p) => {
      const active = stringList(p.value);
      return (
        <FilterBar
          label={text(p.label)}
          filters={objectList<{ id: string; label: string }>(p.filters).map((filter) => ({ ...filter, active: active.includes(filter.id) }))}
          onToggle={(id) => after(p, () => p.setValue?.(active.includes(id) ? active.filter((item) => item !== id) : [...active, id]), "apply")}
          activeCount={active.length}
          resultCount={numberOr(p.resultCount) ?? undefined}
          onClear={() => after(p, () => p.setValue?.([]), "clear")}
          onApply={p.apply ? () => void p.apply() : undefined}
          sticky={p.sticky}
        />
      );
    }),
    impl(a.CompareSliderApi, (p) => (
      <CompareSlider
        before={image(p.beforeUrl, p.beforeDescription)}
        after={image(p.afterUrl, p.afterDescription)}
        beforeLabel={optionalText(p.beforeLabel)}
        afterLabel={optionalText(p.afterLabel)}
        orientation={p.orientation}
        // Sem proporção a imagem do React Native não tem altura: 4:3, como a Image do catálogo antes de carregar.
        aspectRatio={p.aspectRatio ?? 4 / 3}
        label={optionalText(p.label)}
      />
    )),
    impl(a.VariantPickerApi, (p) => (
      <VariantPicker
        label={text(p.label)}
        options={objectList(p.options)}
        type={p.type}
        value={optionalText(p.value) ?? null}
        onChange={(value) => p.setValue?.(value)}
        size={p.size}
        disabled={p.disabled === true}
      />
    )),
    impl(a.CountdownApi, (p) => (
      <Countdown
        to={text(p.to)}
        format={p.format}
        variant={p.variant}
        label={optionalText(p.label)}
        completedLabel={optionalText(p.completedLabel)}
        onComplete={p.action ? () => void p.action() : undefined}
        size={p.size}
        tone={p.tone}
      />
    )),
    impl(a.UptimeBarApi, (p) => <UptimeBar days={objectList(p.days)} range={p.range} label={optionalText(p.label)} status={p.status} uptime={p.uptime} />),
    impl(a.GanttApi, (p) => (
      <Gantt
        items={objectList(p.items)}
        scale={p.scale}
        range={p.range}
        today={p.today}
        label={optionalText(p.label)}
        selectedId={optionalText(p.selected)}
        onItemClick={(item) => after(p, () => p.setSelected?.(item.id))}
      />
    )),
    impl(a.DiffViewApi, (p) => (
      <DiffView
        oldText={text(p.oldText)}
        newText={text(p.newText)}
        filename={optionalText(p.filename)}
        mode={p.mode}
        context={p.context}
        wordDiff={p.wordDiff}
        lineNumbers={p.lineNumbers}
        label={optionalText(p.label)}
      />
    )),
    impl(a.SeatMapApi, (p) => (
      <SeatMap
        rows={objectList(p.rows)}
        categories={p.categories}
        variant={p.variant}
        value={stringList(p.value)}
        onChange={(value) => p.setValue?.(value)}
        max={p.max}
        label={optionalText(p.label)}
      />
    )),
    impl(a.InlineEditApi, (p) => (
      <InlineEdit
        label={text(p.label)}
        value={text(p.value)}
        onConfirm={(value) => after(p, () => p.setValue?.(value))}
        placeholder={optionalText(p.placeholder)}
        multiline={p.multiline}
        maxLength={p.maxLength}
        size={p.size}
        disabled={p.disabled === true}
      />
    )),
    impl(a.SortableListApi, (p) => (
      <SortableList
        label={text(p.label)}
        items={objectList(p.items)}
        onReorder={(items) => after(p, () => p.setItems?.(items))}
        orientation={p.orientation}
        disabled={p.disabled === true}
      />
    )),
    impl(a.EmojiPickerApi, (p) => (
      <EmojiPicker onSelect={(emoji) => after(p, () => p.setValue?.(emoji))} label={optionalText(p.label)} columns={p.columns} skinTones={p.skinTones} />
    )),
    impl(a.OverflowListApi, (p) => (
      <OverflowList
        items={objectList(p.items)}
        onSelect={(id) => after(p, () => p.setValue?.(id))}
        collapseFrom={p.collapseFrom}
        minVisible={p.minVisible}
        maxVisible={p.maxVisible}
        label={optionalText(p.label)}
      />
    )),
    // ── Lote 6 ──
    impl(a.WeekCalendarApi, (p) => (
      <WeekCalendar
        events={weekEvents(p.events)}
        weekStart={parseDay(p.weekStart)}
        dayCount={p.dayCount}
        startHour={p.startHour}
        endHour={p.endHour}
        step={p.step}
        now={p.showNow === false ? null : parseDateTime(p.now)}
        onEventChange={(event, change) =>
          after(p, () => {
            p.setSelected?.(event.id);
            p.setEvents?.(moveWeekEvent(p.events, event.id, change.start, change.end));
          })
        }
        onEventSelect={(event) => after(p, () => p.setSelected?.(event.id), "select")}
        onSlotSelect={p.slotSelect || p.slot !== undefined ? (slot) => after(p, () => p.setSlot?.(formatDateTime(slot.start)), "slotSelect") : undefined}
        label={optionalText(p.label)}
      />
    )),
    impl(a.GuestPickerApi, (p) => (
      <GuestPicker
        label={optionalText(p.label)}
        value={p.value && typeof p.value === "object" ? (p.value as GuestCounts) : undefined}
        onChange={(value) => after(p, () => p.setValue?.(value))}
        categories={Array.isArray(p.categories) ? (p.categories as Array<GuestCategoryId | GuestCategory>) : undefined}
        maxTotal={p.maxTotal}
        requireAdult={p.requireAdult}
        disabled={p.disabled === true}
      />
    )),
    impl(a.DataGridApi, (p) => (
      <DataGrid<Record<string, unknown>>
        label={text(p.label)}
        columns={gridColumns<DataGridColumn<Record<string, unknown>>>(p.columns)}
        rows={objectList<Record<string, unknown>>(p.rows)}
        getRowId={gridRowId(p.rowKey)}
        onRowsChange={(rows) => after(p, () => p.setRows?.(rows))}
        readOnly={p.readOnly}
        stickyFirstColumn={p.stickyFirstColumn}
        maxHeight={p.maxHeight}
      />
    )),
    impl(a.PropertyPickerApi, (p) => (
      <PropertyPicker
        properties={objectList<PropertyPickerProperty>(p.properties)}
        value={p.value && typeof p.value === "object" ? (p.value as Record<string, PropertyPickerValue>) : undefined}
        onChange={(value) => after(p, () => p.setValue?.(value))}
        layout={p.layout}
        label={optionalText(p.label)}
        disabled={p.disabled === true}
      />
    )),
    impl(a.LogViewerApi, (p) => (
      <LogViewer
        label={text(p.label)}
        lines={Array.isArray(p.entries) ? undefined : stringList(p.lines)}
        entries={Array.isArray(p.entries) ? objectList<LogEntry>(p.entries) : undefined}
        groups={Array.isArray(p.groups) ? objectList<LogGroup>(p.groups) : undefined}
        streaming={p.streaming === true}
        defaultLevels={Array.isArray(p.defaultLevels) ? (p.defaultLevels as LogLevel[]) : undefined}
        height={p.height}
        showTimestamps={p.showTimestamps}
        defaultWrap={p.defaultWrap}
        searchable={p.searchable}
        emptyState={optionalText(p.emptyText)}
      />
    )),
    impl(a.KeyValueEditorApi, (p) => (
      <KeyValueEditor
        label={text(p.label)}
        value={objectList<KeyValuePair>(p.value)}
        onChange={(pairs) => p.setValue?.(pairs)}
        maskValues={p.maskValues}
        allowAdd={p.allowAdd}
        allowRemove={p.allowRemove}
        allowPaste={p.allowPaste}
        allowExport={p.allowExport}
        keyPattern={safeRegExp(p.keyPattern)}
        readOnly={p.readOnly === true}
      />
    )),
    impl(a.PresenceAvatarsApi, (p) => <PresenceAvatars people={objectList<PresencePerson>(p.people)} max={p.max} size={p.size} label={optionalText(p.label)} />),    // Peças que já existiam no refy: os mesmos dados na web e no celular.
    impl(a.StatApi, (p, buildChild) => (
      <Stat
        label={text(p.label)}
        value={text(p.value)}
        unit={optionalText(p.unit)}
        description={optionalText(p.description)}
        delta={p.delta && typeof p.delta === "object" ? (p.delta as StatDelta) : undefined}
        chart={typeof p.chart === "string" && p.chart ? buildChild(p.chart) : undefined}
        size={p.size}
      />
    )),
    impl(a.LineChartApi, (p) => <LineChart {...lineChartProps(p)} area={p.area} />),
    impl(a.AreaChartApi, (p) => <AreaChart {...lineChartProps(p)} />),
    impl(a.BarChartApi, (p) => (
      <BarChart title={text(p.title)} showTitle={p.showTitle} items={objectList<BarChartItem>(p.items)} formatValue={numberFormatter(p.format)} valueTitle={p.valueTitle} label={text(p.label)} />
    )),
    impl(a.DonutChartApi, (p) => (
      <DonutChart
        value={numberOr(p.value) ?? undefined}
        segments={Array.isArray(p.segments) ? objectList<DonutSegment>(p.segments) : undefined}
        centerLabel={p.centerLabel}
        caption={p.caption}
        showLegend={p.showLegend}
        formatValue={numberFormatter(p.format)}
        size={p.size}
        label={text(p.label)}
      />
    )),
    impl(a.SparklineApi, (p) => <Sparkline data={numberList(p.data)} tone={p.tone} width={p.width} height={p.height} label={text(p.label)} />),
    impl(a.AvatarApi, (p) => <Avatar initials={optionalText(p.initials)} src={optionalText(p.src) || undefined} alt={optionalText(p.alt)} size={p.size} shape={p.shape} seed={p.seed} />),
    impl(a.GeoAreaPickerApi, (p, buildChild) => (
      <GeoAreaPicker
        neighborhoods={objectList<GeoNeighborhood>(p.neighborhoods)}
        baseId={text(p.baseId)}
        radius={numberOr(p.radius) ?? undefined}
        minRadius={p.minRadius}
        maxRadius={p.maxRadius}
        radiusStep={p.radiusStep}
        onRadiusChange={(radius) => after(p, () => p.setRadius?.(radius))}
        includedIds={Array.isArray(p.includedIds) ? stringList(p.includedIds) : undefined}
        onIncludedIdsChange={(ids) => after(p, () => p.setIncludedIds?.(ids))}
        map={typeof p.map === "string" && p.map ? buildChild(p.map) : undefined}
        mapLabel={p.mapLabel}
        error={optionalText(p.error)}
      />
    )),
    impl(a.RatingApi, (p) => (
      <Rating
        label={text(p.label)}
        value={numberOr(p.value) ?? undefined}
        onChange={p.readOnly ? undefined : (value) => after(p, () => p.setValue?.(value))}
        max={p.max}
        readOnly={p.readOnly}
        count={p.count}
        showValue={p.showValue}
        showLabel={p.showLabel}
        size={p.size}
        disabled={p.disabled === true}
      />
    )),
    impl(a.KeyValueListApi, (p) => <KeyValueList items={objectList<KeyValueItem>(p.items)} layout={p.layout} dividers={p.dividers} title={optionalText(p.title)} />),
    impl(a.EntityCardApi, (p) => (
      <EntityCard
        title={text(p.title)}
        subtitle={optionalText(p.subtitle)}
        category={optionalText(p.category)}
        description={optionalText(p.description)}
        image={optionalText(p.image) || undefined}
        imageAlt={optionalText(p.imageAlt)}
        price={optionalText(p.price)}
        meta={optionalText(p.meta)}
        badge={p.badge}
        badgeTone={p.badgeTone}
        rating={p.rating}
        actions={Array.isArray(p.actions) ? objectList<{ label: string; action?: () => void }>(p.actions).map((item) => ({ label: item.label, onClick: () => void item.action?.() })) : undefined}
        layout={p.layout}
      />
    )),
    impl(a.ProgressBarApi, (p) => (
      <ProgressBar value={numberOr(p.value) ?? undefined} tone={p.tone} size={p.size} indeterminate={p.indeterminate} accessibilityLabel={optionalText(p.label)} />
    )),
    impl(a.ReferenceRangeApi, (p) => {
      // Sem número não há status: valor ou limite vazio não pode virar um "Crítico baixo" falso.
      const value = numberOr(p.value);
      if (value === null || numberOr(p.low) === null || numberOr(p.high) === null) return null;
      return <ReferenceRange label={text(p.label)} value={value} unit={optionalText(p.unit)} low={p.low} high={p.high} criticalLow={p.criticalLow} criticalHigh={p.criticalHigh} min={p.min} max={p.max} status={p.status} formatOptions={p.formatOptions} />;
    }),
    impl(a.TableApi, (p) => {
      const clickable = typeof p.action === "function" || p.selected !== undefined;
      const rowId = gridRowId(p.rowKey);
      const rows = objectList<TableRow>(p.rows);
      return (
        <Table<TableRow>
          columns={tableColumns(p.columns)}
          rows={rows}
          rowKey={rowId}
          onRowClick={clickable ? (row) => after(p, () => p.setSelected?.(rowId(row, rows.indexOf(row)))) : undefined}
          caption={optionalText(p.caption)}
          empty={optionalText(p.empty)}
          searchable={p.searchable}
          searchPlaceholder={p.searchPlaceholder}
          loading={p.loading === true}
          error={optionalText(p.error)}
          pagination={p.pageSize ? { pageSize: p.pageSize } : undefined}
        />
      );
    }),
    impl(a.DeliveryTrackerApi, (p) => (
      <DeliveryTracker
        stages={objectList<DeliveryStage>(p.stages)}
        current={text(p.current)}
        status={p.status}
        eta={p.eta}
        note={optionalText(p.note)}
        map={p.map as DeliveryMapData | undefined}
        onMarkerSelect={typeof p.action === "function" || p.marker !== undefined ? (marker) => after(p, () => p.setMarker?.(marker)) : undefined}
        label={optionalText(p.label)}
        locale={p.locale}
        timeZone={p.timeZone}
      />
    )),
    impl(a.ImageGalleryApi, (p) => (
      <ImageGallery images={objectList<GalleryImage>(p.images)} label={text(p.label)} columns={p.columns} aspectRatio={p.aspectRatio} viewer={p.viewer} layout={p.layout} />
    )),
    impl(a.InstallmentPickerApi, (p) => (
      <InstallmentPicker
        label={optionalText(p.label)}
        options={Array.isArray(p.options) ? objectList<InstallmentOption>(p.options) : undefined}
        amount={p.amount}
        monthlyRate={p.monthlyRate}
        maxInstallments={p.maxInstallments}
        interestFreeUpTo={p.interestFreeUpTo}
        minInstallmentAmount={p.minInstallmentAmount}
        currency={p.currency}
        value={numberOr(p.value)}
        onChange={(count) => after(p, () => p.setValue?.(count))}
        variant={p.variant}
        disabled={p.disabled === true}
      />
    )),
    impl(a.TicketApi, (p) => {
      const logo = optionalText(p.header?.logo);
      return (
        <Ticket
          header={p.header?.name ? { name: text(p.header.name), logo: logo ? <Image source={{ uri: logo }} accessibilityIgnoresInvertColors style={{ width: 24, height: 24 }} resizeMode="contain" /> : undefined } : undefined}
          from={p.from}
          to={p.to}
          title={optionalText(p.title)}
          fields={objectList<TicketField>(p.fields)}
          times={objectList<TicketTime>(p.times)}
          badges={objectList<TicketBadge>(p.badges)}
          code={p.code as TicketCode | undefined}
          status={p.status}
          actions={Array.isArray(p.actions) ? objectList<{ label: string; action?: () => void }>(p.actions).map((item) => ({ label: item.label, onClick: () => void item.action?.() })) : undefined}
          variant={p.variant}
          label={optionalText(p.label)}
          locale={p.locale}
          timeZone={p.timeZone}
        />
      );
    }),
    impl(a.DrawerApi, (p, buildChild) => {
      const detents = stringList(p.detents).filter((d): d is "peek" | "medium" | "large" => d === "peek" || d === "medium" || d === "large");
      const current = optionalText(p.detent);
      return (
        <Drawer
          open={p.open === true}
          onOpenChange={(open) => { if (!open) after(p, () => p.setOpen?.(false), "close"); }}
          title={optionalText(p.title)}
          side={p.side}
          modal={p.modal}
          detents={detents.length ? detents : undefined}
          detent={current && (detents as string[]).includes(current) ? (current as DrawerDetent) : undefined}
          onDetentChange={(d) => p.setDetent?.(String(d))}
          dismissible={p.dismissible}
        >
          <View style={{ gap: 12 }}>{children(p.children, buildChild)}</View>
        </Drawer>
      );
    }),
    impl(a.BadgeApi, (p) => (
      <Badge tone={p.tone} dot={p.dot === true}>
        {text(p.text)}
      </Badge>
    )),
    impl(a.CalloutApi, (p, buildChild) => (
      <Callout
        tone={p.tone}
        title={optionalText(p.title)}
        action={slot(p.action, buildChild)}
        dismissible={p.dismissible === true}
        onDismiss={p.dismiss ? () => void p.dismiss() : undefined}
        dismissLabel={optionalText(p.dismissLabel)}
      >
        {optionalText(p.text)}
      </Callout>
    )),
    impl(a.EmptyStateApi, (p, buildChild) => (
      <EmptyState title={text(p.title)} message={optionalText(p.message)} action={slot(p.action, buildChild)} bordered={p.bordered} />
    )),
    impl(a.PageHeaderApi, (p, buildChild) => {
      const actions = children(p.actions, buildChild);
      return (
        <PageHeader
          title={text(p.title)}
          eyebrow={optionalText(p.eyebrow)}
          lead={optionalText(p.lead)}
          actions={actions.length ? <>{actions}</> : undefined}
        />
      );
    }),
    impl(a.SegmentedApi, (p) => {
      const options = objectList<{ value: string; label: string; disabled?: boolean }>(p.options);
      const given = optionalText(p.value);
      const [chosen, setValue] = useEcho(given);
      // Escolha local que saiu da lista volta ao valor do agente.
      const value = options.some((option) => option.value === chosen) ? chosen : given;
      return (
        <Segmented
          label={optionalText(p.label)}
          options={options}
          value={value}
          onChange={(next) => after(p, () => { setValue(next); p.setValue?.(next); })}
          disabled={p.disabled === true}
          block={p.block}
        />
      );
    }),
    impl(a.TabsApi, (p, buildChild) => {
      const items = objectList<TabData>(p.items);
      const given = optionalText(p.value);
      const [chosen, setValue] = useEcho(given);
      const value = items.some((item) => item.id === chosen) ? chosen : given;
      const panels = children(p.children, buildChild);
      return (
        <Tabs
          items={items.map((item, index) => ({ ...item, content: panels[index] ?? null }))}
          value={value}
          onChange={(id) => after(p, () => { setValue(id); p.setValue?.(id); })}
          variant={p.variant}
        />
      );
    }),
    impl(a.AccordionApi, (p, buildChild) => {
      const given = Array.isArray(p.value) ? stringList(p.value) : undefined;
      // Em "single" só uma seção fica aberta, mesmo que o agente mande várias.
      const [echo, setOpen] = useEcho(given);
      const open = echo && p.type !== "multiple" ? echo.slice(0, 1) : echo;
      const panels = children(p.children, buildChild);
      return (
        <Accordion
          items={objectList<AccordionData>(p.items).map((item, index) => ({ ...item, content: panels[index] ?? null }))}
          type={p.type}
          value={open}
          onChange={(next) => after(p, () => { setOpen(next); p.setValue?.(next); })}
          variant={p.variant}
          size={p.size}
        />
      );
    }),
    impl(a.ActivityItemApi, (p, buildChild) => (
      <ActivityItem
        title={text(p.title)}
        actor={p.actor as ComponentProps<typeof ActivityItem>["actor"]}
        timestamp={optionalText(p.timestamp)}
        description={optionalText(p.description)}
        badge={p.badge as ComponentProps<typeof ActivityItem>["badge"]}
        status={optionalText(p.status)}
        metadata={optionalText(p.details)}
        action={slot(p.action, buildChild)}
        density={p.density}
      />
    )),
    impl(a.VideoApi, (p) => {
      // Só endereço absoluto http(s) com host: relativo não abre no celular e outro esquema abriria outro app.
      const url = videoUrl(p.url);
      if (!url) return null;
      return (
        <Video
          src={url}
          title={text(p.title)}
          poster={optionalText(p.poster)}
          aspectRatio={p.aspectRatio}
          description={optionalText(p.description)}
          onPlay={() => {
            // O Linking rejeita quando nenhum app abre o endereço; isso não pode derrubar a tela.
            Linking.openURL(url).catch(() => undefined);
          }}
        />
      );
    }),
    impl(a.ScoreGaugeApi, (p) =>
      // Sem número ainda (caminho vazio), não desenha uma nota zero na faixa crítica.
      typeof p.value === "number" && Number.isFinite(p.value) ? (
        <ScoreGauge value={p.value} label={optionalText(p.label)} size={p.size} okAt={p.okAt} warnAt={p.warnAt} />
      ) : null,
    ),
    impl(a.AvatarGroupApi, (p) => <AvatarGroup items={objectList<{ name: string; src?: string; initials?: string }>(p.items)} max={p.max} size={p.size} />),
    impl(a.SwitchApi, (p) => {
      const [checked, setChecked] = useEcho(p.value === true);
      return (
        <Switch
          label={text(p.label)}
          checked={checked}
          onValueChange={(next) => after(p, () => { setChecked(next); p.setValue?.(next); })}
          disabled={p.disabled === true}
          appearance={p.appearance}
        />
      );
    }),
    impl(a.ItemApi, (p, buildChild) => {
      const actions = children(p.actions, buildChild);
      return (
        <RefyItem
          title={text(p.title)}
          description={optionalText(p.description)}
          media={slot(p.media, buildChild)}
          actions={actions.length ? actions : undefined}
          selected={p.selected === true}
          variant={p.variant}
          onClick={typeof p.action === "function" ? () => void p.action() : undefined}
        />
      );
    }),
    impl(a.CarouselApi, (p, buildChild) => {
      const slides = children(p.children, buildChild);
      const items = objectList<{ id: string; label: string }>(p.items);
      const given = typeof p.index === "number" && Number.isFinite(p.index) ? Math.min(Math.max(Math.round(p.index), 0), Math.max(items.length - 1, 0)) : 0;
      const [index, setIndex] = useEcho(given);
      return (
        <Carousel
          items={items.map((item, position) => ({ ...item, content: slides[position] ?? null }))}
          label={optionalText(p.label)}
          index={index}
          onIndexChange={(next) => after(p, () => { setIndex(next); p.setIndex?.(next); })}
        />
      );
    }),
    impl(a.QuestionnaireApi, (p) => (
      <Questionnaire
        // Perguntas novas no mesmo id recomeçam do início, sem herdar a etapa nem o envio.
        key={objectList<{ id: string }>(p.questions).map((question) => question.id).join("\u0000")}
        questions={objectList<ComponentProps<typeof Questionnaire>["questions"][number]>(p.questions)}
        value={answerMap(p.value)}
        onChange={(answers) => p.setValue?.(answers)}
        onSubmit={(answers) => after(p, () => p.setValue?.(answers), "submit")}
      />
    )),
  ];
}
