// Peças das famílias da curadoria (lotes 1 a 4 e 6) e de 12 famílias que já existiam na web e no
// celular (Stat, gráficos, Avatar, GeoAreaPicker, Rating, KeyValueList, EntityCard, ProgressBar, Table,
// DeliveryTracker, ImageGallery, InstallmentPicker) e o Ticket (lote 2 por indústria) no catálogo A2UI do Refy: só o contrato JSON, sem
// React e sem DOM. A web (catalog.tsx), o React Native (native.tsx) e o validador do servidor
// (definition.ts) leem as mesmas APIs, então o agente manda o mesmo JSON para os três.
//
// Os tipos comuns (DynamicString, Action, ChildList...) saem das peças do básico v1: assim cada prop
// carrega a mesma referência `common_types.json#/$defs/...` que o resto do catálogo, e o GenericBinder
// do web_core liga os valores ao modelo de dados e cria `setX` para os campos, como no TextField.
//
// Ficaram de fora as famílias que só funcionam com callback de código ou estado do app: PaymentCardInput
// (número de cartão não passa pelo modelo de dados do agente; no lugar, um Button com evento que o app
// trata e abre o campo dele, a ação "Pagar com cartão"), StoryViewer (tela cheia com tempo e
// mídia), BottomNav (ícone obrigatório por item e navegação do app), CommentThread (responder, editar
// e apagar pedem identidade e estado do app), VirtualList (renderItem e milhares de linhas) e
// ImageCropper (o resultado útil é o arquivo recortado, feito por código do app).
import { z } from "zod";
import type { ComponentApi } from "@a2ui/web_core";

/**
 * As peças do básico v1 de onde saem os tipos comuns. A web e o servidor passam as do índice do
 * catálogo; o React Native passa as do arquivo dos componentes (o índice usa `document`).
 */
export interface BasicApis {
  ButtonApi: ComponentApi;
  CheckBoxApi: ComponentApi;
  ChoicePickerApi: ComponentApi;
  RowApi: ComponentApi;
  SliderApi: ComponentApi;
  TextFieldApi: ComponentApi;
}

type Schema = z.ZodTypeAny;
// Pelo nome do tipo e não por `instanceof`: o zod do web_core pode ser outra cópia.
const unwrap = (schema: Schema): Schema => {
  let current = schema;
  while (current._def.typeName === "ZodOptional" || current._def.typeName === "ZodDefault") current = current._def.innerType;
  return current;
};
const shape = (api: ComponentApi) => (api.schema as unknown as z.AnyZodObject).shape as Record<string, Schema>;
/** Troca o texto depois do `|` sem perder a referência ao tipo comum. */
const ref = (schema: Schema, text: string) => {
  const head = (unwrap(schema).description ?? "").split("|")[0];
  return unwrap(schema).describe(`${head}|${text}`);
};

const weight = z.number().describe("Relative weight inside a Row or Column, like CSS flex-grow.");

function api<T extends z.ZodRawShape>(name: string, description: string, props: T): ComponentApi {
  return {
    name,
    schema: z
      .object({ ...props, weight: weight.optional() })
      .describe(description)
      .strict(),
  } as unknown as ComponentApi;
}

const size = z.enum(["sm", "md"]);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD.");
const localDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Use YYYY-MM-DDTHH:mm (local time).");

