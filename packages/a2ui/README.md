# @refy-design/a2ui

Refy components as an [A2UI](https://a2ui.org) 1.0 catalog. An agent sends A2UI messages; your React app (web or React Native) draws them with Refy's components and your Refy theme.

- Catalog id: `https://refy.design/a2ui/v1`
- 77 components. 12 use the A2UI basic catalog v1 schemas: Text, Image, Row, Column, List, Card, Divider, Button, TextField, CheckBox, ChoicePicker, Slider. 65 are Refy families with their own schemas (see [Refy families](#refy-families)).
- Web (React 19, `@refy-design/web` 1.38 or newer) and React Native (`@refy-design/mobile` 1.24 or newer): the same messages draw the same 77 components on both.
- Playground: [refy.design/en/for-ai/a2ui](https://refy.design/en/for-ai/a2ui) plays recorded scenarios, redraws edited messages and builds an instruction for any AI.
- Experimental (0.x): the A2UI libraries are pinned at 0.15.0 and the API may change between minor versions.

## Install

```bash
# Web
npm install @refy-design/a2ui @a2ui/react@0.15.0 @refy-design/web react react-dom
# React Native (Expo)
npx expo install @refy-design/a2ui @refy-design/mobile react-native-svg
```

Each platform installs only its own renderer: `@a2ui/react` and `react-dom` are optional peers, so a React Native app does not get them.

## Render a surface

```tsx
import { ThemeProvider } from "@refy-design/web";
import { A2uiSurface, createRefyProcessor } from "@refy-design/a2ui";
import "@refy-design/web/tokens.css";
import "@refy-design/web/global.css";
import "@refy-design/web/styles.css";
import "@refy-design/a2ui/catalog.css";

const processor = createRefyProcessor((action) => {
  // Send the action (name, surfaceId, resolved context) back to your agent.
});

processor.processMessages(messagesFromAgent);
const surface = processor.model.surfacesMap.get("my-surface");

export function Screen() {
  return <ThemeProvider>{surface ? <A2uiSurface surface={surface} /> : null}</ThemeProvider>;
}
```

A2UI 1.0 does not carry a theme in `createSurface`. The look comes from the `ThemeProvider` around the surface, so the same messages follow any Refy theme and light or dark mode.

## React Native

```tsx
import { RefyProvider } from "@refy-design/mobile";
import { A2uiNativeSurface, createRefyNativeProcessor } from "@refy-design/a2ui/native";

const processor = createRefyNativeProcessor((action) => {
  // Same action as on the web: name, surfaceId, resolved context.
});

processor.processMessages(messagesFromAgent);
const surface = processor.model.surfacesMap.get("my-surface");

export function Screen() {
  return <RefyProvider theme={appTheme}>{surface ? <A2uiNativeSurface surface={surface} /> : null}</RefyProvider>;
}
```

The theme is your app's, as on the web: `RefyProvider` takes the same theme JSON as `ThemeProvider`. Pass `fonts` to `RefyProvider` with the families your app loaded through expo-font, or the system font is used.

The bridge reads the component schemas from a file of `@a2ui/web_core` that its `exports` map does not list (the catalog index uses `document`, which Hermes does not have). Metro resolves it by file path and prints a warning about it; the warning is expected.

## Validate on the server

`@refy-design/a2ui/definition` has the catalog without React or the DOM. Use it to check an agent's messages before they reach the browser, with the same rules as the renderer:

```ts
import { createRefyValidator } from "@refy-design/a2ui/definition";

const validator = createRefyValidator();
validator.processMessages(messagesFromAgent); // throws A2uiValidationError on a bad message
```

## Refy families

Besides the basic pieces, the catalog has 65 Refy families whose data and actions fit in JSON:

| Group | Components |
| --- | --- |
| Inputs | NumberInput, PasswordInput, TimePicker (`HH:mm`), TagsInput, Mentions, Calendar (`YYYY-MM-DD`, with text per day), VariantPicker, InlineEdit, EmojiPicker, GuestPicker, KeyValueEditor, Rating, InstallmentPicker, GeoAreaPicker |
| Choice and order | TreeView, FilterBar, SeatMap, SortableList, OverflowList, Reactions, PropertyPicker |
| Display | Truncate, QRCode, CompareSlider, Countdown, UptimeBar, Gantt, DiffView, LogViewer, PresenceAvatars, Stat, Avatar, KeyValueList, EntityCard, ProgressBar, ImageGallery, DeliveryTracker, Ticket (times in ISO 8601 with offset or `Z`), ReferenceRange |
| Charts | LineChart, AreaChart, BarChart, DonutChart, Sparkline (numbers formatted by `format`, an `Intl.NumberFormat` options object) |
| Layout and selection | Masonry (children by id), BulkActionBar, Drawer (children by id; `detents` and a bound `detent` for the heights of the bottom sheet, `open` bound so closing writes `false`), PageHeader (buttons in `actions`, by id), Segmented, Tabs and Accordion (one child per tab or section, by position in `children`) |
| Messages and feed | Badge, Callout (closes with `dismiss`), EmptyState (next step in `action`, by id), ActivityItem (extra line in `details`: `metadata` is reserved by A2UI), AvatarGroup, Item (picture in `media` and buttons in `actions`, by id) |
| Media and forms | Video (absolute http(s) `url`, as in the A2UI basic Video), Carousel (one child per slide in `children`), ScoreGauge, Switch, Questionnaire (answers in a bound `value`, then `submit`) |
| Data and schedule | DataGrid (cell by cell), Table (read-only, search, filters, sort and pages), WeekCalendar (events by time, `YYYY-MM-DDTHH:mm`) |

They follow the inputs of the basic catalog: bind `value` (TreeView and Gantt: `selected`; SortableList: `items`; DataGrid: `rows`; WeekCalendar: `events` and `selected`) to the data model with `{"@path": "/field"}`, and the person's change is written there. The optional `action` is sent right after the change, so its context reads the new value:

```json
{ "id": "night", "component": "Calendar", "value": { "@path": "/night" },
  "days": { "2027-03-10": { "text": "R$ 320", "tone": "positive" } }, "disabledDates": ["2027-03-06"],
  "action": { "event": { "name": "pick_night", "context": { "night": { "@path": "/night" } } } } }
```

GuestPicker binds `value` to an object (`{"adults": 2, "children": 1}`) and PropertyPicker to a map of values by property id. BulkActionBar gives each action its own event, plus `clear` and `selectAll`; FilterBar sends `apply` after each toggle and `clear` after emptying the filters; Countdown sends `action` once when the time is up. WeekCalendar writes the moved event back to `events` in local time and sends `action`; a click on an event writes `selected` and sends `select`; a click on an empty time writes `slot` and sends `slotSelect`. Rating and InstallmentPicker bind `value`, GeoAreaPicker binds `radius` and `includedIds`; each sends `action` after the change. In the components that take a function in React, the JSON carries data instead: charts and Table columns take `format` (`{"style": "currency", "currency": "BRL"}`) instead of `formatY` or `formatValue`; a Table column shows `row[key]` instead of a `cell` function, and a row click writes the row id to `selected` and sends `action`; each EntityCard action is `{label, action}` (a link is an event your app opens); DeliveryTracker writes the pressed marker to `marker`; the Stat `chart` and the GeoAreaPicker `map` slots take the id of another piece, such as a Sparkline or an Image. LogViewer and PresenceAvatars only show data: bind `lines` (or `entries`) and `people` to the data model and update them with `updateDataModel`.

Tabs, Accordion and Carousel take one child per tab, section or slide in `children`, in the order of `items`. Bind `value` to read or change what is open: the tab id, or the list of open section ids. Carousel binds `index`, from 0. Callout shows its close button with `dismissible: true` and sends `dismiss` after it closes. Questionnaire needs `value` bound with `{"@path"}` (a literal is rejected); it writes the answers there and then sends `submit`, so put the same path in the `submit` context. Ids in `items` and `questions`, and option values, must not repeat. In a Segmented, Tabs, Accordion, Switch or Carousel with a literal value, the person can still change it on screen, but only a bound path reaches the data model. Video on mobile opens the link in the YouTube or Vimeo app or the browser, because Refy has no native player.

```json
{ "id": "tabs", "component": "Tabs", "children": ["photos", "map"],
  "items": [{ "id": "photos", "label": "Photos" }, { "id": "map", "label": "Map" }],
  "value": { "@path": "/tab" } }
```

These stay out of the catalog because they depend on app code or state: PaymentCardInput (card data must not go through the agent's data model; for an agent screen, use a "Pay with card" action instead: a `Button` with an event your app handles by opening its own card field), StoryViewer (full-screen player with timers), BottomNav (an icon per item and the app's own navigation), CommentThread (reply, edit and delete need the signed-in user), VirtualList (`renderItem` code and thousands of rows) and ImageCropper (the useful result is the cropped image file, made by app code that mobile does not have). PresenceCursors, from the PresenceAvatars family, also stays out: live pointer positions are app state. `REFY_CURATED_LEFT_OUT` in `@refy-design/a2ui/definition` lists them with the reason.

PasswordInput keeps the password in the surface's data model: do not put its path in an action context that goes to the agent. The same goes for KeyValueEditor when its values are secrets. KeyValueEditor sends no action, so its changes do not reach the agent on every keystroke; read the list from a Button's context.

## Rules

- A component outside the catalog (for example `AudioPlayer`) is rejected with `A2uiValidationError`, and nothing is drawn.
- Components that an `updateComponents` message removes from the tree are kept, because A2UI 1.0 has no message to delete a component.

## License

Apache-2.0
