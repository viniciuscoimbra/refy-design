// As famílias da curadoria desenhadas com o @refy-design/web. O contrato JSON está em curated.ts;
// cada peça repassa as props resolvidas ao componente do refy e devolve o que a pessoa muda com o
// `setX` do campo ligado, seguido da `action` quando o agente pediu.
import type { ReactNode } from "react";
import { createComponentImplementation } from "@a2ui/react";
import {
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
} from "@refy-design/web";
import type {
  BulkAction,
  DataGridColumn,
  GanttItem,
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
  SortableItem,
  TreeNode,
} from "@refy-design/web";

import { createCuratedApis } from "./curated.js";
import type { BasicApis } from "./curated.js";
import {
  after,
  calendarDays,
  formatDateTime,
  gridColumns,
  gridRowId,
  moveWeekEvent,
  numberOr,
  objectList,
  optionalText,
  parseDateTime,
  parseDay,
  formatDay,
  safeRegExp,
  stringList,
  text,
  toggleReaction,
  weekEvents,
} from "./curated-data.js";
import type { Props, ReactionData } from "./curated-data.js";

type BuildChild = (id: string, basePath?: string) => ReactNode;
type ChildRef = string | { id: string; basePath?: string };

/** Peso dentro de Row ou Column, como nas peças do básico. */
function weighted(props: Props, node: ReactNode) {
  return typeof props.weight === "number" ? <div style={{ flexGrow: props.weight, flexBasis: 0, minWidth: 0 }}>{node}</div> : node;
}

function children(list: unknown, buildChild: BuildChild): ReactNode[] {
  if (!Array.isArray(list)) return [];
  return (list as ChildRef[]).map((child) => {
    const id = typeof child === "string" ? child : child.id;
    const basePath = typeof child === "string" ? undefined : child.basePath;
    return <div key={`${id}${basePath ?? ""}`}>{buildChild(id, basePath)}</div>;
  });
}

/** As implementações web das peças da curadoria, com as APIs do básico v1 passadas pelo catálogo. */
export function createCuratedComponents(basic: BasicApis) {
  const a = createCuratedApis(basic);
  const impl = (api: (typeof a)[keyof typeof a], render: (props: Props, buildChild: BuildChild) => ReactNode) =>
    createComponentImplementation(api, ({ props, buildChild }) => <>{weighted(props as Props, render(props as Props, buildChild))}</>);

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
        items={objectList<TreeNode>(p.items)}
        selected={optionalText(p.selected) ?? null}
        defaultExpanded={stringList(p.expanded)}
        onSelect={(id) => after(p, () => p.setSelected?.(id))}
      />
    )),
    impl(a.BulkActionBarApi, (p) => {
      const actions = objectList<BulkAction & { action?: () => void }>(p.actions);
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
        before={<img src={text(p.beforeUrl)} alt={text(p.beforeDescription)} className="ra-compare-image" />}
        after={<img src={text(p.afterUrl)} alt={text(p.afterDescription)} className="ra-compare-image" />}
        beforeLabel={optionalText(p.beforeLabel)}
        afterLabel={optionalText(p.afterLabel)}
        orientation={p.orientation}
        aspectRatio={p.aspectRatio}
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
        items={objectList<GanttItem>(p.items)}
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
        items={objectList<SortableItem>(p.items)}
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
    impl(a.PresenceAvatarsApi, (p) => <PresenceAvatars people={objectList<PresencePerson>(p.people)} max={p.max} size={p.size} label={optionalText(p.label)} />),
  ];
}