/** Monta as peças da curadoria com os tipos comuns do básico v1, na ordem dos lotes. */
export function createCuratedApis(basic: BasicApis) {
  const DynamicString = unwrap(shape(basic.TextFieldApi).label);
  const DynamicNumber = unwrap(shape(basic.SliderApi).value);
  const DynamicBoolean = unwrap(shape(basic.CheckBoxApi).value);
  const DynamicStringList = unwrap(shape(basic.ChoicePickerApi).value);
  const ActionRef = unwrap(shape(basic.ButtonApi).action);
  const ChildList = unwrap(shape(basic.RowApi).children);
  /** `{"@path": "/x"}`: o primeiro formato do DynamicString que não é literal. */
  const DataBinding = (DynamicString as z.ZodUnion<[Schema, Schema, Schema]>)._def.options[1];

  const str = (text: string) => ref(DynamicString, text);
  const num = (text: string) => ref(DynamicNumber, text);
  const bool = (text: string) => ref(DynamicBoolean, text);
  const list = (text: string) => ref(DynamicStringList, text);
  const action = (text: string) => ref(ActionRef, text);
  /** Lista de objetos literal ou ligada ao modelo (`{"@path"}`): a peça devolve a lista nova com `setX`. */
  const boundList = <T extends Schema>(item: T, text: string) => z.union([z.array(item), DataBinding]).describe(text);
  /** Objeto literal ou ligado ao modelo: como `boundList`, para valores que são um objeto (contagens, mapa). */
  const boundObject = <T extends Schema>(value: T, text: string) => z.union([value, DataBinding]).describe(text);

  // ── Lote 1 ────────────────────────────────────────────────────────────────────────────────────────

  const NumberInputApi = api("NumberInput", "Number field with - and + buttons, keyboard arrows and min/max limits (quantity, guests, nights).", {
    label: str("Field label."),
    value: num('The number. Bind it with {"@path"} so the person\'s change goes to the data model.').optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    step: z.number().positive().optional(),
    hint: str("Help text under the field.").optional(),
    size: size.optional(),
    disabled: bool("Turns the field off.").optional(),
  });

  // Quatro níveis, sem z.lazy: o JSON Schema do catálogo não aceita referência recursiva.
  const treeNode = (children?: Schema) =>
    z.object({ id: z.string(), label: z.string(), disabled: z.boolean().optional(), ...(children ? { children: z.array(children).optional() } : {}) }).strict();
  const TreeNodeSchema = treeNode(treeNode(treeNode(treeNode())));

  const TreeViewApi = api("TreeView", "Folders and files, categories or org charts as an expandable tree with keyboard navigation.", {
    label: str("Accessible name of the tree."),
    items: z.array(TreeNodeSchema).min(1).describe("Tree nodes: {id, label, children?, disabled?}, up to four levels."),
    selected: str('Id of the selected node. Bind it with {"@path"} to read the choice.').optional(),
    expanded: z.array(z.string()).optional().describe("Ids of the nodes that start open."),
    action: action("Sent after a node is selected; read the id from the bound path in the context.").optional(),
  });

  const BulkActionBarApi = api("BulkActionBar", "Bar shown when items are selected: how many, the actions for all of them and clear.", {
    count: num("How many items are selected. The bar hides at 0."),
    total: num("How many items exist, for 'Select all N'.").optional(),
    actions: z
      .array(
        z
          .object({ id: z.string(), label: z.string(), tone: z.enum(["neutral", "danger"]).optional(), disabled: z.boolean().optional(), action: ActionRef })
          .strict(),
      )
      .min(1)
      .describe("Actions for the selection; each one sends its own event."),
    clear: action("Sent by the clear (X) button."),
    selectAll: action("Sent by 'Select all'; needs total.").optional(),
    maxVisible: z.number().int().positive().optional(),
    placement: z.enum(["inline", "floating"]).optional(),
    label: str("Accessible name of the bar.").optional(),
  });

  const MasonryApi = api("Masonry", "Cards of different heights in columns, like Pinterest. The children are the cards.", {
    label: str("Accessible name of the grid."),
    children: ref(ChildList, "The cards, by id."),
    minColumnWidth: z.number().positive().optional(),
    maxColumns: z.number().int().positive().optional(),
    gap: z.enum(["sm", "md", "lg"]).optional(),
    hasMore: bool("Shows the 'load more' button.").optional(),
    loadMore: action("Sent by the 'load more' button.").optional(),
    loadMoreLabel: str("Text of the 'load more' button.").optional(),
  });

  // ── Lote 2 ────────────────────────────────────────────────────────────────────────────────────────

  const TruncateApi = api("Truncate", "Long text cut at N lines with 'show more' and 'show less'.", {
    text: str("The text."),
    lines: z.number().int().positive().optional(),
    moreLabel: str("Text of the 'show more' button.").optional(),
    lessLabel: str("Text of the 'show less' button.").optional(),
    fade: z.boolean().optional(),
  });

  const PasswordInputApi = api("PasswordInput", "Password field with show/hide and an optional strength meter. Do not send the value back to the agent.", {
    label: str("Field label."),
    value: str('The password. Bind it with {"@path"}.').optional(),
    hint: str("Help text under the field.").optional(),
    showStrength: z.boolean().optional(),
    autoComplete: z.enum(["current-password", "new-password"]).optional(),
    disabled: bool("Turns the field off.").optional(),
  });

  const TimePickerApi = api("TimePicker", "Time field (HH:mm) with a list of times at a fixed step.", {
    label: str("Field label."),
    value: str('Time as HH:mm (24 h). Bind it with {"@path"}.').optional(),
    step: z.number().int().positive().optional().describe("Minutes between the listed times."),
    min: z
      .string()
      .regex(/^\d{2}:\d{2}$/)
      .optional(),
    max: z
      .string()
      .regex(/^\d{2}:\d{2}$/)
      .optional(),
    hint: str("Help text under the field.").optional(),
    size: size.optional(),
    disabled: bool("Turns the field off.").optional(),
  });

  const TagsInputApi = api("TagsInput", "Field that turns typed words into removable tags (Enter or comma).", {
    label: str("Field label."),
    value: list('The tags. Bind it with {"@path"}.').optional(),
    placeholder: str("Placeholder text.").optional(),
    suggestions: z.array(z.string()).optional(),
    max: z.number().int().positive().optional(),
    allowDuplicates: z.boolean().optional(),
    hint: str("Help text under the field.").optional(),
    disabled: bool("Turns the field off.").optional(),
  });

  const QRCodeApi = api("QRCode", "QR code for a link, Pix code, ticket or Wi-Fi.", {
    value: str("What the code holds (link, text)."),
    label: str("What the code is for, read by screen readers."),
    size: z.number().int().positive().optional(),
    level: z.enum(["L", "M", "Q", "H"]).optional(),
    caption: str("Text under the code.").optional(),
  });

  const ReactionSchema = z
    .object({ emoji: z.string(), count: z.number().int().min(0), reacted: z.boolean().optional(), label: z.string().optional() })
    .strict();

  const ReactionsApi = api("Reactions", "Emoji reactions with counts, toggled by the person, like in Slack and GitHub.", {
    value: boundList(ReactionSchema, 'Reactions [{emoji, count, reacted?}]. Bind it with {"@path"}: toggling writes the new list there.'),
    options: z.array(z.string()).optional().describe("Emojis offered by the add button."),
    max: z.number().int().positive().optional(),
    label: str("Accessible name of the group.").optional(),
    size: size.optional(),
    disabled: bool("Turns the reactions off.").optional(),
    action: action("Sent after each toggle; read the bound list in the context.").optional(),
  });

  const MentionsApi = api("Mentions", "Text area that suggests people or tags after @ or #.", {
    label: str("Field label."),
    value: str('The text. Bind it with {"@path"}.').optional(),
    options: z.array(z.object({ id: z.string(), label: z.string(), description: z.string().optional() }).strict()).describe("Who or what can be mentioned."),
    trigger: z.union([z.string(), z.array(z.string())]).optional(),
    rows: z.number().int().positive().optional(),
    maxLength: z.number().int().positive().optional(),
    placeholder: str("Placeholder text.").optional(),
    hint: str("Help text under the field.").optional(),
    disabled: bool("Turns the field off.").optional(),
  });

  const CalendarApi = api("Calendar", "Month calendar to pick one day, with optional text per day (price, slots).", {
    value: str('Picked day as YYYY-MM-DD. Bind it with {"@path"}.').optional(),
    days: z
      .record(isoDate, z.object({ text: z.string(), label: z.string().optional(), tone: z.enum(["default", "positive", "muted"]).optional() }).strict())
      .optional()
      .describe('Content per day: {"2026-12-24": {"text": "R$ 320", "tone": "positive"}}.'),
    disabledDates: z.array(isoDate).optional().describe("Days that cannot be picked."),
    min: isoDate.optional(),
    max: isoDate.optional(),
    month: isoDate.optional().describe("A day of the month shown first."),
    numberOfMonths: z.union([z.literal(1), z.literal(2)]).optional(),
    weekStartsOn: z.union([z.literal(0), z.literal(1)]).optional(),
    action: action("Sent after a day is picked.").optional(),
  });

  const FilterBarApi = api("FilterBar", "Row of filter chips with the active count, 'clear' and the number of results.", {
    label: str("Accessible name of the bar."),
    filters: z.array(z.object({ id: z.string(), label: z.string(), value: z.string().optional(), disabled: z.boolean().optional() }).strict()).min(1),
    value: list('Ids of the active filters. Bind it with {"@path"}.').optional(),
    resultCount: num("How many results the filters give.").optional(),
    sticky: z.boolean().optional(),
    apply: action("Sent after each change and by 'apply'.").optional(),
    clear: action("Sent by 'clear', after the active filters are emptied.").optional(),
  });

  // ── Lote 3 ────────────────────────────────────────────────────────────────────────────────────────

  const CompareSliderApi = api("CompareSlider", "Before and after images with a handle to drag between them.", {
    beforeUrl: str("URL of the 'before' image."),
    afterUrl: str("URL of the 'after' image."),
    beforeDescription: str("Alt text of the 'before' image.").optional(),
    afterDescription: str("Alt text of the 'after' image.").optional(),
    beforeLabel: str("Tag on the 'before' side.").optional(),
    afterLabel: str("Tag on the 'after' side.").optional(),
    orientation: z.enum(["horizontal", "vertical"]).optional(),
    aspectRatio: z.number().positive().optional(),
    label: str("Accessible name of the handle.").optional(),
  });

  const VariantPickerApi = api("VariantPicker", "Product option picker (color swatches or sizes), with unavailable options marked.", {
    label: str("Name of the option (Color, Size)."),
    options: z
      .array(
        z
          .object({
            value: z.string(),
            label: z.string(),
            color: z.string().optional(),
            image: z.string().optional(),
            unavailable: z.boolean().optional(),
            hint: z.string().optional(),
          })
          .strict(),
      )
      .min(1),
    type: z.enum(["swatch", "text"]).optional(),
    value: str('Chosen option value. Bind it with {"@path"}.').optional(),
    size: size.optional(),
    disabled: bool("Turns the picker off.").optional(),
  });

  const CountdownApi = api("Countdown", "Time left until a date (offer, event, boarding).", {
    to: str("Target date and time, ISO 8601 (2026-12-24T18:00:00-03:00)."),
    format: z.enum(["dhms", "hms", "ms", "auto"]).optional(),
    variant: z.enum(["inline", "boxes"]).optional(),
    label: str("What is being counted.").optional(),
    completedLabel: str("Text when the time is up.").optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    tone: z.enum(["neutral", "success", "info", "warn", "danger"]).optional(),
    action: action("Sent once when the time is up.").optional(),
  });

  const uptimeStatus = z.enum(["operational", "degraded", "partial", "major", "maintenance", "nodata"]);

  const UptimeBarApi = api("UptimeBar", "Status page bar: one mark per day, colored by status.", {
    days: z.array(z.object({ date: isoDate, status: uptimeStatus, note: z.string().optional(), uptime: z.number().min(0).max(100).optional() }).strict()),
    range: z.number().int().positive().optional(),
    label: str("Name of the service.").optional(),
    status: uptimeStatus.optional(),
    uptime: z.number().min(0).max(100).optional(),
  });

  const GanttApi = api("Gantt", "Project timeline: tasks as bars over weeks or months, with groups, progress and milestones.", {
    items: z
      .array(
        z
          .object({
            id: z.string(),
            label: z.string(),
            start: isoDate,
            end: isoDate,
            group: z.string().optional(),
            progress: z.number().min(0).max(100).optional(),
            status: z.enum(["planned", "on-track", "at-risk", "late", "done"]).optional(),
            milestone: z.boolean().optional(),
            dependsOn: z.array(z.string()).optional(),
            owner: z.string().optional(),
          })
          .strict(),
      )
      .min(1),
    scale: z.enum(["week", "month", "quarter"]).optional(),
    range: z.object({ start: isoDate, end: isoDate }).strict().optional(),
    today: isoDate.optional(),
    label: str("Accessible name of the timeline.").optional(),
    selected: str('Id of the clicked task. Bind it with {"@path"}.').optional(),
    action: action("Sent when a task is clicked.").optional(),
  });

  const DiffViewApi = api("DiffView", "Differences between two texts, line by line, unified or side by side.", {
    oldText: str("The text before."),
    newText: str("The text after."),
    filename: str("Name shown on top.").optional(),
    mode: z.enum(["unified", "split"]).optional(),
    context: z.number().int().min(0).optional(),
    wordDiff: z.boolean().optional(),
    lineNumbers: z.boolean().optional(),
    label: str("Accessible name.").optional(),
  });

  const SeatSchema = z
    .object({
      id: z.string(),
      label: z.string(),
      category: z.string().optional(),
      status: z.enum(["available", "occupied", "blocked"]).optional(),
      price: z.number().optional(),
    })
    .strict();

  const SeatMapApi = api("SeatMap", "Seat picker for a plane or cinema, with categories, prices and occupied seats.", {
    rows: z
      .array(z.object({ label: z.string(), seats: z.array(SeatSchema.nullable()) }).strict())
      .min(1)
      .describe("Rows; null in seats is an aisle."),
    categories: z
      .array(
        z
          .object({ id: z.string(), label: z.string(), price: z.number().optional(), tone: z.enum(["neutral", "primary", "info", "good", "weak"]).optional() })
          .strict(),
      )
      .optional(),
    variant: z.enum(["plane", "cinema"]).optional(),
    value: list('Ids of the chosen seats. Bind it with {"@path"}.').optional(),
    max: z.number().int().positive().optional(),
    label: str("Accessible name of the map.").optional(),
  });

  // ── Lote 4 ────────────────────────────────────────────────────────────────────────────────────────

  const InlineEditApi = api("InlineEdit", "Text that turns into a field on click; Enter saves, Esc undoes.", {
    label: str("What is being edited, read by screen readers."),
    value: str('The text. Bind it with {"@path"}: confirming writes there.'),
    placeholder: str("Text shown when empty.").optional(),
    multiline: z.boolean().optional(),
    maxLength: z.number().int().positive().optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    disabled: bool("Turns editing off.").optional(),
    action: action("Sent after the new text is confirmed.").optional(),
  });

  const SortableItemSchema = z.object({ id: z.string(), label: z.string(), description: z.string().optional(), disabled: z.boolean().optional() }).strict();

  const SortableListApi = api("SortableList", "List reordered by dragging or with the keyboard (priorities, playlist).", {
    label: str("Accessible name of the list."),
    items: boundList(SortableItemSchema, 'Items [{id, label, description?}]. Bind it with {"@path"}: each move writes the new order there.'),
    orientation: z.enum(["vertical", "horizontal"]).optional(),
    disabled: bool("Turns reordering off.").optional(),
    action: action("Sent after each move.").optional(),
  });

  const EmojiPickerApi = api("EmojiPicker", "Emoji grid with search, categories, recent ones and skin tone.", {
    value: str('Chosen emoji. Bind it with {"@path"}.').optional(),
    label: str("Accessible name.").optional(),
    columns: z.number().int().positive().optional(),
    skinTones: z.boolean().optional(),
    action: action("Sent after an emoji is chosen.").optional(),
  });

  const OverflowListApi = api("OverflowList", "Row of items where what does not fit becomes a '+N' menu.", {
    items: z.array(z.object({ id: z.string(), label: z.string(), disabled: z.boolean().optional() }).strict()).min(1),
    value: str('Id of the chosen item. Bind it with {"@path"}.').optional(),
    collapseFrom: z.enum(["start", "end"]).optional(),
    minVisible: z.number().int().min(0).optional(),
    maxVisible: z.number().int().positive().optional(),
    label: str("Accessible name of the row.").optional(),
    action: action("Sent after an item is chosen.").optional(),
  });


  // ── Lote 6 ────────────────────────────────────────────────────────────────────────────────────────

  const weekTone = z.enum(["primary", "info", "good", "warning", "critical", "neutral"]);
  const WeekEventSchema = z
    .object({
      id: z.string(),
      title: z.string(),
      start: localDateTime.describe("Local start, YYYY-MM-DDTHH:mm."),
      end: localDateTime.describe("Local end, YYYY-MM-DDTHH:mm."),
      tone: weekTone.optional(),
      detail: z.string().optional(),
      locked: z.boolean().optional(),
    })
    .strict();

  const WeekCalendarApi = api("WeekCalendar", "Week grid of hours with events placed by time; the person drags or uses the keyboard to move and resize them.", {
    events: boundList(WeekEventSchema, 'Events [{id, title, start, end, tone?, detail?, locked?}], dates as local YYYY-MM-DDTHH:mm. Bind it with {"@path"}: a move writes the new list there.'),
    weekStart: isoDate.optional().describe("First day shown, YYYY-MM-DD."),
    dayCount: z.number().int().min(1).max(7).optional(),
    startHour: z.number().int().min(0).max(23).optional(),
    endHour: z.number().int().min(1).max(24).optional(),
    step: z.number().int().positive().optional().describe("Minutes of each move or resize step."),
    now: localDateTime.optional().describe('Time of the "now" line, YYYY-MM-DDTHH:mm. Default the device clock.'),
    showNow: z.boolean().optional().describe('false hides the "now" line.'),
    selected: str('Id of the event clicked or moved last. Bind it with {"@path"}.').optional(),
    slot: str('Start (YYYY-MM-DDTHH:mm) of the empty time the person clicked. Bind it with {"@path"}; empty cells react only with slot or slotSelect.').optional(),
    label: str("Accessible name of the calendar.").optional(),
    action: action("Sent after an event is moved or resized; the bound events already have the new times.").optional(),
    select: action("Sent after an event is clicked without moving it.").optional(),
    slotSelect: action("Sent after an empty time is clicked.").optional(),
  });

  const guestCategoryId = z.enum(["adults", "children", "infants", "pets"]);
  const GuestCountsSchema = z
    .object({ adults: z.number().int().min(0).optional(), children: z.number().int().min(0).optional(), infants: z.number().int().min(0).optional(), pets: z.number().int().min(0).optional() })
    .strict();

  const GuestPickerApi = api("GuestPicker", "Guests button that opens one counter per kind (adults, children, infants, pets), as in vacation rental sites.", {
    label: str("Name above the button.").optional(),
    value: boundObject(GuestCountsSchema, 'Counts {adults?, children?, infants?, pets?}. Bind it with {"@path"}: each change writes the new counts there.').optional(),
    categories: z
      .array(
        z.union([
          guestCategoryId,
          z
            .object({
              id: guestCategoryId,
              label: z.string().optional(),
              description: z.string().optional(),
              min: z.number().int().min(0).optional(),
              max: z.number().int().min(0).optional(),
              countsTowardTotal: z.boolean().optional(),
            })
            .strict(),
        ]),
      )
      .optional()
      .describe('Rows in order: ids ("adults") or {id, label?, description?, min?, max?, countsTowardTotal?}.'),
    maxTotal: z.number().int().positive().optional(),
    requireAdult: z.boolean().optional(),
    disabled: bool("Turns the button off.").optional(),
    action: action("Sent after each change; read the bound counts in the context.").optional(),
  });

  const gridCell = z.union([z.string(), z.number(), z.boolean(), z.null()]);
  const DataGridColumnSchema = z
    .object({
      key: z.string(),
      header: z.string(),
      type: z.enum(["text", "number", "select", "checkbox", "date"]).optional(),
      options: z.array(z.object({ value: z.string(), label: z.string() }).strict()).optional(),
      width: z.number().positive().optional(),
      readOnly: z.boolean().optional(),
      required: z.boolean().optional(),
      format: z
        .object({
          style: z.enum(["decimal", "currency", "percent"]).optional(),
          currency: z
            .string()
            .regex(/^[A-Z]{3}$/)
            .optional(),
          minimumFractionDigits: z.number().int().min(0).max(20).optional(),
          maximumFractionDigits: z.number().int().min(0).max(20).optional(),
        })
        .strict()
        .optional()
        .describe('Number format of a number column, e.g. {"style": "currency", "currency": "BRL"}.'),
    })
    .strict();

  const DataGridApi = api("DataGrid", "Table edited cell by cell with spreadsheet keys (arrows, Enter, paste, Delete).", {
    label: str("Accessible name of the grid."),
    columns: z.array(DataGridColumnSchema).min(1).describe("Columns: {key, header, type?, options?, width?, readOnly?, required?, format?}."),
    rows: boundList(z.record(z.string(), gridCell), 'Rows as objects keyed by column key. Bind it with {"@path"}: each edit, paste or clear writes the new rows there.'),
    rowKey: z.string().optional().describe('Key that holds the stable id of each row. Default "id"; without it, the row position.'),
    readOnly: z.boolean().optional(),
    stickyFirstColumn: z.boolean().optional(),
    maxHeight: z.number().positive().optional(),
    action: action("Sent after each edit, paste or clear; read the bound rows in the context.").optional(),
  });

  const PropertyOptionSchema = z
    .object({
      value: z.string(),
      label: z.string(),
      tone: z.enum(["good", "ok", "warn", "critical", "info", "neutral"]).optional(),
      level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
      avatarSrc: z.string().optional(),
      initials: z.string().optional(),
      keywords: z.string().optional(),
      shortcut: z.string().optional(),
    })
    .strict();

  const PropertyPickerApi = api("PropertyPicker", "Row of compact properties (status, priority, assignee, date, labels), each a button with a searchable menu.", {
    properties: z
      .array(
        z
          .object({
            id: z.string(),
            type: z.enum(["status", "priority", "assignee", "date", "label"]),
            label: z.string(),
            options: z.array(PropertyOptionSchema).optional(),
            placeholder: z.string().optional(),
            shortcut: z.string().optional(),
            disabled: z.boolean().optional(),
          })
          .strict(),
      )
      .min(1)
      .describe("Properties: {id, type, label, options?, placeholder?, shortcut?, disabled?}."),
    value: boundObject(
      z.record(z.string(), z.union([z.string(), z.array(z.string()), z.null()])),
      'Values by property id: an option value, a list for label, YYYY-MM-DD for date, or null. Bind it with {"@path"}: each change writes there.',
    ).optional(),
    layout: z.enum(["horizontal", "vertical"]).optional(),
    label: str("Accessible name of the group.").optional(),
    disabled: bool("Turns every property off.").optional(),
    action: action("Sent after each change; read the bound values in the context.").optional(),
  });

  const logLevel = z.enum(["debug", "info", "warn", "error"]);

  const LogViewerApi = api("LogViewer", "Build or server log with level per line, search, level filter, follow the end and foldable steps.", {
    label: str("Name of the log for screen readers."),
    lines: list('Lines as plain text; the level is read from the start of each one. Bind it with {"@path"} to append lines with updateDataModel.').optional(),
    entries: boundList(
      z.object({ text: z.string(), level: logLevel.optional(), time: z.string().optional().describe("ISO 8601."), group: z.string().optional() }).strict(),
      'Lines with level, time and group. Takes the place of lines. Can be bound with {"@path"}.',
    ).optional(),
    groups: z.array(z.object({ id: z.string(), title: z.string(), defaultOpen: z.boolean().optional(), meta: z.string().optional() }).strict()).optional(),
    streaming: bool("New lines are still arriving: shows a live marker and follows the end.").optional(),
    defaultLevels: z.array(logLevel).optional().describe("Levels shown at first. Default all four."),
    height: z.number().int().positive().optional(),
    showTimestamps: z.boolean().optional(),
    defaultWrap: z.boolean().optional(),
    searchable: z.boolean().optional(),
    emptyText: str("Shown while there are no lines.").optional(),
  });

  const KeyValueEditorApi = api("KeyValueEditor", "Environment variables editor: key/value rows, validated keys, hidden values, paste a whole .env.", {
    label: str("Name of the list."),
    value: boundList(z.object({ key: z.string(), value: z.string(), secret: z.boolean().optional() }).strict(), 'Variables [{key, value, secret?}]. Bind it with {"@path"}: every change writes the list there.'),
    maskValues: z.boolean().optional(),
    allowAdd: z.boolean().optional(),
    allowRemove: z.boolean().optional(),
    allowPaste: z.boolean().optional(),
    allowExport: z.boolean().optional(),
    keyPattern: z.string().optional().describe("Regular expression a key must match. Default letters, digits and _, not starting with a digit."),
    readOnly: bool("Every field read only.").optional(),
  });

  const PresenceAvatarsApi = api("PresenceAvatars", "Who is viewing now: a stack of avatars with status, the rest in a '+N' list.", {
    people: boundList(
      z.object({ id: z.string(), name: z.string(), avatar: z.string().optional(), status: z.enum(["active", "away"]).optional() }).strict(),
      'People [{id, name, avatar?, status?}]; the id picks the color. Bind it with {"@path"} to update who is there.',
    ),
    max: z.number().int().positive().optional(),
    size: z.enum(["xs", "sm", "md", "lg", "xl"]).optional(),
    label: str("Accessible name of the group.").optional(),
  });

  // ── Peças que já existiam no Refy (web e celular) e entram no catálogo ──────────────────────────────
  // Função e nó React do componente viram dado: formatY/formatValue viram um formato do Intl, a célula
  // da Table vira coluna com chave e formato, o slot vira id de outra peça e o clique vira `action`.

  const Child = unwrap(shape(basic.ButtonApi).child);
  const child = (text: string) => ref(Child, text);
  const NumberFormatSchema = z
    .object({
      style: z.enum(["decimal", "currency", "percent", "unit"]).optional(),
      currency: z
        .string()
        .regex(/^[A-Z]{3}$/)
        .optional(),
      unit: z.string().optional().describe('Unit for style "unit", as Intl names it: "kilometer", "megabyte".'),
      notation: z.enum(["standard", "compact"]).optional(),
      minimumFractionDigits: z.number().int().min(0).max(20).optional(),
      maximumFractionDigits: z.number().int().min(0).max(20).optional(),
    })
    .strict()
    .describe('Number format, as Intl.NumberFormat takes it: {"style": "currency", "currency": "BRL"}. In the device language.');
  const chartTone = z.enum(["primary", "info", "warn", "critical"]);
  const numbers = (text: string) => boundList(z.number(), text);

  const StatApi = api("Stat", "A key number with its label, unit, short note and change (revenue, balance, usage).", {
    label: str("Label above the number."),
    value: str('The number as it should read, already formatted: "R$ 3.700" or "60 req/min".'),
    unit: str('Smaller suffix after the value: "credits", "/ 2,500".').optional(),
    description: str("Secondary line under the value.").optional(),
    delta: z
      .object({ value: z.string(), trend: z.enum(["up", "down"]), sentiment: z.enum(["positive", "negative", "neutral"]).optional() })
      .strict()
      .optional()
      .describe('Change with arrow: {"value": "+12%", "trend": "up"}. Use sentiment "negative" when going up is bad (cost).'),
    chart: child("Id of a small chart under the number, usually a Sparkline.").optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
  });

  const lineChartProps = {
    title: str("Chart title, also its accessible name."),
    showTitle: z.boolean().optional(),
    data: numbers('One series of values. Bind it with {"@path"} to update the chart.').optional(),
    series: boundList(
      z.object({ name: z.string(), data: z.array(z.number()), tone: chartTone.optional() }).strict(),
      "Several named series [{name, data, tone?}]; use instead of data.",
    ).optional(),
    xLabels: z.array(z.string()).optional().describe("Labels of the x axis, one per value."),
    pointLabels: z.array(z.string()).optional().describe("What a screen reader says for each point."),
    yTitle: z.string().optional(),
    xTitle: z.string().optional(),
    format: NumberFormatSchema.optional(),
    max: z.number().optional(),
    showLegend: z.boolean().optional(),
    stacked: z.boolean().optional(),
    curve: z.enum(["smooth", "linear", "step"]).optional(),
    label: str("Summary read by screen readers: what the chart shows and its trend."),
  };

  const LineChartApi = api("LineChart", "Values over time as a line, one or several series.", {
    ...lineChartProps,
    area: z.boolean().optional().describe("Fills the area under the line."),
  });

  const AreaChartApi = api("AreaChart", "Values over time as a filled area; stacked shows the parts of a total.", lineChartProps);

  const BarChartApi = api("BarChart", "Compare values across categories as horizontal bars.", {
    title: str("Chart title, also its accessible name."),
    showTitle: z.boolean().optional(),
    items: boundList(z.object({ label: z.string(), value: z.number(), tone: chartTone.optional() }).strict(), "Bars [{label, value, tone?}]."),
    format: NumberFormatSchema.optional(),
    valueTitle: z.string().optional(),
    label: str("Summary read by screen readers."),
  });

  const DonutChartApi = api("DonutChart", "Share of a total as a ring: one value from 0 to 100 or several segments.", {
    value: num("Percentage from 0 to 100, when there is one value.").optional(),
    segments: boundList(
      z.object({ value: z.number(), tone: z.enum(["primary", "info", "warn", "critical", "muted"]).optional(), label: z.string().optional() }).strict(),
      "Segments [{value, tone?, label?}]; use instead of value.",
    ).optional(),
    centerLabel: z.string().optional(),
    caption: z.string().optional(),
    showLegend: z.boolean().optional(),
    format: NumberFormatSchema.optional(),
    size: z.number().positive().optional(),
    label: str("Summary read by screen readers."),
  });

  const SparklineApi = api("Sparkline", "Tiny trend line without axes, next to a number.", {
    data: numbers('The values. Bind it with {"@path"} to update.'),
    tone: z.enum(["good", "bad"]).optional(),
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
    label: str('What the trend means, read by screen readers: "Sales up 12% this week".'),
  });

  const AvatarApi = api("Avatar", "Photo or initials of a person, or the logo of a workspace.", {
    initials: str("One or two letters, used when there is no photo.").optional(),
    src: str("Photo URL; it wins over the initials.").optional(),
    alt: str("Name of the person, read by screen readers.").optional(),
    size: z.enum(["xs", "sm", "md", "lg", "xl"]).optional(),
    shape: z.enum(["circle", "square"]).optional().describe("circle for a person, square for a workspace or logo."),
    seed: z.string().optional().describe("Text that always gives the same background, such as the name."),
  });

  const GeoAreaPickerApi = api("GeoAreaPicker", "Pick an area around a place: a radius and the neighborhoods inside it.", {
    neighborhoods: z
      .array(z.object({ id: z.string(), label: z.string(), distance: z.number().min(0) }).strict())
      .min(1)
      .describe("Neighborhoods [{id, label, distance}], distance in km from the base."),
    baseId: z.string().describe("Id of the base neighborhood, always included."),
    radius: num('Radius in km. Bind it with {"@path"} so the change goes to the data model.').optional(),
    minRadius: z.number().positive().optional(),
    maxRadius: z.number().positive().optional(),
    radiusStep: z.number().positive().optional(),
    includedIds: list('Ids of the included neighborhoods. Bind it with {"@path"}.').optional(),
    map: child("Id of the map picture, usually an Image the app drew. Without it there is no map.").optional(),
    mapLabel: z.string().optional(),
    error: str("Error message under the picker.").optional(),
    action: action("Sent after the radius or the neighborhoods change.").optional(),
  });

  const RatingApi = api("Rating", "Stars from 0 to max: show a score, or let the person rate.", {
    label: str('Accessible name: "Restaurant rating", "Your rating".'),
    value: num('The rating. Read-only accepts 4.5; picking uses whole stars. Bind it with {"@path"} to read the choice.').optional(),
    max: z.number().int().positive().optional(),
    readOnly: z.boolean().optional(),
    count: z.number().int().min(0).optional().describe("Number of reviews, shown alongside."),
    showValue: z.boolean().optional(),
    showLabel: z.boolean().optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    disabled: bool("Turns picking off.").optional(),
    action: action("Sent after the person picks a rating.").optional(),
  });

  const KeyValueListApi = api("KeyValueList", "Label and value pairs: order summary, receipt, details of a record.", {
    items: boundList(
      z.object({ id: z.string().optional(), label: z.string(), value: z.string(), hint: z.string().optional() }).strict(),
      "Pairs [{label, value, hint?, id?}].",
    ),
    layout: z.enum(["rows", "columns"]).optional(),
    dividers: z.boolean().optional(),
    title: str("Heading above the pairs, which also names the list.").optional(),
  });

  const EntityCardApi = api("EntityCard", "Card of a product, place, person or listing: photo, title, price, rating and actions.", {
    title: str("Name of the item."),
    subtitle: str("Line under the title.").optional(),
    category: str("Small label above the title.").optional(),
    description: str("Short description.").optional(),
    image: str("Photo URL.").optional(),
    imageAlt: str("Alternative text of the photo; empty when decorative.").optional(),
    price: str('Price as it should read: "R$ 89".').optional(),
    meta: str('Short line of details: "2 bedrooms · 60 m²".').optional(),
    badge: z.string().optional(),
    badgeTone: z.enum(["success", "info", "warn", "danger", "neutral"]).optional(),
    rating: z.object({ value: z.number().min(0).max(5), count: z.number().int().min(0).optional() }).strict().optional(),
    actions: z
      .array(z.object({ label: z.string(), action: ActionRef }).strict())
      .max(3)
      .optional()
      .describe("Up to three actions; the first is the main one. Each sends its own event (a link is an event the app opens)."),
    layout: z.enum(["vertical", "horizontal"]).optional(),
  });

  const ProgressBarApi = api("ProgressBar", "Progress from 0 to 100, or loading without a known end.", {
    value: num("From 0 to 100. Ignored when indeterminate.").optional(),
    tone: z.enum(["primary", "neutral", "warn", "critical"]).optional(),
    size: z.enum(["sm", "md"]).optional(),
    indeterminate: z.boolean().optional(),
    label: str('What is progressing, read by screen readers: "Upload".').optional(),
  });

  const referenceStatus = z.enum(["criticalLow", "low", "normal", "high", "criticalHigh"]);
  const ReferenceRangeApi = api("ReferenceRange", "Lab result against its reference range: bar with the normal range, the value, a status badge in words and the range written out.", {
    label: str('Name of the test: "Fasting glucose".'),
    value: num("The result."),
    unit: str('Unit after the numbers: "mg/dL".').optional(),
    low: z.number().describe("Lowest normal value (inclusive)."),
    high: z.number().describe("Highest normal value (inclusive)."),
    criticalLow: z.number().optional().describe('At or below this the status is "criticalLow".'),
    criticalHigh: z.number().optional().describe('At or above this the status is "criticalHigh".'),
    min: z.number().optional().describe("Start of the bar. Default: one normal range below low."),
    max: z.number().optional().describe("End of the bar. Default: one normal range above high."),
    status: referenceStatus.optional().describe("Forces the status when the lab already flagged it. Default: from the limits."),
    formatOptions: NumberFormatSchema.optional(),
  });

  const tableCell = z.union([z.string(), z.number(), z.boolean(), z.null()]);
  const TableApi = api("Table", "Read-only data table with search, column filters, sorting and pages.", {
    caption: str("Accessible name of the table.").optional(),
    columns: z
      .array(
        z
          .object({
            key: z.string(),
            header: z.string(),
            align: z.enum(["left", "right", "num"]).optional(),
            sortable: z.boolean().optional(),
            filterable: z.boolean().optional(),
            format: NumberFormatSchema.optional(),
          })
          .strict(),
      )
      .min(1)
      .describe("Columns [{key, header, align?, sortable?, filterable?, format?}]; the cell shows row[key], numbers in format."),
    rows: boundList(z.record(z.string(), tableCell), "Rows as objects keyed by column key."),
    rowKey: z.string().optional().describe('Field with the row id. Default "id"; without it, the position.'),
    selected: str('Id of the clicked row. Bind it with {"@path"} to read it.').optional(),
    action: action("Sent after a row is clicked; the rows become buttons.").optional(),
    searchable: z.boolean().optional(),
    searchPlaceholder: z.string().optional(),
    empty: str("Shown when there are no rows.").optional(),
    loading: bool("Shows skeleton rows.").optional(),
    error: str("Error message instead of the rows.").optional(),
    pageSize: z.number().int().positive().optional().describe("Rows per page; without it, no pages."),
  });

  const coordinate = z.tuple([z.number(), z.number()]).describe("[longitude, latitude] in degrees.");
  const DeliveryTrackerApi = api("DeliveryTracker", "Delivery tracking: stages with times, arrival window and an optional map.", {
    stages: z
      .array(z.object({ id: z.string(), label: z.string().optional(), time: z.string().optional() }).strict())
      .min(1)
      .describe('Stages in order [{id, label?, time?}]; time is ISO 8601. Ids placed, preparing, out-for-delivery, arriving and delivered get a ready label.'),
    current: str("Id of the stage the delivery is in now."),
    status: z.enum(["active", "delayed", "cancelled", "delivered"]).optional(),
    eta: z.object({ from: z.string(), to: z.string() }).strict().optional().describe("Arrival window, ISO 8601."),
    note: str("Short reason under the headline, such as why it is late.").optional(),
    map: z
      .object({
        destination: coordinate,
        courier: coordinate.optional(),
        route: z.array(coordinate).optional(),
        destinationLabel: z.string().optional(),
        courierLabel: z.string().optional(),
      })
      .strict()
      .optional()
      .describe("Map data; the component fetches nothing."),
    marker: str('Marker the person pressed, "courier" or "destination". Bind it with {"@path"}.').optional(),
    action: action("Sent after a map marker is pressed.").optional(),
    label: str("Accessible name of the tracker.").optional(),
    locale: z.string().optional(),
    timeZone: z.string().optional().describe('IANA zone of the hours: "America/Sao_Paulo".'),
  });

  const ImageGalleryApi = api("ImageGallery", "Photos in a grid that open full screen with previous and next.", {
    images: boundList(z.object({ src: z.string(), alt: z.string(), caption: z.string().optional() }).strict(), "Photos [{src, alt, caption?}]; alt is required."),
    label: str("Accessible name of the gallery."),
    columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
    aspectRatio: z.number().positive().optional(),
    viewer: z.boolean().optional(),
    layout: z.enum(["grid", "featured"]).optional(),
  });

  const InstallmentPickerApi = api("InstallmentPicker", 'Pick how many installments to split a price into: "12x de R$ 41,58 sem juros".', {
    label: str("Name of the group.").optional(),
    options: z
      .array(
        z
          .object({
            count: z.number().int().positive(),
            amount: z.number().min(0),
            firstAmount: z.number().min(0).optional(),
            total: z.number().min(0).optional(),
            rate: z.number().min(0).optional(),
            disabled: z.boolean().optional(),
          })
          .strict(),
      )
      .optional()
      .describe("Ready options from the payment provider [{count, amount, ...}]; when given, amount and the rates are ignored."),
    amount: z.number().min(0).optional().describe("Amount to split, in currency units (41.58, not cents)."),
    monthlyRate: z.number().min(0).optional(),
    maxInstallments: z.number().int().positive().optional(),
    interestFreeUpTo: z.number().int().positive().optional(),
    minInstallmentAmount: z.number().min(0).optional(),
    currency: z
      .string()
      .regex(/^[A-Z]{3}$/)
      .optional(),
    value: num('Chosen number of installments. Bind it with {"@path"} to read the choice.').optional(),
    variant: z.enum(["list", "compact"]).optional(),
    disabled: bool("Turns the whole group off.").optional(),
    action: action("Sent after the person picks an option.").optional(),
  });

  // ── Lote 2 por indústria (viagem) ──────────────────────────────────────────────────────────────────

  const instant = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/, "Use ISO 8601 with offset or Z: 2027-03-14T08:00:00-03:00.");
  const ticketPlace = z
    .object({ code: z.string(), city: z.string().optional(), timeZone: z.string().optional().describe('IANA zone of the place: "America/Sao_Paulo".') })
    .strict();
  const TicketApi = api("Ticket", "Boarding pass, event ticket or bus ticket: route with each time in the zone of its place, fields, a changed time beside the original, status and the code to scan.", {
    header: z.object({ name: z.string(), logo: z.string().optional().describe("Logo URL; decorative.") }).strict().optional(),
    from: ticketPlace.optional().describe("Where it starts {code, city?, timeZone?}. Leave out for an event."),
    to: ticketPlace.optional(),
    title: str('Main line: "Flight VL 482", the event name, the bus line.').optional(),
    fields: z
      .array(z.object({ label: z.string(), value: z.union([z.string(), z.number(), z.null()]).optional(), emphasis: z.boolean().optional() }).strict())
      .optional()
      .describe('[{label, value?, emphasis?}]. The value without the word of the label: "12", not "Gate 12". Empty values hide.'),
    times: z
      .array(z.object({ label: z.string(), scheduled: instant, current: instant.optional(), place: z.enum(["from", "to"]).optional() }).strict())
      .optional()
      .describe('[{label, scheduled, current?, place?}]. current is the new time when it changed; place "to" uses the destination zone (arrival).'),
    badges: z
      .array(z.object({ label: z.string(), tone: z.enum(["success", "info", "warn", "danger", "neutral"]).optional(), assistance: z.boolean().optional() }).strict())
      .optional()
      .describe("Tags; assistance (wheelchair, help to board) go last."),
    code: z
      .object({
        type: z.enum(["qr", "aztec", "pdf417", "code128"]),
        value: z.string(),
        alternateText: z.string().optional().describe("Text under the code, such as the booking reference."),
        src: z.string().optional().describe("Image URL of the code for types other than qr."),
        label: z.string().optional(),
      })
      .strict()
      .optional(),
    status: z.enum(["onTime", "delayed", "gateChanged", "boarding", "cancelled"]).optional(),
    actions: z
      .array(z.object({ label: z.string(), action: ActionRef }).strict())
      .optional()
      .describe("Actions under the ticket; the first is the main one. Each sends its own event (add to wallet is an event the app handles)."),
    variant: z.enum(["full", "row"]).optional().describe('"row" is one line for a list of trips.'),
    label: str("Accessible name of the ticket.").optional(),
    locale: z.string().optional(),
    timeZone: z.string().optional().describe("Zone for times without a place zone, such as an event."),
  });

  // ── Lote 3 por indústria ─────────────────────────────────────────────────────

  const DrawerApi = api("Drawer", "Panel over the screen: from the bottom (default), the side or full screen. From the bottom it can stop at heights, such as the ride options over a map that the person pulls up to see all of them.", {
    open: bool('Shows the panel. Bind it with {"@path"} so closing it writes false to the model.'),
    title: str("Title in the panel header.").optional(),
    children: ref(ChildList, "The content, by id."),
    side: z.enum(["bottom", "left", "right", "full"]).optional(),
    modal: z.boolean().optional().describe("false keeps the screen behind usable, such as the map behind the ride options."),
    detents: z
      .array(z.enum(["peek", "medium", "large"]))
      .optional()
      .describe('Heights of the bottom panel, smallest first: "peek" shows a summary, "medium" half the screen, "large" almost all of it. With more than one, a handle switches height.'),
    detent: str('Current height, one of detents. Bind it with {"@path"} to read the height the person chose.').optional(),
    dismissible: z.boolean().optional().describe("false: dragging below the smallest height keeps the panel open."),
    close: action("Sent when the person closes the panel.").optional(),
  });

  // ── A2UI 2ª leva: as famílias que os templates mais usam ────────────────────────────────────────

  /** Lista em que `key` não repete: aba, seção ou pergunta com o mesmo id dividia a seleção. */
  const unique = <T extends z.ZodTypeAny>(list: z.ZodArray<T>, key: string) =>
    list.refine((items) => new Set(items.map((item: Record<string, unknown>) => item[key])).size === items.length, { message: `Each ${key} must be unique.` });

  const badgeTone = z.enum(["success", "info", "warn", "danger", "neutral"]);

  const BadgeApi = api("Badge", "Short status or category label (Paid, New, 3 left). Not a button: put actions in a Button.", {
    text: str("The label, a word or two."),
    tone: badgeTone.optional().describe("success, info, warn, danger or neutral (default)."),
    dot: bool("Adds a colored dot before the text, for a live status.").optional(),
  });

  const CalloutApi = api("Callout", "Notice inside the content: information, success, warning or error, with an optional action.", {
    tone: z.enum(["info", "note", "success", "warn", "danger", "upsell"]).optional().describe("info (default), note, success, warn, danger or upsell."),
    title: str("Title in bold.").optional(),
    text: str("The message.").optional(),
    action: child("Id of a Button shown under the message.").optional(),
    dismissible: bool("Shows the close (X) button; the notice hides itself.").optional(),
    dismiss: action("Sent when the person closes the notice.").optional(),
    dismissLabel: str("Accessible name of the close button.").optional(),
  });

  const EmptyStateApi = api("EmptyState", "What to show when a list or search has nothing yet: title, message and the next step.", {
    title: str("What is empty, in a short sentence."),
    message: str("Why it is empty or what to do.").optional(),
    action: child("Id of a Button with the next step.").optional(),
    bordered: z.boolean().optional().describe("Dashed frame around it (default true)."),
    titleAs: z.enum(["h2", "h3", "h4"]).optional().describe("Heading level of the title, to fit the page outline."),
  });

  const PageHeaderApi = api("PageHeader", "Top of a screen: the screen's single main title, with eyebrow, lead and actions. Use it once per surface.", {
    title: str("The main title of the screen."),
    eyebrow: str("Small line above the title: section or context.").optional(),
    lead: str("One or two sentences under the title.").optional(),
    actions: ref(ChildList, "Ids of the Buttons shown next to the title.").optional(),
  });

  const SegmentedApi = api("Segmented", "Pick one of two to five options in a pill (view, period, mode). For more options, use ChoicePicker.", {
    label: str("Accessible name of the group.").optional(),
    options: unique(z.array(z.object({ value: z.string(), label: z.string(), disabled: z.boolean().optional() }).strict()).min(2), "value").describe(
      "Options [{value, label, disabled?}], each value once.",
    ),
    value: str('Value of the selected option. Bind it with {"@path"} so the choice goes to the data model.').optional(),
    disabled: bool("Turns the whole group off.").optional(),
    block: z.boolean().optional().describe("Fills the width of the container."),
    action: action("Sent right after the choice; read the value from the bound path in the context.").optional(),
  });

  const TabsApi = api("Tabs", "Sections of the same screen behind tabs; each tab shows one child.", {
    children: ref(ChildList, "One piece per tab, in the same order as items; the open tab shows its piece.").optional(),
    items: unique(
      z
        .array(
          z
            .object({
              id: z.string(),
              label: z.string(),
              badge: z.union([z.string(), z.number()]).optional(),
              status: z.enum(["complete", "warning"]).optional(),
              disabled: z.boolean().optional(),
            })
            .strict(),
        )
        .min(1),
      "id",
    ).describe("Tabs [{id, label, badge?, status?, disabled?}], each id once; the piece of each tab comes from children, by position."),
    value: str('Id of the open tab. Bind it with {"@path"} to read or change it.').optional(),
    variant: z.enum(["underline", "pill"]).optional(),
    action: action("Sent right after the tab changes.").optional(),
  });

  const AccordionApi = api("Accordion", "Sections that open and close (FAQ, details, filters); each section shows one child.", {
    children: ref(ChildList, "One piece per section, in the same order as items."),
    items: unique(z.array(z.object({ id: z.string(), title: z.string(), disabled: z.boolean().optional() }).strict()).min(1), "id").describe(
      "Sections [{id, title, disabled?}], each id once; the piece inside each section comes from children, by position.",
    ),
    type: z.enum(["single", "multiple"]).optional().describe("single (default) keeps one section open at a time."),
    value: list('Ids of the open sections; with type single, only the first counts. Bind it with {"@path"} to read or change them.').optional(),
    variant: z.enum(["default", "plain", "joined"]).optional(),
    size: z.enum(["sm", "md", "default"]).optional(),
    action: action("Sent right after a section opens or closes.").optional(),
  });

  const ActivityItemApi = api("ActivityItem", "One event in a feed or history: who did what, when, with status and details.", {
    title: str("What happened."),
    actor: z
      .object({ name: z.string(), initials: z.string().optional(), seed: z.string().optional(), src: z.string().optional() })
      .strict()
      .optional()
      .describe("Who did it: {name, initials?, src?}; src is a photo URL."),
    timestamp: str('When, already written for the reader: "2 h ago", "Mar 14, 10:20".').optional(),
    description: str("Details under the title.").optional(),
    badge: z.object({ label: z.string(), tone: badgeTone.optional() }).strict().optional().describe('Status label: {"label": "Approved", "tone": "success"}.'),
    status: str("Short status text after the timestamp.").optional(),
    // `metadata` é nome reservado do A2UI: o processador recusa a peça com ele.
    details: str("Small extra line: ids, amounts, places.").optional(),
    action: child("Id of a Button for this event.").optional(),
    density: z.enum(["default", "compact"]).optional(),
  });

  // A2UI 2ª leva, segunda parte: mídia, medida, gente e formulário guiado.

  const VideoApi = api("Video", "Video cover with a play button, for a video file (mp4, webm) or a YouTube or Vimeo link.", {
    url: str("Absolute http(s) address of a video file or a YouTube/Vimeo link, as in the A2UI basic Video. Anything else draws nothing."),
    title: str("Video title; also the name of the play button for screen readers."),
    poster: str("Image shown before playing. YouTube links use the video's own thumbnail when missing.").optional(),
    aspectRatio: z.number().positive().optional().describe("Width over height. Default 16/9."),
    description: str("Line under the video.").optional(),
  });

  const ScoreGaugeApi = api("ScoreGauge", "Score from 0 to 100 on a ring, colored by band (good, warning, critical): health, credit, audit, quality.", {
    value: num("The score, 0 to 100."),
    label: str("What the score measures.").optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    okAt: z.number().optional().describe("From here the band is good. Default 70."),
    warnAt: z.number().optional().describe("From here the band is warning; below it, critical. Default 40."),
  });

  const AvatarGroupApi = api("AvatarGroup", "Overlapping avatars of the people in something (a document, a deal, a trip), with +N past the limit.", {
    items: z
      .array(z.object({ name: z.string(), src: z.string().optional(), initials: z.string().optional() }).strict())
      .describe("People [{name, src?, initials?}]; src is a photo URL, the name becomes the initials and the accessible name."),
    max: z.number().int().nonnegative().optional().describe("Avatars shown before +N; 0 shows only +N. Default 4."),
    size: z.enum(["xs", "sm", "md", "lg", "xl"]).optional(),
  });

  const SwitchApi = api("Switch", "On/off switch for a setting that takes effect at once (notifications, dark mode, auto-renew).", {
    label: str("What the switch turns on."),
    value: bool('On or off. Bind it with {"@path"} so the change goes to the data model.').optional(),
    disabled: bool("Turns the switch off.").optional(),
    appearance: z.enum(["plain", "control"]).optional().describe("control draws the switch inside a bordered row."),
    action: action("Sent right after the change; read the value from the bound path in the context.").optional(),
  });

  const ItemApi = api("Item", "One row of a list or settings page: title, description, a picture or icon on the side and buttons at the end.", {
    title: str("Main text of the row."),
    description: str("Line under the title.").optional(),
    media: child("Id of the piece on the left, usually an Image or an Avatar.").optional(),
    actions: ref(ChildList, "Ids of the Buttons at the end of the row.").optional(),
    selected: bool("Marks the row as the chosen one.").optional(),
    variant: z.enum(["default", "plain"]).optional().describe("plain drops the surface, to sit inside another card."),
    action: action("Makes the whole row pressable and sends this event.").optional(),
  });

  const CarouselApi = api("Carousel", "Slides seen one at a time, with arrows and a counter: onboarding, featured items, photos with text.", {
    children: ref(ChildList, "One piece per slide, in the same order as items."),
    items: unique(z.array(z.object({ id: z.string(), label: z.string() }).strict()).min(1), "id")
      .describe("Slides [{id, label}], each id once; label names the slide for screen readers, and the piece comes from children, by position."),
    label: str("Name of the carousel for screen readers.").optional(),
    index: num('Index of the slide shown, a whole number from 0. Bind it with {"@path"} to read or change it.').optional(),
    action: action("Sent right after the slide changes.").optional(),
  });

  const QuestionnaireApi = api("Questionnaire", "A few questions one after another, each with options or free text, and a submit button at the end.", {
    questions: unique(
      z
        .array(
          z
            .object({
              id: z.string(),
              title: z.string(),
              description: z.string().optional().describe("Help under a free-text question."),
              options: unique(z.array(z.object({ value: z.string().regex(/\S/), label: z.string() }).strict()).min(1), "value").optional(),
              required: z.boolean().optional(),
            })
            .strict(),
        )
        .min(1),
      "id",
    ).describe("Questions [{id, title, description?, options?, required?}], each id once; without options the answer is free text."),
    // Sem caminho o binder não grava: a pessoa respondia, via o envio confirmado e o agente não recebia nada.
    value: boundObject(z.record(z.string(), z.string()), 'Required {"@path"} where the answers go, as an object by question id. Put the same path in the submit context to receive them.').refine(
      (value) => Boolean(value && typeof value === "object" && "@path" in value),
      { message: 'Questionnaire value must be a {"@path"} binding.' },
    ),
    submit: action("Sent when the person submits, after the answers are written to the bound path."),
  });

  return {
    NumberInputApi,
    TreeViewApi,
    BulkActionBarApi,
    MasonryApi,
    TruncateApi,
    PasswordInputApi,
    TimePickerApi,
    TagsInputApi,
    QRCodeApi,
    ReactionsApi,
    MentionsApi,
    CalendarApi,
    FilterBarApi,
    CompareSliderApi,
    VariantPickerApi,
    CountdownApi,
    UptimeBarApi,
    GanttApi,
    DiffViewApi,
    SeatMapApi,
    InlineEditApi,
    SortableListApi,
    EmojiPickerApi,
    OverflowListApi,
    WeekCalendarApi,
    GuestPickerApi,
    DataGridApi,
    PropertyPickerApi,
    LogViewerApi,
    KeyValueEditorApi,
    PresenceAvatarsApi,
    StatApi,
    LineChartApi,
    AreaChartApi,
    BarChartApi,
    DonutChartApi,
    SparklineApi,
    AvatarApi,
    GeoAreaPickerApi,
    RatingApi,
    KeyValueListApi,
    EntityCardApi,
    ProgressBarApi,
    ReferenceRangeApi,
    TableApi,
    DeliveryTrackerApi,
    ImageGalleryApi,
    InstallmentPickerApi,
    TicketApi,
    DrawerApi,
    BadgeApi,
    CalloutApi,
    EmptyStateApi,
    PageHeaderApi,
    SegmentedApi,
    TabsApi,
    AccordionApi,
    ActivityItemApi,
    VideoApi,
    ScoreGaugeApi,
    AvatarGroupApi,
    SwitchApi,
    ItemApi,
    CarouselApi,
    QuestionnaireApi,
  };
}

/** Famílias da curadoria que não entram no catálogo, e por quê. */
export const REFY_CURATED_LEFT_OUT = {
  PaymentCardInput:
    "card number and CVC must not go through the agent's data model; use a Button whose event the app handles to open its own card field (\"Pay with card\")",
  StoryViewer: "full-screen player with timers, media and open/close state owned by the app",
  BottomNav: "every item needs an icon and it is the app's own navigation, not agent content",
  CommentThread: "reply, edit and delete need the signed-in user and app state",
  VirtualList: "needs renderItem code and is meant for thousands of rows, not a JSON surface",
  ImageCropper: "the useful result is the cropped image file, made by app code (cropImage on a canvas) that mobile does not have; a pixel area alone does nothing for the agent",
} as const;
