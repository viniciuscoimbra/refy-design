// Peças das famílias da curadoria (lotes 1 a 4) no catálogo A2UI do refy: só o contrato JSON, sem
// React e sem DOM. A web (catalog.tsx), o React Native (native.tsx) e o validador do servidor
// (definition.ts) leem as mesmas APIs, então o agente manda o mesmo JSON para os três.
//
// Os tipos comuns (DynamicString, Action, ChildList...) saem das peças do básico v1: assim cada prop
// carrega a mesma referência `common_types.json#/$defs/...` que o resto do catálogo, e o GenericBinder
// do web_core liga os valores ao modelo de dados e cria `setX` para os campos, como no TextField.
//
// Ficaram de fora as famílias que só funcionam com callback de código ou estado do app: PaymentCardInput
// (número de cartão não passa pelo modelo de dados do agente), StoryViewer (tela cheia com tempo e
// mídia), BottomNav (ícone obrigatório por item e navegação do app), CommentThread (responder, editar
// e apagar pedem identidade e estado do app) e VirtualList (renderItem e milhares de linhas).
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
  };
}

/** Famílias da curadoria que não entram no catálogo, e por quê. */
export const REFY_CURATED_LEFT_OUT = {
  PaymentCardInput: "card number and CVC must not go through the agent's data model",
  StoryViewer: "full-screen player with timers, media and open/close state owned by the app",
  BottomNav: "every item needs an icon and it is the app's own navigation, not agent content",
  CommentThread: "reply, edit and delete need the signed-in user and app state",
  VirtualList: "needs renderItem code and is meant for thousands of rows, not a JSON surface",
} as const;
