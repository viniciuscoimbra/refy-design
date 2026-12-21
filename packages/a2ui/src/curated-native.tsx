// As famílias da curadoria desenhadas com o @refy-design/mobile: o mesmo JSON de curated.ts, as
// mesmas regras de curated-web.tsx (valor ligado com `setX`, depois a `action`).
import type { ComponentType, ReactNode } from "react";
import { Image, View } from "react-native";
import type { ComponentApi } from "@a2ui/web_core";
import {
  BulkActionBar,
  Calendar,
  CompareSlider,
  Countdown,
  DiffView,
  EmojiPicker,
  FilterBar,
  Gantt,
  InlineEdit,
  Masonry,
  Mentions,
  NumberInput,
  OverflowList,
  PasswordInput,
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
} from "@refy-design/mobile";

import { createCuratedApis } from "./curated.js";
import type { BasicApis } from "./curated.js";
import { after, calendarDays, formatDay, numberOr, objectList, optionalText, parseDay, stringList, text, toggleReaction } from "./curated-data.js";
import type { Props, ReactionData } from "./curated-data.js";

type BuildChild = (id: string, basePath?: string) => ReactNode;
type Render = ComponentType<{ props: Props; buildChild: BuildChild }>;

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

/** As peças nativas da curadoria, no formato do catálogo nativo (API do A2UI + `render`). */
export function createCuratedNativeComponents(basic: BasicApis) {
  const a = createCuratedApis(basic);
  const impl = (api: ComponentApi, draw: (props: Props, buildChild: BuildChild) => ReactNode) => {
    const render: Render = ({ props, buildChild }) => <>{weighted(props, draw(props, buildChild))}</>;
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
  ];
}
