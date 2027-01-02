# Choosing and using the Refy families

How to use each family on a screen, what to pick instead and the keys it answers to. Props and complete examples are in each family's API file (`ai/components/<Id>.json`), which also ships inside the installed package:

```bash
npm exec --offline -- refy-agent component Button
```

See also [installation](../README.md#usar-em-um-projeto-novo), [control choices](CONTROL_CHOICES.md), [theme](THEMING.md), [Templates](BLOCKS.md) and [Charts](CHARTS.md).

Keys that a family's table does not list follow the browser: Tab and Shift+Tab move focus, Enter follows a link. An action you pass in a slot or callback belongs to your application, including its waiting state, its error and its effect.

## Atoms

### Actions

#### Button

[API and examples](../ai/components/Button.json)

How to use:

- Write the label as the action it performs, with a verb: "Save changes", "Send invite".
- Keep one `primary` button per area. Other actions in the same area use `secondary` or `ghost`.
- Use `danger` only for an action that deletes or cannot be undone, and confirm it first with AlertDialog.
- While the action runs, set `loading` (or `status="loading"`): the button shows progress and ignores new clicks. Use `status="success"` or `"error"` to show the result in the button itself.
- Use `block` in narrow columns and on mobile, where the button takes the full width.
- For a text link such as "See all" at the end of a header, use `variant="link"` with `href`.
- Stacked `variant="link"` buttons need at least 16 px between them: on a phone each link answers 13 px above and below its text, and a smaller gap hands part of one link's taps to the next.

Choose something else:

- Going to another page: Button with `href`, which renders a link, or NavCard.
- An action with only an icon: IconButton.
- Several actions grouped under one: SplitButton or Menu.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the button. A disabled button is skipped. |
| `Enter` or `Space` | Runs the action. Nothing happens while it is loading. |
#### IconButton

[API and examples](../ai/components/IconButton.json)

How to use:

- Use it for a frequent action that a known icon already says: close, edit, delete, more options.
- Always pass `aria-label` with the action ("Delete invoice"); it is what a screen reader announces.
- Put it next to what it acts on, such as the end of a row or the corner of a card.
- Pair it with Tooltip when the icon is not obvious to everyone.

Choose something else:

- The icon alone does not say the action: Button with text, with `leadingIcon` if you want the icon.
- Main floating action on mobile: Fab.
- A format that turns on and off, such as bold or italic in an editor toolbar: ToggleGroup, with `icon` and a short `label`. IconButton has no on state to show.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the button. A disabled button is skipped. |
| `Enter` or `Space` | Runs the action. |
#### GoogleButton

[API and examples](../ai/components/GoogleButton.json)

How to use:

- Use it for "Sign in with Google" when Google is the only provider, or the main one.
- Start the sign-in in `onClick` and keep `loading` on until Google answers.
- Use `block` on narrow screens, where it takes the full width like the other sign-in buttons.

Choose something else:

- Several providers on the same screen: OAuthButton.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the button. |
| `Enter` or `Space` | Starts the sign-in. Nothing happens while it is loading. |
#### Fab

[API and examples](../ai/components/Fab.json)

How to use:

- Use it for the one action people take most on a mobile screen: new message, new task, add photo.
- Keep one per screen, in the lower corner, above the content.
- `placement="bottom-end"` fixes it to the lower corner of the screen.
- Pass an `icon` and an `aria-label`. Use `extended` with `label` when the icon alone is not clear.

Choose something else:

- Several related actions from the same corner: FabMenu.
- Desktop screens, where the action fits in the header: Button.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the button. |
| `Enter` or `Space` | Runs the action. |
### Forms and choices

#### Input

[API and examples](../ai/components/Input.json)

How to use:

- Use it for one line of free text: name, e-mail, link, amount.
- Always give it a `label`. Use `hint` for the format expected ("Only numbers"), and `error` to say what is wrong and how to fix it.
- Set the right `type` (`email`, `url`, `tel`, `number`): the mobile keyboard changes with it.
- For a password, use `type="password"`: the browser hides the characters and can offer to save it.
- Use `prefix` and `suffix` for fixed parts, such as a currency symbol or a domain.
- For a value people copy, such as an invite link, a Pix copy and paste code or an API key, set `readOnly` and `copyable`. After copying, the field shows "Copied" for 2 seconds and screen readers hear it; on mobile, copy in `onCopy`. For a secret that starts hidden, use MaskedValue with `copyable`.

Choose something else:

- Several lines of text: Textarea.
- Picking from known options: Select or Combobox.
- Phone, postal code or verification code: PhoneInput, PostalCodeInput or Otp.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the field. |
| `Enter` | Submits the form the field is in, as in any browser field. |
#### Textarea

[API and examples](../ai/components/Textarea.json)

How to use:

- Use it for text that can take more than one line: description, comment, message.
- Give it a `label`, and a `hint` with the tone expected. For a limit, pass `maxLength` with `showCount`: the counter under the field shows "42/500".
- Show `error` below the field, saying how to fix it.

Choose something else:

- One line: Input.
- A message in a chat, with send and attachments: IntentComposer.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the field. |
| `Enter` | Starts a new line. |
#### DateInput

[API and examples](../ai/components/DateInput.json)

How to use:

- Use it for a date the person already knows and types faster than they would find it in a calendar: date of birth, issue and expiry dates of a document.
- It shows day, month and year in the order of the language (month first in US English) and moves to the next field by itself. Pasting a whole date ("31/12/2000" or "2000-12-31") fills the three fields.
- `value` and `onChange` use "YYYY-MM-DD", read in local time, and `onChange` gets null until the date is real and inside `min` and `max`. Sending that null back does not clear what the person is typing.
- The error is written only once the year is complete or the person leaves the fields: "This date does not exist", or the earliest or latest date accepted. Put the rule in `hint` ("You must be 18 or older").

Choose something else:

- A date near today, such as a booking or a delivery: DatePicker.
- A range of dates: DateRangePicker.

| Key | What it does |
|---|---|
| `Tab` | Moves between day, month and year. |
| `Backspace` | In an empty field, goes back to the previous one and erases its last digit. |
| `←` / `→` | At the start or end of a field, moves to the previous or next one. |

#### Select

[API and examples](../ai/components/Select.json)

How to use:

- Use it to pick one option from a short, known list: country, size, sort order.
- Give it a `label` and start with the most common option selected, or with an empty option that asks for a choice.
- Group long lists with `optgroup`.
- The list that opens is the browser's own; on mobile it is the phone's picker.

Choose something else:

- Long list where typing helps: Combobox.
- Two to five options that should all stay visible: Segmented or RadioGroup.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the field. |
| `↓` or `↑` | Changes the option, or opens the list, depending on the browser and the system. |
| `Enter` or `Space` | Opens the list or confirms the option. |
| `Escape` | Closes the list without changing the value. |
#### Checkbox

[API and examples](../ai/components/Checkbox.json)

How to use:

- Use it for an option that can be on or off regardless of the others: accept terms, receive news, one item of a list.
- On a whole screen, the page title goes in `PageHeader`, never in a loose `h1` or styled text above the checkboxes, and each checkbox keeps its own `label`. See the example "Checkbox on a whole screen".
- Write the `label` as the statement that becomes true when marked ("Send me the weekly summary").
- Use `description` for the consequence, and `boxed` when each option is a row the person compares.
- The change only takes effect when the form is saved.

Choose something else:

- Only one option of the group can be chosen: RadioGroup.
- A setting that takes effect right away: Switch.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the box. |
| `Space` | Marks or clears the box. |
#### RadioGroup

[API and examples](../ai/components/RadioGroup.json)

How to use:

- Use it when only one of a few options can be chosen and the person needs to see all of them to decide: plan, delivery method, visibility.
- Give the group a `label` with the question, and each option a short label, with a description when the difference is not obvious.
- Start with the safest or most common option selected.

Choose something else:

- Several options can be on at once: Checkbox.
- Seven or more options: Select or Combobox.
- Choices with image or price that work like cards: ChoiceCard.

| Key | What it does |
|---|---|
| `Tab` | Enters the group on the selected option, and leaves it on the next Tab. |
| `↓` or `↑` | Selects the next or previous option. |
| `Space` | Selects the option in focus. |
#### Switch

[API and examples](../ai/components/Switch.json)

How to use:

- Use it for a setting that takes effect as soon as it changes: notifications, dark mode, auto-save.
- Write the `label` as the thing being turned on ("E-mail notifications"), not as a question.
- Save the change in `onChange`. If saving fails, switch it back and say why.

Choose something else:

- The change only counts after the person saves the form: Checkbox.
- An action that deletes or cannot be undone: Button with confirmation.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the switch. |
| `Space` | Turns it on or off. |
#### Segmented

[API and examples](../ai/components/Segmented.json)

How to use:

- Use it to switch between two to five views or modes of the same content: day, week and month; list and grid.
- Keep labels short and of similar length. With `iconOnly`, the labels become the accessible names and tooltips.
- Give the group a `label` that names what changes ("Period").

Choose something else:

- More than five options: Select.
- Several options on at once: ToggleGroup.
- Separate sections with different content: Tabs.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the selected option. |
| `←` or `→` | Selects the previous or next option. |
| `Enter` or `Space` | Selects the option in focus. |
#### ToggleGroup

[API and examples](../ai/components/ToggleGroup.json)

How to use:

- Use it to turn on several filters or formats that stay visible: bold, italic and underline; critical, warnings and info.
- Each button shows whether it is on; the value is the list of options on.
- Give the group a `label` that names the set ("Severity").

Choose something else:

- Only one option at a time: Segmented or RadioGroup.
- Many options: Multiselect.

| Key | What it does |
|---|---|
| `Tab` | Moves from one button to the next. |
| `Enter` or `Space` | Turns the option in focus on or off. |
#### Range

[API and examples](../ai/components/Range.json)

How to use:

- Use it to pick a range between two values: price, distance, area.
- Give it a `label` and format the values with `formatValue` ("R$ 200", "5 km").
- Add `histogram` to show how many results fall in each part of the range, and `ticks` for reference marks.
- Use `fixedMinimum` when only the upper end changes, such as a radius from zero.

Choose something else:

- One value: Slider.
- An exact number that people type: Input with `type="number"`.

| Key | What it does |
|---|---|
| `Tab` | Moves from the lower handle to the upper handle. |
| `←` `→` `↓` `↑` | Moves the handle in focus by one step. With `Shift`, by ten steps. |
| `PageUp` or `PageDown` | Moves by ten steps. |
| `Home` or `End` | Goes to the lowest or highest allowed value. The two handles never cross. |
#### Slider

[API and examples](../ai/components/Slider.json)

How to use:

- Use it for a value where the position matters more than the exact number: volume, opacity, intensity.
- Give it a `label`; use `hideLabel` in compact bars, where the name stays only for screen readers.
- Use `marks` when only a few steps are valid (1 to 5), and `ticks` to name the ends ("Shallow", "Deep").

Choose something else:

- Two ends: Range.
- An exact number: Input with `type="number"`.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the handle. |
| `←` `→` `↓` `↑` | Moves one step. With `Shift`, ten steps. |
| `PageUp` or `PageDown` | Moves by ten steps. |
| `Home` or `End` | Goes to the lowest or highest value. |
#### Otp

[API and examples](../ai/components/Otp.json)

How to use:

- Use it for the code sent by SMS, e-mail or an authenticator app.
- Set `length` to the size of the code, and `groupSize` to split long codes ("392 114").
- Verify in `onComplete`, which fires when the last digit is filled. Show `error` when the code is wrong, and a resend link below.
- Your application sends and checks the code, and controls expiry and attempts.

Choose something else:

- A password or any free text: Input.

| Key | What it does |
|---|---|
| Typing or pasting | Fills the boxes in order; a pasted code fills all of them. |
| `←` or `→` | Moves to the previous or next box. |
| `Backspace` | Deletes the digit and goes back one box. |
#### NumberInput

[API and examples](../ai/components/NumberInput.json)

How to use:

- Use it for a whole or decimal amount people tend to nudge: cart quantity, guests, seats, weight. Set `min`, `max` and `step`; the − and + buttons turn off at the limits.
- Pass `formatOptions` for money, percent or decimals: the field shows `R$ 59,90` or `1,5` in pt-BR and still accepts what people type with a comma.
- In a cart line or a table, use `size="sm"` and `hideLabel`, with a label that names the item ("Quantity of Ceramic mug").
- Holding − or + repeats until the limit. Removing an item is a separate action: keep `min={1}` and offer a "Remove" button.

Choose something else:

- A value people read along a scale, such as volume or price range: Slider or Range.
- A few fixed options: Segmented or Select.
- A code or a phone number, which are not amounts: Input, Otp or PhoneInput.

| Key | What it does |
|---|---|
| `↑` `↓` | Adds or removes one step. |
| `PageUp` / `PageDown` | Adds or removes ten steps. |
| `Home` / `End` | Goes to `min` or `max`. |
| `Enter` | Applies the typed number. |
| `Esc` | Drops what was typed and shows the value again. |
#### Label

[API and examples](../ai/components/Label.json)

How to use:

- Use it to name a field when you build your own control and it does not have a `label` prop.
- Point `htmlFor` to the `id` of the field: clicking the label focuses the field, and screen readers read the name.

Choose something else:

- Input, Select and the other fields already have `label`: use it.
- A label with an explanation: HelpField.

| Key | What it does |
|---|---|
| — | The label does not receive focus. Clicking it focuses the field. |
### Navigation

#### Pagination

[API and examples](../ai/components/Pagination.json)

How to use:

- Use it below a list or table that shows one page of results at a time.
- Pass the current `page` and the total `pageCount`, and load the new page in `onPageChange`.
- After changing page, take the person back to the top of the list.

Choose something else:

- A feed people scroll without counting pages: a "Load more" Button.
- A table with built-in pages: the `pagination` of Table.

| Key | What it does |
|---|---|
| `Tab` | Moves through previous, the page numbers and next. |
| `Enter` or `Space` | Goes to the page in focus. |
### Feedback and states

#### Badge

[API and examples](../ai/components/Badge.json)

How to use:

- Use it for a short label next to something: state ("Paid"), category ("Design"), count ("12").
- Choose the `tone` by meaning: `success`, `warn`, `danger`, `info` or `neutral`. Write the state in the text too, not only in the color.
- Add `dot` for a state that changes, such as online or offline.

Choose something else:

- Something people click to filter or remove: Chip.
- A message that needs a sentence: Callout.

| Key | What it does |
|---|---|
| — | The badge does not receive focus. Screen readers read its text with the content around it. |
#### Chip

[API and examples](../ai/components/Chip.json)

How to use:

- Use it for filters people turn on and off above a list, and for choices shown inside a field.
- Mark the active filter with `selected` and show how many items it has with `count`.
- Use `removable` with `onRemove` for a choice that can be taken out, and update your list in it. A click anywhere on the chip removes it, so name it with `aria-label`, such as "Remove Design".
- When only one chip of the row can be on, put the row in `ChipGroup` with `mode="single"` and a `label`: the group gives the arrow keys and one Tab stop.
- For a row of independent filters with a name, use `ChipGroup` with `mode="multiple"`. Give each chip a `value`.
- Loose chips that wrap, outside a `ChipGroup`, need at least 14 px between lines (`row-gap`): on a phone each chip answers in 44 px, and a smaller gap hands part of one chip's taps to the one below. `ChipGroup` already gives that gap.
- For a row of filters or categories on the same page that scrolls sideways, use `ChipGroup` with `scroll`: the row keeps room for the 44 px touch area and the focus ring. A row built by hand with `overflow-x: auto` scrolls 7 px up and down under a finger. Chips do not move between pages: for that, use NavigationMenu.

Choose something else:

- A label people do not click: Badge.
- The main action of the screen: Button.

| Key | What it does |
|---|---|
| `Tab` | Moves from one chip to the next. In a single-choice ChipGroup, enters the selected chip and leaves the group. |
| `Enter` or `Space` | Turns the chip on or off. On the ×, removes it. |
| `ArrowRight` or `ArrowLeft` | In a single-choice ChipGroup, moves focus and selection to the next or previous chip, skipping disabled ones. |
| `Home` or `End` | In a single-choice ChipGroup, selects the first or last chip. |
#### StatusDot

[API and examples](../ai/components/StatusDot.json)

How to use:

- Use it for a live state in little space: online, syncing, error, in a list or next to a name.
- Always write the state next to it or in `aria-label`: the color alone does not say it.
- Turn on `pulse` only for something happening now. It stops when the system asks for reduced motion.

Choose something else:

- A state with a word: Badge with `dot`.

| Key | What it does |
|---|---|
| — | The dot does not receive focus. Screen readers read its label. |
#### Skeleton

[API and examples](../ai/components/Skeleton.json)

How to use:

- Use it in place of content that is loading, with the shape of what will appear: text lines, an avatar, a card.
- Set `width` and `height` close to the real content, and `circle` for avatars, so the page does not jump when it arrives.
- Mark the area that is loading with `aria-busy`.

Choose something else:

- An action people are waiting for: `loading` on the Button, or Spinner.
- Loading ended with no data or with an error: EmptyState or Callout.

| Key | What it does |
|---|---|
| — | Skeleton does not receive focus. |
#### ProgressBar

[API and examples](../ai/components/ProgressBar.json)

How to use:

- Use it to show how much of a task is done: upload, import, steps of a sign-up.
- Pass `value` from 0 to 100. `label` writes what is in progress above the bar, and `showValue` shows the percentage.
- Use `indeterminate` when the end is unknown. Use `tone="warn"` or `"critical"` when the value means trouble.

Choose something else:

- Usage of a plan against its limit: UsageMeter.
- A short wait inside a button or small area: Spinner.

| Key | What it does |
|---|---|
| — | The bar does not receive focus. Screen readers read the value. |
#### Spinner

[API and examples](../ai/components/Spinner.json)

How to use:

- Use it for a short wait with no known end, in a small place: a button, a field, a card loading.
- Give it an `aria-label` that says what is happening ("Loading invoices").

Choose something else:

- Content with a known shape loading: Skeleton.
- A known percentage: ProgressBar.

| Key | What it does |
|---|---|
| — | The spinner does not receive focus. |
### Content and identity

#### Avatar

[API and examples](../ai/components/Avatar.json)

How to use:

- Use it to show who: the author of a comment, the owner of a task, the account signed in.
- Pass `src` with the photo and `initials` as fallback; `alt` with the name when the name is not next to it.
- Use `shape="square"` for companies and projects, and `seed` for a fixed color per name.

Choose something else:

- Avatar with name and detail in a row: PersonCell.
- Several people at once: AvatarGroup.

| Key | What it does |
|---|---|
| — | The avatar does not receive focus. Wrap it in a link or button when it opens a profile. |
#### BrandLogo

[API and examples](../ai/components/BrandLogo.json)

How to use:

- Use it for the Refy brand in headers, footers and splash screens.
- Use `markOnly` where only the symbol fits, and `tone` for dark or light backgrounds. The symbol takes the main color of the theme.
- For your product's brand, pass your logo (an image or an SVG) as `children` with an `aria-label` that names it; `brand` only knows "refy". In the top bar, use the `logo` of Topbar.

Choose something else:

- A person or company in a list: Avatar.

| Key | What it does |
|---|---|
| — | The logo does not receive focus. When it links to the home page, the link receives it. |
#### QRCode

[API and examples](../ai/components/QRCode.json)

How to use:

- Use it for a Pix BR Code, a ticket, a boarding pass or a link to continue on the phone. `value` is the text to encode; `label` says what scanning it does ("Pix QR code to pay R$ 10.00").
- The code is dark on a light plate in every theme, with a quiet zone of `margin` modules (4 by default). Keep it at 160 px or more on screens that people scan from a distance.
- With `icon`, the level goes to H and a light plate in the center holds the mark; keep it small and high contrast.
- Next to a Pix code, also show the copy-and-paste text with a copy button: many people pay on the same phone that shows the code.

Choose something else:

- A link that people tap on the same device: a Button or a link.
- A short code people type: show it as text, with Kbd or CodeBlock.

| Key | What it does |
|---|---|
| `Tab` | Passes over the code: it is an image, not a control. |
#### Kbd

[API and examples](../ai/components/Kbd.json)

How to use:

- Use it to write a key or a shortcut in text, menus and tooltips: ⌘K, Esc, Enter.
- One Kbd per key; join combinations with "+" between them.
- It only shows the key: your application listens for the shortcut.

Choose something else:

- Code people copy: CodeBlock.

| Key | What it does |
|---|---|
| — | Kbd does not receive focus. |
#### Bubble

[API and examples](../ai/components/Bubble.json)

How to use:

- Use it for one piece of a conversation: a message, a quick reply, a system notice in a chat.
- Set `side` to tell who speaks: the person on one side, the other party on the other.

Choose something else:

- A message with author, time and state: Message.

| Key | What it does |
|---|---|
| — | The bubble does not receive focus. Links inside it do. |
#### Marker

[API and examples](../ai/components/Marker.json)

How to use:

- Use it to highlight a word or a short passage in a text: the term searched, the key part of a title.
- The color and the shape come from the theme.

Choose something else:

- A state that must be read: Badge.

| Key | What it does |
|---|---|
| — | The marker does not receive focus. |
#### Prose

[API and examples](../ai/components/Prose.json)

How to use:

- Use it around long text written by people: articles, documentation, terms, release notes.
- Headings, paragraphs, lists, links, quotes and tables inside it take the theme's type. Use `measure="text"` to limit the line to a comfortable reading width.
- Clean HTML that comes from outside before showing it.

Choose something else:

- Text people edit: Textarea.

| Key | What it does |
|---|---|
| — | Prose does not receive focus. Its links do. |
#### Truncate

[API and examples](../ai/components/Truncate.json)

How to use:

- Use it for a long description, review or bio inside a card or a page, where the first lines are enough to decide: pass the text as `children` and `lines` (default 3).
- The "Show more" button only appears when the text really goes past `lines`; short text shows whole with no button. On the server it renders without the button until the browser measures.
- Use `moreLabel` and `lessLabel` to name what opens ("Read the full review"), and `fade` to soften the end of the last line.
- With links or bold inside, use `as="div"` when the text has blocks; a hidden link that gets the focus while closed opens the text.

Choose something else:

- Sections with a title that open and close: Accordion or Collapsible.
- A whole article: Prose, with no cut.
- A single line with an ellipsis, such as a file name: CSS `text-overflow` and a Tooltip with the full name.

| Key | What it does |
|---|---|
| `Tab` | Goes to "Show more" or "Show less". |
| `Enter` / `Space` | Opens or closes the text; the focus stays on the button. |
### Structure and composition

#### Divider

[API and examples](../ai/components/Divider.json)

How to use:

- Use it to separate groups of content that have no title of their own, such as blocks in a menu or a form.
- Use `label` for a choice between paths ("or"), and `orientation="vertical"` between items on one line.

Choose something else:

- A group with a name: SectionHeader.
- Space alone separates well enough: no divider.

| Key | What it does |
|---|---|
| — | The divider does not receive focus. |
#### AspectRatio

[API and examples](../ai/components/AspectRatio.json)

How to use:

- Use it to keep the shape of an image, video or map while it loads and on every screen width: 16:9 video, square cover.
- Pass `ratio` (16/9, 1, 4/3) and the media as children.

Choose something else:

- Several photos with navigation: MediaGallery.

| Key | What it does |
|---|---|
| — | The box does not receive focus. |
#### Stack

[API and examples](../ai/components/Stack.json)

How to use:

- Use it to line things up with the theme spacing between them: form fields one below the other, buttons side by side, tags that wrap.
- Pick `gap` from the scale (`xs` to `xl`) instead of a pixel value. Nest one Stack in another for more space between groups than between items.
- `direction="horizontal"` puts the children in a row; `justify="end"` takes them to the end of the line, which is the left in right-to-left languages.
- `as` picks the element on the web: `div` (default), `section`, `nav`, `ul`, `ol`, `main` or `article`. A whole page sits in `as="main"`, with the title in PageHeader.

Choose something else:

- Columns of different heights: Masonry.
- A line between the children: Divider inside the Stack.
- A whole page with sidebar and header: AppShell.

| Key | What it does |
|---|---|
| — | The Stack does not receive focus. Focus follows the order of the children. |
#### Money

[API and examples](../ai/components/Money.json)

How to use:

- Use it for every price, balance or total on screen, so the amounts line up in a column and follow the page language.
- Leave `currency` out to take it from the page language, the same as `useCurrency`. Pass it when the product sells in a single currency.
- `signed` writes the plus sign before credits, next to debits in a statement.

Choose something else:

- A figure with a label and a trend: Stat.
- A price with installments: InstallmentPicker.
- A number that is not money: the plain text, formatted with Intl.NumberFormat.

| Key | What it does |
|---|---|
| — | Money does not receive focus. |
#### LessonPath

[API and examples](../ai/components/LessonPath.json)

How to use:

- Use it for a course the learner follows step by step: units with lessons, practice, stories and a test at the end.
- Pass `units`, each with `title`, an optional `description` and `action`, and its `steps`. Each step has `kind` (`lesson`, `practice`, `story` or `test`) and `status` (`done`, `current`, `available` or `locked`).
- Keep `current` in your state and update it in `onStepSelect`. A done step can be opened again; a locked one cannot.
- `layout="path"` zigzags the steps like a trail; `layout="list"` stacks name, status and the free `level` of each step ("Familiar", "Proficient").
- The status of each step is said in text and icon, not only in color, and each step is named like "Lesson 3 of 5, completed".
- When the current step leaves the screen, a floating button brings it back into view.
- Based on the Duolingo post on its new home screen design, a path the learner follows step by step, and on the Khan Academy help on course and unit mastery levels (Not started, Attempted, Familiar, Proficient, Mastered).

Choose something else:

- Steps of one form or flow: WizardStepper.
- Onboarding tasks to tick off: SetupChecklist.
- Sections of a long page: TableOfContents.

| Key | What it does |
|---|---|
| `Tab` | Moves into the path and on to the next control. |
| `↑` `↓` `←` `→` | Moves the focus to the previous or next step. |
| `Home` `End` | Moves to the first or last step. |
| `Enter` or `Space` | Opens the step, unless it is locked. |
#### LevelMeter

[API and examples](../ai/components/LevelMeter.json)

How to use:

- Use it for a short ordered scale with names: priority, difficulty, password strength, signal.
- Pass the step names in `levels`, from the lowest to the highest, and the index of the current one in `value`. Out-of-range values are clamped.
- Turn `showLabels` off when the text next to it already says the level.

Choose something else:

- Usage against a limit: UsageMeter.
- A score from 0 to 100: ScoreGauge.
- Progress of a task: ProgressBar.

| Key | What it does |
|---|---|
| — | LevelMeter does not receive focus. Screen readers announce the label and the current level. |
#### MediaRail

[API and examples](../ai/components/MediaRail.json)

How to use:

- Use it for a row of things to browse sideways under a section title: products, playlists, homes, recent items.
- Give each card a `title` and square `media`; `subtitle` and `meta` add the supporting line and the price or date. With `href` the card is a link.
- Name the list with `label`, usually the same words as the section title above it.

Choose something else:

- Pick one among many with arrows and dots: Carousel.
- Photos of the same thing: ImageGallery.
- Every item visible at once: a grid of Card.

| Key | What it does |
|---|---|
| Tab | Moves to the next card that is a link and scrolls it into view. |
| Shift + scroll / swipe | Scrolls the rail sideways. |
#### Direction

[API and examples](../ai/components/Direction.json)

How to use:

- Use it around content in languages written right to left, such as Arabic and Hebrew.
- Set `dir="rtl"`: the Refy components inside flip. In your own layout, use start and end instead of left and right.

Choose something else:

- The whole app in one language: set `dir` on the `<html>` tag.

| Key | What it does |
|---|---|
| — | Direction does not receive focus. Arrows inside it follow the reading direction. |
#### ScrollArea

[API and examples](../ai/components/ScrollArea.json)

How to use:

- Use it for a part of the page with its own scroll and a fixed height: a long list in a panel, a log, terms of use.
- Set `maxHeight` and an `aria-label` that names the area. Avoid one scroll inside another.

Choose something else:

- Messages of a conversation: MessageScroller.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the area. |
| `↓` `↑` `PageDown` `PageUp` | Scroll the content. |
## Molecules

### Actions

#### ButtonGroup

[API and examples](../ai/components/ButtonGroup.json)

How to use:

- Use it to join buttons that act on the same thing, such as align left, center and right, or zoom out and zoom in.
- Give the group a `label` that names the set ("Text alignment").
- When one button stays marked as active, control it with `activeIndex` and `onActiveIndexChange`.
- For separate actions, such as Undo and Redo, use `selection="none"`: no button stays active.
- Use `orientation="vertical"` in toolbars on the side of the screen.

Choose something else:

- Choosing one value for a form: Segmented or RadioGroup.
- Turning several options on and off: ToggleGroup.

| Key | What it does |
|---|---|
| `Tab` | Moves from one button of the group to the next. |
| `Enter` or `Space` | Runs the button in focus. |
#### SplitButton

[API and examples](../ai/components/SplitButton.json)

How to use:

- Use it when one action is the usual one and a few variants of it are occasional: "Save" with "Save as draft" and "Save and close".
- List the variants in `options`; the main side runs `defaultOptionId`, or the first enabled option.
- Keep `loading` on while the action runs, as in Button.

Choose something else:

- The options are equally common: Menu, or separate buttons.
- Choosing a value, not running an action: Select or Combobox.

| Key | What it does |
|---|---|
| `Tab` | Moves from the main action to the arrow that opens the menu. |
| `Enter` or `Space` | On the main side, runs the action. On the arrow, opens the menu. |
| `↓` or `↑` | Moves between the options of the open menu. |
| `Home` or `End` | Goes to the first or last option. |
| `Escape` | Closes the menu and returns focus to the arrow. |
#### OAuthButton

[API and examples](../ai/components/OAuthButton.json)

How to use:

- Use it on sign-in and sign-up screens, one button per provider, stacked with the same width.
- Pick the provider with `provider`; the label and the logo come with it.
- Start the sign-in in `onClick` and keep `loading` on until the provider answers. Show the cancel or the error next to the buttons.
- The button does not authenticate: your application runs the OAuth flow.

Choose something else:

- Only Google: GoogleButton.
- Connecting an account to an integration after sign-in: ConnectorCard.

| Key | What it does |
|---|---|
| `Tab` | Moves from one provider to the next. |
| `Enter` or `Space` | Starts the sign-in. Nothing happens while it is loading. |
#### FabMenu

[API and examples](../ai/components/FabMenu.json)

How to use:

- Use it when the main action of the screen has three to five variants: new note, new photo, new list.
- List them in `actions` with short labels, and give the closed button a `label` ("Create").
- Handle the choice in `onSelect`.
- `placement="bottom-end"` fixes it to the lower corner of the screen.

Choose something else:

- Only one action: Fab.
- Places people visit, not actions: Sidebar or NavigationMenu.

| Key | What it does |
|---|---|
| `Enter` or `Space` | Opens the menu. |
| `↓` or `↑` | Moves between the actions. |
| `Home` or `End` | Goes to the first or last action. |
| `Escape` | Closes the menu and returns focus to the button. |
#### PropertyActionGroup

[API and examples](../ai/components/PropertyActionGroup.json)

How to use:

- Use it for the decision on one item: accept or decline, approve or reject, save or skip.
- Handle the choice in `onAction`. While your server answers, set `state` to processing; when it confirms, to done.
- Turn off an action that does not apply with `disabledActions`, and say why in `statusMessage`.
- Show only the buttons the decision has with `actions`: `["reject", "select"]` for approve or reject, with the text in `labels`. A button that exists but cannot be used now goes in `disabledActions`.

Choose something else:

- Deciding item after item by swiping cards: DecisionDeck.
- A single action: Button.

| Key | What it does |
|---|---|
| `Tab` | Moves between the available actions. |
| `Enter` or `Space` | Runs the action in focus. Nothing happens while it is processing. |
#### BulkActionBar

[API and examples](../ai/components/BulkActionBar.json)

How to use:

- Show it above a list or table while items are checked: pass `count`, the `actions` and `onClear`. With `count` at 0 it renders nothing.
- With `total` and `onSelectAll`, it offers "Select all N" when only part of the list is checked, as in Gmail and Drive.
- The first `maxVisible` actions stay as buttons; the rest go to a "More actions" menu. Mark delete and other actions that cannot be undone with `tone: "danger"` and confirm them with AlertDialog.
- With Table, add a first column whose `header` and `render` are Checkbox; keep the selected ids in state and pass `returnFocusRef` so clearing the selection puts the focus back on the table.
- `placement="floating"` fixes the bar at the bottom of the screen for long lists.

Choose something else:

- Actions on a single row: buttons or a Menu in that row.
- Actions that do not depend on a selection: Toolbar or ButtonGroup above the list.

| Key | What it does |
|---|---|
| `Tab` | Moves through the actions and "Clear selection". |
| `Enter` / `Space` | Runs the focused action. |
| `Esc` | Clears the selection, the same as "Clear selection". |

#### Reactions

[API and examples](../ai/components/Reactions.json)

How to use:

- Put it under a message, comment or post: pass `reactions` with `emoji`, `count` and `reacted`, and update them in `onToggle`. Each one is a toggle button that adds or removes the person's reaction.
- Pass `users` so the tooltip says who reacted ("Ana, Bruno and 3 more"), and `label` for emojis whose spoken name is unclear.
- With `onAdd`, an "Add reaction" button opens a grid of common emojis; pass `options` to offer your own set, such as votes.
- Set `picker="full"` to open the EmojiPicker instead, with search, category tabs and recent emoji.
- On a busy thread, set `max` so only the first reactions show and the rest stay behind "+N". Counts follow the locale ("1,280" in English, "1.280" in Portuguese).
- Use `disabled` to show the reactions without letting people change them, as in an archived thread.

Choose something else:

- A score from one to five: Rating.
- Picking one option among a few fixed ones: Segmented or ToggleGroup.
- A short follow-up question after an answer: FollowUp.

| Key | What it does |
|---|---|
| `Tab` | Moves through the reactions, "+N" and "Add reaction". |
| `Enter` or `Space` | Adds or removes your reaction, or opens the emoji picker. |
| `←` `→` `↑` `↓` in the picker | Moves between the emojis. |
| `Home` / `End` | Goes to the first or last emoji of the row in the picker. |
| `Esc` | Closes the picker and puts the focus back on "Add reaction". |

### Forms and choices

#### Combobox

[API and examples](../ai/components/Combobox.json)

How to use:

- Use it to pick one option from a long list, where typing a few letters is faster than scrolling: city, customer, product.
- Give it a `label` and, when it helps, a `hint` saying what can be searched ("Name or tax ID").
- Group long lists with `group` on each option, and add `description` or `avatar` when the label alone does not tell two options apart.
- Turn on `clearable` when "no choice" is a valid answer.
- Set `emptyMessage` to say what to do when nothing matches.

Choose something else:

- Fewer than about seven options: Select or RadioGroup.
- More than one choice: Multiselect.
- A list of actions, not values: Menu or Command.

| Key | What it does |
|---|---|
| `↓` or `↑` | Opens the list. With the list open, moves to the next or previous option. |
| `Home` or `End` | With the list open, goes to the first or last option. |
| `Enter` | Picks the highlighted option. |
| `Escape` | Closes the list and keeps the typed text. |
| `Tab` | Closes the list and moves on to the next field. |
#### Multiselect

[API and examples](../ai/components/Multiselect.json)

How to use:

- Use it to pick several options from a long list: tags, people, cities.
- Each choice becomes a chip in the field, with its own remove button. Limit how many show with `maxVisibleChips`; the rest becomes a "+N" count.
- Use `listPlacement="overlay"` when the list must not push the content below.
- Set `emptyMessage` to say what to do when nothing matches.
- For people, give each option `avatar` and a `description` with the role or e-mail; the search also reads the description.

Choose something else:

- Only one choice: Combobox.
- Up to about six options that fit on screen: Checkbox list or ToggleGroup.

| Key | What it does |
|---|---|
| `↓` or `↑` | Opens the list and moves between options. |
| `Home` or `End` | With the list open, goes to the first or last option. |
| `Enter` | Selects or clears the highlighted option. |
| `Backspace` | With the search empty, removes the last choice. |
| `Escape` or `Tab` | Closes the list. |
#### Mentions

[API and examples](../ai/components/Mentions.json)

How to use:

- Use it for comments, messages and notes where people tag someone: pass `options` with `id` and `label`, and the list opens when `@` is typed at the start of a word.
- For a big directory, pass `onSearch(query, trigger)` instead of `options`; it may return a Promise, and the list shows "Loading…" until it settles.
- For people and channels in the same field, pass `trigger={["@", "#"]}` and answer each trigger in `onSearch`.
- Save the mentions from `onChange(value, mentions)`: each one has the option `id` and its `start` and `end` in the text, ready to notify or to link.
- To edit a saved comment, pass the text in `defaultValue` with the same `options`: the names already in it come back highlighted.

Choose something else:

- One person picked from a list, with no free text: Combobox.
- Several people picked as chips: Multiselect.
- Free text with no mentions: Textarea.

| Key | What it does |
|---|---|
| `@` | Opens the suggestions; what follows filters them, ignoring accents and case. |
| `↓` `↑` | Moves between suggestions. |
| `Enter` / `Tab` | Inserts the highlighted suggestion. |
| `Esc` | Closes the suggestions and keeps the text. |
| `Backspace` / `Delete` | Inside a mention, removes the whole mention. |

#### SlashMenu

[API and examples](../ai/components/SlashMenu.json)

How to use:

- Use it where people write structured notes in a plain field: "/" at the start of a line, or after a space, opens the list of blocks.
- Pass the entries in `items`. An entry with `block` becomes its markdown ("## " for a heading, "- " for a list); give `insert` for your own text, such as a date or a signature.
- Group entries with `group` and add `keywords` so "/title" also finds "Heading". The search ignores accents and case.
- React to the choice with `onSelect`; keep the text with `value` and `onChange`, or start it with `defaultValue`.
- Inside a formatted editor, pass the same entries to `slashItems` of RichTextEditor, which applies the block itself.

Choose something else:

- Formatting with bold, links and lists as people type: RichTextEditor.
- People or channels after "@": Mentions.
- A palette of app commands opened from anywhere: Command.

| Key | What it does |
|---|---|
| `/` | Opens the list at the start of a line or after a space; what follows filters it. |
| `↓` `↑` | Moves between entries. |
| `Enter` / `Tab` | Puts the highlighted entry in place of "/text". |
| `Esc` | Closes the list and keeps the text. |
#### EmojiPicker

[API and examples](../ai/components/EmojiPicker.json)

How to use:

- Put it in a Popover next to a message field or a reaction button and insert the emoji you get in `onSelect`; set `autoFocus` so the search field takes the focus when the popover opens.
- The search finds emoji by English name and keyword ("party", "celebrate"), ignoring accents and case, and the result count is announced. Without a search, the tabs show one category at a time.
- Pass `recentKey` to keep recent emoji in local storage between visits; without it they last until the page reloads. The "Recent" tab appears after the first choice.
- Set `skinTones` to offer the six skin tones for hands and people; `onSelect` gets the emoji with the tone already applied.
- Pass `categories` to offer your own set, such as votes or status marks, each emoji with a `name` that screen readers read.
- In Reactions, use `picker="full"` to open it from "Add reaction" in place of the small grid.

Choose something else:

- Reacting to a message with a few common emoji: Reactions.
- Picking one option among a few fixed ones: Segmented or ToggleGroup.
- Inserting people or channels in the text: Mentions.

| Key | What it does |
|---|---|
| `Tab` | Moves between the search field, the selected tab, the grid and the skin tones, one stop each. |
| `↓` in the search | Goes to the grid. |
| `Enter` in the search | Picks the first result. |
| `Esc` in the search | Clears the search. |
| `←` `→` on the tabs | Moves to the previous or next category and shows it. |
| `←` `→` `↑` `↓` in the grid | Moves between the emoji; `↑` on the first row goes back to the search. |
| `Home` / `End` | Goes to the first or last emoji of the row; with `Ctrl`, of the grid. |
| `Enter` or `Space` | Picks the emoji in focus. |

#### PasswordInput

[API and examples](../ai/components/PasswordInput.json)

How to use:

- Use it for every password field. To sign in, the default is enough: `autoComplete` is "current-password" and password managers fill it.
- To create or change a password, add `showStrength` and the `rules` your service requires ("At least 8 characters", "One number"); `autoComplete` becomes "new-password" and each rule shows as met or not while typing.
- The strength comes from `passwordStrength`, a local function with no dependency: length, kinds of characters, repeats and common passwords. Use it on the server too, but keep the real check there.
- The eye button shows the password without taking the focus from the field, and a warning appears while Caps Lock is on. Screen readers hear the strength after a pause in typing, not on every key.

Choose something else:

- A one-time code sent by SMS or email: Otp.
- Any other text: Input.

| Key | What it does |
|---|---|
| `Tab` | Goes from the field to the eye button. |
| `Enter` / `Space` | On the eye button, shows or hides the password. |
#### TagsInput

[API and examples](../ai/components/TagsInput.json)

How to use:

- Use it for labels, topics, skills or a list of emails: each entry becomes a tag with Enter, comma or Tab, and pasting "a, b, c" creates three.
- Pass `validate` to refuse a tag with a message (an invalid email, for example); refused text stays in the field to fix. Duplicates are refused unless `allowDuplicates`, and `max` limits how many.
- With `suggestions`, a filtered list opens under the field; tags already added leave the list and new ones are still accepted.
- Keep the list in `value` with `onChange` to save it; screen readers hear "design added" and "design removed".

Choose something else:

- Choices only from a fixed list: Multiselect.
- One choice from a list: Combobox or Select.
- Filters that turn on and off above a list: Chip.

| Key | What it does |
|---|---|
| `Enter` / `,` / `Tab` | Turns the typed text into a tag; on an open list, Enter adds the highlighted suggestion. |
| `Backspace` | With the field empty, goes to the last tag; pressed again, removes it. |
| `←` `→` | Moves between the tags and back to the field. |
| `Delete` | Removes the focused tag. |
| `↓` `↑` | Opens the suggestions and moves between them. |
| `Esc` | Closes the suggestions. |
#### PhoneInput

[API and examples](../ai/components/PhoneInput.json)

How to use:

- Use it for phone numbers that can come from more than one country.
- Start with the country most people use in `country`, and limit the list with `countries` when only some apply.
- The Brazilian format is applied as people type. Validate other countries in your application.

Choose something else:

- A phone that is always from the same country, with no selector: Input with `type="tel"`.

| Key | What it does |
|---|---|
| `Tab` | Moves from the country to the number. |
| `↓` or `↑` on the country | Changes the country, as in a browser select. |
#### PaymentCardInput

[API and examples](../ai/components/PaymentCardInput.json)

How to use:

- Use it on a checkout page for card number, expiry and security code. Read `complete` and the digits in `onChange`, and hand them to your payment provider's tokenization; the component stores nothing, calls nothing and its inputs have no `name`, so a form does not post them.
- The brand comes from the first digits and sets the grouping (Amex 4-6-5) and the code length (Amex 4 digits). Luhn and the expiry date are checked on the device; errors appear only after leaving a field.
- Add `showName` when your provider asks for the name on the card. Put the amount and the pay button outside, and show the provider's refusal in `error`.
- In stories and tests, use only public test numbers such as 4242 4242 4242 4242.
- It stays out of the A2UI catalog: the card number and CVC never go through the agent's data model. For an agent screen, use a "Pay with card" action instead: an A2UI `Button` with an event your app handles by opening this field in its own screen.

Choose something else:

- A one-time code sent by SMS or e-mail: Otp.
- Pix, boleto or another method without card data: ChoiceCard to pick the method, and QRCode for the Pix code.

| Key | What it does |
|---|---|
| `Tab` | Moves through number, expiry, code and name. |
| `Backspace` in an empty field | Goes back to the previous field. |
| Typing the last digit | Moves on to the next field when the field is complete and valid. |
#### PostalCodeInput

[API and examples](../ai/components/PostalCodeInput.json)

How to use:

- Use it on address forms, so the street, district and city fill in from the postal code (CEP).
- Pass your lookup service in `lookup` and fill the other fields in `onAddressFound`.
- Like the other fields, it takes `label`, `hint`, `required` and `id`.
- The search runs when the CEP is complete and the field loses focus, or on the Search button. If it fails, people can still type the address.

Choose something else:

- An address outside Brazil, or a free search for places: Input or Combobox.
- Picking an area on a map: GeoAreaPicker.

| Key | What it does |
|---|---|
| `Tab` | Moves from the field to the Search button. Leaving a complete CEP also starts the search. |
| `Enter` or `Space` on Search | Searches the CEP. |
#### ColorField

[API and examples](../ai/components/ColorField.json)

How to use:

- Use it wherever people pick a color: theme editors, labels, charts. The value is always `#rrggbb`.
- The swatch opens the picker with hue, saturation and lightness; the field next to it takes a typed hexadecimal and checks it.
- Pass the theme colors in `presets` so the usual choices are one click away.

Choose something else:

- A choice among a few named colors: Segmented or RadioGroup.
- A token value that is not a color, such as a font or a radius: Input or Select.

| Key | What it does |
|---|---|
| `Tab` | Moves from the swatch to the hexadecimal field. |
| `Enter` or `Space` on the swatch | Opens or closes the picker. |
| `←` `→` `↑` `↓` on a slider | Changes hue, saturation or lightness. |
| `Enter` in the field | Applies the typed color. |
| `Esc` | Closes the picker. |
#### Rating

[API and examples](../ai/components/Rating.json)

How to use:

- Show the score of a product, place or answer with `readOnly`, `value` and `count`. Fractions such as 4.5 fill part of a star.
- Without `readOnly` it becomes a radio group: people pick from 1 to `max`, and clicking the chosen star again clears it.
- Keep the number next to the stars (`showValue`) when the exact score matters; stars alone round in people's heads.
- `showLabel` shows the label above the stars, as in a review summary; without it the label is only read aloud.

Choose something else:

- A score with no stars, such as an NPS or a percentage: Stat or ScoreGauge.
- A choice among named levels: Segmented or RadioGroup.

| Key | What it does |
|---|---|
| `Tab` | Moves into the group, onto the chosen star. |
| `←` `→` `↑` `↓` | Changes the rating by one star. |
| `Home` / `End` | Goes to the lowest or highest rating. |
| `Delete` / `Backspace` | Clears the rating, like a click on the chosen star. |
#### Quote

[API and examples](../ai/components/Quote.json)

How to use:

- Pass the quoted text without quotation marks; the component draws the mark in the testimonial variant.
- `variant="block"` sits inside an article with the line on the left; `variant="pull"` is a testimonial with photo or initials.
- Put the role, company or origin in `source`, so the quote can be checked.

Choose something else:

- A tip or warning that is not someone's words: Callout.
- A chat message: Message or Bubble.

| Key | What it does |
|---|---|
| — | The quote does not receive focus. Screen readers read it as a block quotation with its author. |
#### KeyValueList

[API and examples](../ai/components/KeyValueList.json)

How to use:

- Use `layout="rows"` for a short list in a narrow column, with the value aligned to the right.
- Use `layout="columns"` for specs read at a glance; the grid fills the width with pairs of at least 150px.
- Put conditions in `hint` ("per month", "includes shipping") instead of crowding the value.
- `title` heads the list, such as "Order #48213", and names it for screen readers.

Choose something else:

- Many rows with sorting or filters: Table.
- One number in the spotlight: Stat.

| Key | What it does |
|---|---|
| — | The list does not receive focus. Screen readers announce each value with its label. |
#### ComparisonTable

[API and examples](../ai/components/ComparisonTable.json)

How to use:

- Pass the option names in `options` and, in each row, one value per option in the same order: `true`, `false` or text.
- `highlight` takes the index of the recommended option; it gets a badge and a tinted column.
- Keep two to four options. On narrow screens the table scrolls sideways and the criterion column stays fixed.

Choose something else:

- Rows of records to sort or filter: Table.
- A choice the person makes right there: ChoiceCard or PlanCard.

| Key | What it does |
|---|---|
| `Tab` | Focuses the scrollable table. |
| `←` `→` | Scrolls the columns when the table is wider than the screen. |
#### Agenda

[API and examples](../ai/components/Agenda.json)

How to use:

- Pass `start` and `end` in ISO 8601. A date with no time ("2026-11-25") is an all-day event and keeps that day in any time zone.
- Set `timezone` when the times belong to a place, such as a conference city; otherwise the device's zone is used.
- With `onEventClick`, each event becomes a button that opens its details.
- `title` heads the card. With `from` and `to` ("YYYY-MM-DD"), every day of the range shows up and days without events read "Nothing scheduled".

Choose something else:

- Milestones and steps without clock times: Timeline.
- Picking a date or a slot: Calendar, DatePicker or VisitSchedulePicker.

| Key | What it does |
|---|---|
| `Tab` | Moves between events when they are clickable. |
| `Enter` or `Space` | Opens the focused event. |
#### EntityCard

[API and examples](../ai/components/EntityCard.json)

How to use:

- Fill only what the item has: every field except `title` is optional and the card closes the gaps.
- The first action is the main one; keep at most three.
- For a person or a company, `imageShape="avatar"` or `"logo"` puts a small round photo or a square logo above the title instead of a cover.
- `layout="horizontal"` puts the photo on the left for lists; on screens under 420px it stacks again.
- Without `image` the card becomes compact: `category` and `badge` share the first line, as in a chat answer or a search result.

Choose something else:

- A property listing with real estate fields: PropertyCard.
- A link to an outside page: LinkCard.

| Key | What it does |
|---|---|
| `Tab` | Moves between the card actions. |
#### ImageGallery

[API and examples](../ai/components/ImageGallery.json)

How to use:

- Every photo needs `alt`: in a gallery the photo is the content.
- `columns` sets the grid at full width; under 560px it drops to two columns.
- `layout="featured"` keeps three columns of square photos at any width, the first one two by two, with captions on the photos. Six photos close the grid with no gap.
- The viewer is a dialog: focus stays inside, `Esc` closes it and focus goes back to the photo.
- The viewer has its own close button in the corner; the screen does not add one.

Choose something else:

- One photo at a time in the spotlight: Carousel.
- Property photos with counter and full screen: PropertyMedia.

| Key | What it does |
|---|---|
| `Tab` | Moves between photos. |
| `Enter` or `Space` | Opens the focused photo. |
| `←` `→` in the viewer | Previous or next photo. |
| `Esc` | Closes the viewer. |
#### Video

[API and examples](../ai/components/Video.json)

How to use:

- Pass a video file or a YouTube or Vimeo address in `src`; the component detects which one.
- YouTube opens on the cookie-free domain and Vimeo with do-not-track. Without `poster`, YouTube uses the video's own thumbnail.
- For video files, add WebVTT `captions` whenever there is speech.

Choose something else:

- Audio only: AudioPlayer.
- Several photos: ImageGallery or Carousel.

| Key | What it does |
|---|---|
| `Tab` | Focuses the play button. |
| `Enter` or `Space` | Starts the video; the player controls take over from there. |
#### AudioPlayer

[API and examples](../ai/components/AudioPlayer.json)

How to use:

- Pass `duration` in seconds when you know it, so the total shows before the file loads.
- The file only downloads when the person presses play (`preload="none"`).
- Use `description` for episode, author or date; `artwork` takes a square cover.
- `playbackRates={[1, 1.5, 2]}` adds a speed button. To mirror it in a MiniPlayer, keep `playing` with `onPlayingChange` and the position with `onTimeUpdate`.

Choose something else:

- Recording a voice note: VoiceRecorder.
- Video: Video.

| Key | What it does |
|---|---|
| `Tab` | Moves between play, back, timeline and forward. |
| `Enter` or `Space` | Plays or pauses. |
| `←` `→` on the timeline | Moves one second. |
#### LinkCard

[API and examples](../ai/components/LinkCard.json)

How to use:

- Pass what you already have about the page; the component never fetches the address to fill the card.
- Without `favicon`, it shows the first letter of the domain instead of calling a third-party icon service.
- Opens in a new tab by default and tells screen readers so.

Choose something else:

- A source inside a sentence: Citation.
- An item with price and actions: EntityCard.

| Key | What it does |
|---|---|
| `Tab` | Focuses the card. |
| `Enter` | Opens the link. |
#### Citation

[API and examples](../ai/components/Citation.json)

How to use:

- Place it right after the sentence it supports, numbered in the order the sources appear.
- Put the excerpt that backs the sentence in `snippet`, so the person checks it without leaving the page.
- Repeat the same number when the same source supports another sentence.

Choose something else:

- A full preview of a page: LinkCard.
- An explanation of a term: Tooltip or HoverCard.

| Key | What it does |
|---|---|
| `Tab` | Focuses the marker and opens the source. |
| `Enter` or `Space` | Pins or closes the source. |
| `Esc` | Closes the source. |
#### FollowUp

[API and examples](../ai/components/FollowUp.json)

How to use:

- Show two to four suggestions right under the assistant's answer.
- Write each one as the person would say it. When the message sent should be longer, use `{ label, message }`.
- `onSelect` receives the message; your app sends it like any other message.

Choose something else:

- Filters that change the current view: Chip or ToggleGroup.
- Actions on an item: Button or ButtonGroup.

| Key | What it does |
|---|---|
| `Tab` | Moves between suggestions. |
| `Enter` or `Space` | Sends the focused suggestion. |
#### Calendar

[API and examples](../ai/components/Calendar.json)

How to use:

- Use it when the calendar stays open on the screen: booking, availability, a period for a report.
- Use `mode="range"` for start and end, with `numberOfMonths={2}` so both fit side by side.
- Block the days that cannot be chosen with `min` and `max`.
- Turn off single days, such as sold-out nights or holidays, with `isDateDisabled`; they stay focusable and are read as unavailable.
- Set `weekStartsOn` and `locale` for the country of the people using it.
- To show a price per night or another short note under each day, pass `dayInfo`. Write `label` the way it should be read ("R$ 420 per night") and use `tone: "positive"` for the cheapest days.

Choose something else:

- A date inside a form, where the calendar opens from a field: DatePicker.
- Days with available times: SchedulePicker.

| Key | What it does |
|---|---|
| `←` or `→` | Moves one day. |
| `↑` or `↓` | Moves one week. |
| `PageUp` or `PageDown` | Goes to the previous or next month. |
| `Enter` or `Space` | Selects the day in focus. |
#### ChoiceCard

[API and examples](../ai/components/ChoiceCard.json)

How to use:

- Use it for choices that need more than a label to decide: plans with price, delivery options with deadline, templates with a preview.
- Put the cards inside ChoiceCardGroup and give the group a `label` with the question.
- Use `mode="single"` when only one can be chosen, and `mode="multiple"` when several can.
- Set `columns` by how many fit side by side; `columns={1}` stacks them on mobile.

Choose something else:

- Short options that a label explains: RadioGroup or Checkbox.

| Key | What it does |
|---|---|
| `Tab` | Enters the group and leaves it on the next Tab. |
| `←` `→` `↑` `↓` | Moves between the cards. With `mode="single"`, also selects. |
| `Home` or `End` | Goes to the first or last card. |
| `Enter` or `Space` | Selects the card in focus, or clears it with `mode="multiple"`. |
#### FileUpload

[API and examples](../ai/components/FileUpload.json)

How to use:

- Use it to attach files to a form: documents, photos, spreadsheets.
- Say what is accepted in `accept` and `maxSize`, and repeat it in `hint` ("PDF or JPG, up to 10 MB").
- Turn on `multiple` when more than one file makes sense, and cap the total with `maxFiles`.
- Your application uploads the files. While it does, pass `state` and `progress`, or `fileProgress` with one number per file; if it fails, show `errorMessage` with what to do.

Choose something else:

- A voice message: VoiceRecorder.
- Showing photos already uploaded: MediaGallery.

| Key | What it does |
|---|---|
| `Tab` | Moves to the choose button, then to the remove button of each file. |
| `Enter` or `Space` | Opens the system's file window, or removes the file in focus. |
#### DatePicker

[API and examples](../ai/components/DatePicker.json)

How to use:

- Use it for a date inside a form: birth date, due date, start of a booking.
- Give it a `label` and block the days out of range with `min` and `max`. Weekends, holidays and sold-out days go off with `isDateDisabled`.
- People pick the date in the calendar; there is no typing. For dates far away, such as birth dates, offer separate fields.

Choose something else:

- A calendar always open on screen: Calendar.
- Day and time of a booking: SchedulePicker.

| Key | What it does |
|---|---|
| `Enter` or `Space` | Opens the calendar. |
| Calendar keys | Same as Calendar. Choosing a day closes it and returns focus to the field. |
| `Escape` | Closes the calendar without changing the date. |
#### TimePicker

[API and examples](../ai/components/TimePicker.json)

How to use:

- Use it for a time inside a form: start of a meeting, pickup time, opening hours.
- The value is always `"HH:mm"` in 24h; the field shows it as the language writes it, `21:00` in pt-BR and `9:00 PM` in en.
- People can type `9`, `930`, `9:30` or `21h`, or pick from the list. Set `step` for the gap between times in the list and `min` and `max` for the allowed range.
- For meetings across countries, pass `timeZone` and `timeZones`: the list shows each zone with its name and offset, such as `GMT-3`. Turn on `showLocalTime` to show the same time in the zone of the person's device.

Choose something else:

- Only a date: DatePicker or Calendar.
- Day and time of a booking, with the free slots: SchedulePicker.
- A duration, such as 30 minutes: NumberInput or Select.

| Key | What it does |
|---|---|
| `↓` or `↑` | Opens the list on the current time, then moves one time. |
| `PageUp` or `PageDown` | With the list open, moves one hour. |
| `Home` or `End` | With the list open, goes to the first or last time; closed, moves the cursor in the text. |
| `Enter` | Applies the time in focus in the list, or the typed time. |
| `Esc` | Closes the list and drops what was typed. |

#### VariantPicker

[API and examples](../ai/components/VariantPicker.json)

How to use:

- Use one per attribute on a product page: `type="swatch"` for colors, with `color` (or `image` for a pattern) from the product data, and the default `type="text"` for sizes.
- Keep the choice in state with `value` and `onChange`; the title shows it next to `label` ("Color: Navy").
- Mark out-of-stock options with `unavailable`: they stay in the list, crossed out, focusable and read as "sold out", but cannot be chosen.
- For color and size together, work out the sold-out combinations in your app from the chosen color, and clear the size when it no longer exists.
- Set `allowUnavailable` to let people pick a sold-out option and offer "notify me"; use `hint` for short notes such as "Only 2 left".

Choose something else:

- Picking a plan or an option with a description: ChoiceCard.
- A few fixed options that are not product variants: Segmented or RadioGroup.
- Many sizes or variants in a long list: Select.

| Key | What it does |
|---|---|
| `Tab` | Moves into the group, on the chosen option, and out of it in one stop. |
| `→` `↓` / `←` `↑` | Moves to the next or previous option and chooses it; a sold-out option only gets the focus. |
| `Home` / `End` | Goes to the first or last option. |
| `Space` | Chooses the option in focus. |

#### InstallmentPicker

[API and examples](../ai/components/InstallmentPicker.json)

How to use:

- Use it at checkout to choose how many installments to pay: each option shows the installment ("12x of R$ 41.58"), whether it is interest-free or the monthly rate, and the total.
- Pass `amount` with `monthlyRate`, `interestFreeUpTo` and `maxInstallments` to compute the options with the Price table, or pass the `options` your payment provider returns.
- `computeInstallments` is exported and works in cents: interest-free installments round down and the first one takes the remainder, so the total is the exact amount; with interest, the installment rounds to the nearest cent and the total is installment × count.
- Leave out installments that are too small with `minInstallmentAmount`, and set `currency` for amounts other than reais; the amounts follow the page locale.
- Use `variant="compact"` in a narrow column or an order summary: the options become a select.

Choose something else:

- Picking a plan or a payment method with a description: ChoiceCard.
- Typing an amount: NumberInput.
- Card details: PaymentCardInput.

| Key | What it does |
|---|---|
| `Tab` | Moves into the group, on the chosen option, and out of it in one stop. |
| `→` `↓` / `←` `↑` | Moves to the next or previous option and chooses it. |
| `Space` | Chooses the option in focus. |

#### GuestPicker

[API and examples](../ai/components/GuestPicker.json)

How to use:

- Use it in a booking search or a reservation form to say how many people come: the button shows the summary ("2 adults, 1 child, 1 pet") and opens a panel with one row per kind of guest.
- Each row is a NumberInput with a short description ("Ages 13 or above"). Pick the rows and their limits with `categories`, passing ids ("adults") or objects with `min`, `max`, `label` and `description`.
- Set `maxTotal` for the most guests the place takes. Adults and children count toward it, infants and pets do not; change that per row with `countsTowardTotal`. The + buttons turn off at the limit and the limit is announced.
- With `requireAdult` (on by default), adding a child, an infant or a pet when there are no adults adds one adult and says so to screen readers.
- Words and plurals ("1 child", "2 children") follow the page locale with Intl.PluralRules.
- Rooms or beds go in a row of your own: any other `id` with `label` and `unit` (`{ one: "room", other: "rooms" }`). It does not count as a guest nor need an adult.

Choose something else:

- A single quantity, such as items in a cart: NumberInput.
- Picking the dates of the stay: DatePicker.
- Seats with a position on a map: SeatMap.

| Key | What it does |
|---|---|
| `Enter` / `Space` | On the button, opens the panel on the first row. |
| `Tab` | Moves between the rows and to the Done button. |
| `↑` / `↓` | Adds or removes one guest in the row in focus. |
| `Escape` | Closes the panel and goes back to the button. |

#### ModifierGroup

[API and examples](../ai/components/ModifierGroup.json)

How to use:

- Use it on a menu item screen for each question about the item: doneness, side, extras, sauces. Put the required groups first (`requiredFirst` sorts them and keeps the order inside each part).
- The mode comes from the rules: `min` and `max` 1 is a radio; any other limit is checkboxes, and with `max` 1 choosing another option swaps the choice; an option with `max` above 1 turns the group into quantity steppers (NumberInput). The rule is written under the name ("Required · choose 1", "Choose up to 2").
- `freeCount` makes that many units free, always the cheapest ones, whatever order they were chosen in.
- An option with `groups` opens them under it while it is chosen ("Sauce for the fries"); clearing the option clears what was chosen inside. Option ids must be unique in the whole tree, because `value` is one flat map of id to units.
- `soldOut` options keep the focus and are read as sold out, but cannot be chosen.
- The screen checks the rules with `validateModifiers` when the person taps Add, passes the message in `error` (and `groupErrors` for groups inside options), scrolls to the first group with a problem and puts the focus there. `modifiersPrice` gives the extras price for the total.

Choose something else:

- One choice that is not about a menu item, such as a plan: RadioGroup or ChoiceCard.
- Color or size of a product: VariantPicker.
- A single quantity, such as items in a cart: NumberInput.

| Key | What it does |
|---|---|
| `Tab` | Moves into the group and between the quantity fields. |
| `↑` / `↓` | Moves between the options of a radio group, or adds and removes one unit in a quantity field. |
| `Space` | Checks or clears the option in focus. |

#### SignaturePad

[API and examples](../ai/components/SignaturePad.json)

How to use:

- Use it where a person signs on the screen: a lease, a delivery receipt, a consent form. Put `signer` under the line when you know who signs.
- `onChange` gets the signature after each stroke, Undo, Clear or typed letter, and null when nothing is left. A drawn signature is a list of strokes in a 600 × 200 space, the same on web and mobile; `signatureToSvg` turns any value into an SVG to store or send.
- "Type the name" is the way in for people who cannot draw with a mouse or finger, and for screen readers. Leave it on (`allowTyped`) unless the document requires a drawn signature.
- With `required`, an empty pad says "Sign to continue" after the person tried; keep the submit button disabled until there is a value.

Choose something else:

- Agreeing to terms without a signature: Checkbox.
- A name typed as plain text: Input.

| Key | What it does |
|---|---|
| `Tab` | Moves between Draw, Type the name, the name field, Undo and Clear. |
| `Enter` / `Space` | Chooses Draw or Type the name, or presses Undo and Clear. |

#### PropertyPicker

[API and examples](../ai/components/PropertyPicker.json)

How to use:

- Use it in the header or side panel of a task or a ticket, where people change status, priority, assignee, date and labels without opening a form.
- List the properties in `properties`, each with `type`, `label` and its `options`; a priority without options gets the five levels from No priority to Urgent.
- Keep the values with `value` and `onChange`, which also says which property changed; a `label` property holds a list and its menu stays open while people pick.
- Give each property a `shortcut` (such as "s" for status): with focus in the row, the key opens its menu, and the key shows in the menu. Options can have their own `shortcut`, such as "1" to "6".
- Use `layout="vertical"` in a side panel, with each name beside its button.

Choose something else:

- One choice inside a form, with a visible label: Select or Combobox.
- Many records edited in a table: DataGrid.
- A date alone: DatePicker.

| Key | What it does |
|---|---|
| `Enter` / `Space` | Opens the menu of the property in focus. |
| shortcut key | Opens the menu of its property while focus is inside the row. |
| `↓` `↑` | Moves through the options while the search has focus. |
| `Enter` | Picks the highlighted option; on labels, adds or removes it and keeps the menu open. |
| `Esc` | Closes the menu and returns the focus to the property. |
#### KeyValueEditor

[API and examples](../ai/components/KeyValueEditor.json)

How to use:

- Use it for environment variables, secrets and other name and value pairs of a project or a service.
- Pass `value` and `onChange` with a list of `{ key, value }`; give `label` the name of the list ("Environment variables").
- For pairs that are not variables, such as file metadata, rename the columns and the button with `keyLabel`, `valueLabel` and `addLabel`.
- Keys must be variable names: letters, digits and "_", not starting with a digit. A wrong key and a key already in the list are marked on the field and read with the error. Change the rule with `keyPattern`.
- Saved values stay hidden behind an eye button, like MaskedValue, and are not in the page until shown. Set `secret: false` on a pair, or `maskValues={false}`, for values that are not secret.
- People can paste a whole .env into a key field or into "Paste .env": each `KEY=value` line becomes a row, comments, quotes and `export` are accepted, and a key already in the list gets the new value.
- Turn on `allowExport` to offer "Copy as .env". Adding, removing and pasting are announced, and focus never gets lost when a row goes away.

Choose something else:

- Pairs to read, not to edit: KeyValueList.
- One secret value to show and hide: MaskedValue.
- A fixed form with known fields: Input with Field.

| Key | What it does |
|---|---|
| `Tab` | Moves through each key, value or eye button and remove button, then the buttons below the list. |
| `Enter` / `Space` on the eye button | Shows or hides the value. |
| `Ctrl` + `V` / `⌘` + `V` in a key field | Pastes a .env as rows when the text has several lines or starts with `KEY=`. |
| `Escape` | Closes the "Paste .env" panel and returns to its button. |

#### InlineEdit

[API and examples](../ai/components/InlineEdit.json)

How to use:

- Use it for text people change often without opening a form: the title of a card, a project name, a short description.
- Give `label` the name of the text ("Title"): the button reads "Edit title: Launch plan" and the field is named "Title".
- In a table cell where one click selects the row, use `activateOn="doubleClick"`.
- For the title of a page or a section, set `headingLevel` (1 for the page title): the text stays editable and is still the heading screen readers jump to.
- Keep the saved text with `value` and `onConfirm`, or start it with `defaultValue`. Return a Promise from `onConfirm` to show "Saving…"; if it rejects, the field stays open with the error.
- Block bad text with `validate`, which returns the message to show; it is read aloud and the field stays open.
- Set `multiline` for longer text: Enter adds a line and Ctrl or Cmd + Enter saves. Use `size="lg"` for a page title.
- Leaving the field saves; set `confirmOnBlur={false}` to cancel instead. Without a value it shows `placeholder`.

Choose something else:

- Several fields saved together: a form with Input and Button.
- Text that is never edited in place: plain text or Truncate.
- Free text with formatting or mentions: Mentions or Textarea.

| Key | What it does |
|---|---|
| `Enter` / `F2` | Opens the field on the text in focus. |
| `Enter` | Saves the text; in `multiline`, adds a line. |
| `Ctrl` / `Cmd` + `Enter` | Saves the text in `multiline`. |
| `Esc` | Cancels, brings back the saved text and returns the focus to it. |
### Navigation

#### Breadcrumb

[API and examples](../ai/components/Breadcrumb.json)

How to use:

- Use it at the top of a page that sits deep in a hierarchy, so people see where they are and go back up: Projects / Refy / Settings.
- Each level except the last is a link; the last one is the current page.
- Long paths fold the middle into a menu after `collapseAfter` levels.
- When the path does not fit its width, as on a phone, the middle levels also go into that menu and the current page wraps to a second line instead of being cut.
- Where the parent level is part of what the page says, as in site navigation, pass `fit="wrap"`: no level goes into the menu, the trail wraps to a new line and every earlier level stays a link.
- In the menu, each hidden level is still a link: it opens in a new tab and shows the address.

Choose something else:

- Switching between sections at the same level: Tabs or NavigationMenu.
- Steps of a flow: WizardStepper.

| Key | What it does |
|---|---|
| `Tab` | Moves from one level to the next. |
| `Enter` | Opens the level in focus. On the folded part, opens the menu with the hidden levels. |
#### Tabs

[API and examples](../ai/components/Tabs.json)

How to use:

- Use it to split related content of the same page into parts that people see one at a time: Overview, Activity, Settings.
- Keep the labels short, in two or three words, and start with the tab most people need.
- Use `variant="pill"` inside cards and panels, and `wrap` when the tabs do not fit on one line.

Choose something else:

- Switching the view of the same data (list, grid): Segmented.
- Going to another page of the app: NavigationMenu or Sidebar.

| Key | What it does |
|---|---|
| `Tab` | Enters the tab list on the active tab, and the next Tab goes to the content. |
| `←` or `→` | Opens the previous or next tab. With `orientation="vertical"`, use `↑` or `↓`. |
| `Home` or `End` | Opens the first or last tab. |
#### NavCard

[API and examples](../ai/components/NavCard.json)

How to use:

- Use it for a destination that needs a line of context: a project, a settings area, the next page of a guide.
- With `href` it is a link; without it, a button that runs `onClick`.
- Mark the page people are on with `current`. Use `variant="dashed"` for "Create new…" at the end of a list.
- Put an `Avatar` or icon in `leading`, and a count or role in `meta`.

Choose something else:

- An action that changes data: Button.
- Content with image to read, not a destination: ContentCard.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the card. A disabled card is skipped. |
| `Enter` | Opens the destination. Without `href`, `Space` also works. |
#### SettingsSubnav

[API and examples](../ai/components/SettingsSubnav.json)

How to use:

- Use it on the left of a settings screen, to move between its areas: Profile, Team, Billing, Security.
- Split long lists with `groups`, and mark the area open with `activeHref`.
- Pass your router's link in `renderLink`, so the navigation does not reload the page.
- Without routes, pass `onChange` with `defaultActiveHref`: the click marks the area and you show its panel.

Choose something else:

- Steps that must be followed in order: WizardStepper.
- Sections of the same long page: TableOfContents.

| Key | What it does |
|---|---|
| `Tab` | Moves from one area to the next. |
| `Enter` | Opens the area in focus. |
#### TableOfContents

[API and examples](../ai/components/TableOfContents.json)

How to use:

- Use it next to a long page, such as documentation or terms, to jump between its sections.
- List the sections in `items`, in the order of the page, with the `id` of each heading.
- Turn on `scrollSpy` to mark the section being read, and `sticky` to keep the list on screen while scrolling.
- On a phone, use `orientation="horizontal"`: the sections become one row that scrolls sideways, sticks to the top with `sticky` and brings the active section into view, as the category bar of a menu. On a wide screen keep the side rail.

Choose something else:

- Going to other pages: SettingsSubnav or Sidebar.
- Switching views that replace each other in the same place: Tabs.

| Key | What it does |
|---|---|
| `Tab` | Moves from one section to the next. |
| `Enter` | Jumps to the section. |
#### WorkspaceSwitcher

[API and examples](../ai/components/WorkspaceSwitcher.json)

How to use:

- Use it at the top of the sidebar when the same person works in several workspaces or companies.
- Pass the list in `workspaces` and switch the data of the app in `onChange`; show an error if the switch fails.
- Use `compact` when the sidebar is collapsed: only the avatar shows.

Choose something else:

- The account of the person, with profile and sign out: UserMenu.

| Key | What it does |
|---|---|
| `Enter` or `Space` | Opens the list. |
| Typing | Filters the workspaces by name. |
| `↓` or `↑` | Moves between the results. |
| `Enter` | Switches to the highlighted workspace. |
| `Escape` | Closes the list and returns focus to the button. |
#### UserMenu

[API and examples](../ai/components/UserMenu.json)

How to use:

- Use it for the account of the person signed in: profile, settings and sign out.
- Put it at the end of the top bar with `compact` (avatar only), or at the foot of the sidebar with `side="top"`, showing name and e-mail.
- Change the items in `entries` and handle them in `onSelect`. Signing out is your application's job.

Choose something else:

- Switching company or workspace: WorkspaceSwitcher.

| Key | What it does |
|---|---|
| `Enter` or `Space` | Opens the menu. |
| `↓` or `↑` | Moves between the items. |
| `Home` or `End` | Goes to the first or last item. |
| `Escape` | Closes the menu and returns focus to the button. |
#### HelpMenu

[API and examples](../ai/components/HelpMenu.json)

How to use:

- Use it in the top bar to gather help: documentation, keyboard shortcuts, contact support.
- Change the items in `entries` and open each one in `onSelect`.

Choose something else:

- Help about one field: HelpField.
- A guided first visit: GuidedTour.

| Key | What it does |
|---|---|
| `Enter` or `Space` | Opens the menu. |
| `↓` or `↑` | Moves between the items. |
| `Escape` | Closes the menu and returns focus to the button. |
#### WizardStepper

[API and examples](../ai/components/WizardStepper.json)

How to use:

- Use it at the top of a flow split into steps that follow an order: sign-up, checkout, onboarding.
- Pass the `steps` and the `current` one. By default people can go back to done steps but not skip ahead; `allowFutureNavigation` lets them.
- Give the flow a `label` ("Create account"), which names the progress for screen readers. When the step names no longer fit, it turns compact by itself: "Step 2 of 7", the step name, one segment per step, the next step and a list to go back.
- Check the fields of a step before moving on: the stepper does not validate.

Choose something else:

- Questions asked one at a time: Questionnaire.
- Areas with no order: SettingsSubnav or Tabs.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the steps people can open. |
| `←` or `→` | Moves between those steps. |
| `Home` or `End` | Goes to the first or last of them. |
| `Enter` or `Space` | Opens the step in focus. |
#### Menu

[API and examples](../ai/components/Menu.json)

How to use:

- Use it for actions about one thing that do not fit on screen: the "more" of a row, of a card or of a header.
- Write each item as a verb ("Rename", "Duplicate"), separate groups with a separator, and leave the action that deletes for last.
- Open it from an IconButton or Button and handle the choice in `onSelect`.
- It has one level only: no submenus.

Choose something else:

- Choosing a value for a form: Select or Combobox.
- Right-click on an area: ContextMenu.
- Searching among many commands: Command.

| Key | What it does |
|---|---|
| `↓` or `↑` | Moves between the items. |
| `Home` or `End` | Goes to the first or last item. |
| A letter | Goes to the next item that starts with it. |
| `Enter` or `Space` | Runs the item. |
| `Escape` or `Tab` | Closes the menu. |
#### Menubar

[API and examples](../ai/components/Menubar.json)

How to use:

- Use it for a toolbar of menus in a tool-like app: File, Edit, View.
- Pass the menus in `items` and handle the commands in `onSelect`. Name the bar with `label`.

Choose something else:

- Navigation of a site: NavigationMenu.
- One menu of actions: Menu.

| Key | What it does |
|---|---|
| `←` or `→` | Moves between the menus of the bar. |
| `Home` or `End` | Goes to the first or last menu. |
| `Enter` or `Space` | Opens the menu. Inside it, the keys of Menu apply. |
#### NavigationMenu

[API and examples](../ai/components/NavigationMenu.json)

How to use:

- Use it for the main navigation of a site or a simple app, at the top: Product, Docs, Pricing.
- Pass the `items` and mark the page open with `activeId`. Group related pages under one item with a panel.
- Give each entry of a panel a `description` line.

Choose something else:

- An app with many areas: Sidebar.
- Actions, not places: Menu.

| Key | What it does |
|---|---|
| `Tab` | Moves from one item to the next. |
| `Enter` | Opens the page, or the panel of a group. On a group, `Space` also works. |
### Feedback and states

#### Callout

[API and examples](../ai/components/Callout.json)

How to use:

- Use it for a message about the page or the section it sits in: a limit about to end, a change of rules, a tip.
- Choose the `tone` by meaning, write a short `title`, and say what to do in the text.
- Put the action in `action` ("Upgrade plan"). Use `dismissible` only when the message can really be ignored.

Choose something else:

- A short result after an action ("Saved"): Toast or Snackbar.
- A decision people must take before going on: AlertDialog.
- The error of one field: the `error` of the field.

| Key | What it does |
|---|---|
| `Tab` | Moves to the action and to the close button, when there are. |
| `Enter` or `Space` | Runs the action in focus, or closes the message. |
#### EmptyState

[API and examples](../ai/components/EmptyState.json)

How to use:

- Use it where a list or area has nothing to show: first visit, a search with no results, a finished queue.
- Say why it is empty in the `title` and what to do in the `message`: "No invoices yet" / "Invoices show up here after the first sale".
- Offer the next step in `action`: create the first item, or clear the filters.

Choose something else:

- Content still loading: Skeleton.
- Something failed: Callout with `tone="danger"`.

| Key | What it does |
|---|---|
| `Tab` | Moves to the action, when there is one. The message does not receive focus. |
#### UsageMeter

[API and examples](../ai/components/UsageMeter.json)

How to use:

- Use it in plan and billing screens to show what was used of a limit: credits, storage, seats.
- Pass `label`, `used`, `limit` and `unit`. Put the detail in `meta` ("8 analyses this month").
- The color changes by itself at `warnAt` and `criticalAt`. Next to it, offer what to do when it is about to run out.
- For a load in percent, such as CPU, use `display="percent"`: it writes only "42%".

Choose something else:

- Progress of a task: ProgressBar.
- A number with a trend, with no limit: Stat.

| Key | What it does |
|---|---|
| — | The meter does not receive focus. Screen readers read the name, the value and the limit. |
#### Toast

[API and examples](../ai/components/Toast.json)

How to use:

- Use it for the result of an action that does not need a decision: "Invoice sent", "Copied".
- Put ToastRegion once in the app and keep the list of toasts in your state; remove them in `onDismiss`.
- Add an action when it helps, such as "Undo". The toast stays while the pointer or the focus is on it.
- Clicking the action runs `action.onClick` and closes the toast, which calls `onDismiss`: remove it from your list there, not in `action.onClick`.
- `position` takes a corner or the middle of an edge: `bottom-center` and `top-center`.

Choose something else:

- An error in a field: the `error` of the field.
- A message that must stay on the page: Callout.
- A decision: AlertDialog.

| Key | What it does |
|---|---|
| `Tab` | Moves to the action and to the close button of the toast. |
| `Enter` or `Space` | Runs the action or closes the toast. |
#### Snackbar

[API and examples](../ai/components/Snackbar.json)

How to use:

- Use it for a short result at the edge of the screen, with an optional action such as "Undo" or "View".
- Your application decides where it appears and when it leaves; it does not close by itself.
- Keep the text to one line and the action to one verb.

Choose something else:

- Several messages that stack and close by time: Toast.
- A message tied to a section of the page: Callout.

| Key | What it does |
|---|---|
| `Tab` | Moves to the action, when there is one. |
| `Enter` or `Space` | Runs the action. |
#### NotificationBell

[API and examples](../ai/components/NotificationBell.json)

How to use:

- Use it in the top bar to show what is new for the person, with the count of unread items on the bell.
- Pass the `items` from your server. Open the related page in `onItemClick` and mark everything read in `onMarkAllRead`, updating the items and the count.
- Set `emptyMessage` for when there is nothing new.

Choose something else:

- The result of an action just taken: Toast.
- A full history of what happened: ActivityTimeline.

| Key | What it does |
|---|---|
| `Enter` or `Space` | Opens the panel and moves focus into it. |
| `Tab` | Moves through the notifications and the panel actions. |
| `Escape` | Closes the panel and returns focus to the bell. |
#### Tooltip

[API and examples](../ai/components/Tooltip.json)

How to use:

- Use it to name an icon button or explain a control in a few words, shown on hover and on focus.
- Keep `label` short. Add `shortcut` when the action has one ("⌘K").
- Turn on `portalled` when the tooltip is cut by a container with scroll.
- Nothing in it can be clicked, and on touch screens it may never show: keep important information visible.

Choose something else:

- Content with links or buttons: Popover.
- A preview of a person or item on hover: HoverCard.
- Help for a form field: HelpField.

| Key | What it does |
|---|---|
| `Tab` | Focusing the control shows the tooltip; leaving hides it. |
| `Escape` | Hides the tooltip and keeps the focus. |
#### Popover

[API and examples](../ai/components/Popover.json)

How to use:

- Use it for a small task attached to a button, that does not need the whole screen: filters, a short form, a color picker.
- Control it with `open` and `onOpenChange`, and put the content in `content`. Give it a `label` that names the task.
- The rest of the screen stays usable while it is open.

Choose something else:

- A task that blocks everything until it is done: Modal.
- A list of actions: Menu.
- Text only, with no controls: Tooltip.

| Key | What it does |
|---|---|
| `Enter` or `Space` on the button | Opens the popover and moves focus to its first control. |
| `Tab` | Moves through the controls inside. |
| `Escape` | Closes it and returns focus to the button. |
#### HoverCard

[API and examples](../ai/components/HoverCard.json)

How to use:

- Use it for a preview of a person, link or item when the pointer rests on it: profile, page summary, product.
- Put the preview in `content`. Adjust `openDelay` so it does not open when the pointer just passes by.
- The element that opens it must also work alone, such as a link to the full profile: touch screens have no hover.

Choose something else:

- Content people need to act on: Popover.
- A short label: Tooltip.

| Key | What it does |
|---|---|
| `Tab` | Focusing the element opens the card. |
| `Escape` | Closes the card. |
#### HelpField

[API and examples](../ai/components/HelpField.json)

How to use:

- Use it as the label of a form field that needs an explanation: a tax term, a rule, a field people often get wrong.
- Write `label` in the person's words and `helpText` in one or two sentences. Link the field with `htmlFor`.
- When the topic needs more, use `onLearnMore` to open a Drawer with the full explanation.

Choose something else:

- Help for the whole app: HelpMenu.
- Telling what is wrong with the value: the `error` of the field.

| Key | What it does |
|---|---|
| `Tab` | Focusing the help icon shows the explanation. |
| `Escape` | Hides the explanation. |
| `Enter` on "Learn more" | Runs `onLearnMore`. |
#### ContextMenu

[API and examples](../ai/components/ContextMenu.json)

How to use:

- Use it for the actions of an item that people open with a right-click or a long press: a file, a card, a table row.
- Pass the actions in `entries`, handle them in `onSelect`, and name the area with `label`.
- The area has no frame of its own: it takes the size of what you put inside.
- Offer the same actions in a visible place too, such as a Menu on the item: many people never right-click.

Choose something else:

- A visible "more" button: Menu.

| Key | What it does |
|---|---|
| `Shift` + `F10` or the menu key | Opens the menu in the area in focus. |
| `↓` `↑` `Enter` `Escape` | Same as Menu: move, run, close. |
### Data

#### MaskedValue

[API and examples](../ai/components/MaskedValue.json)

How to use:

- Use it for a value people may not want others to see on their screen: an account balance, a card number, an income figure.
- Give `label` the name of the value ("balance"): the eye button reads "Show balance" and is pressed while the value shows.
- Pass a number with `currency` to format it as money in the page locale; the mask keeps the symbol ("R$ ••••"). A string is shown as is; set `mask` for a card ("•••• 4242").
- While hidden, the value is not on the page at all and screen readers hear "Value hidden". The width stays the same in both states.
- Keep the state with `visible` and `onVisibleChange` to remember it between visits, or start it with `defaultVisible`.
- For a key people copy, such as an API key or a Pix key, turn on `copyable`: it copies the real value even while hidden.
- Wrap several values in MaskedValueGroup to hide and show them with one button; the values inside drop their own button.

Choose something else:

- A password being typed: PasswordInput.
- A number that is never secret: Stat or plain text.
- A long text shortened until people ask for more: Truncate.

| Key | What it does |
|---|---|
| `Tab` | Moves to the eye button. |
| `Enter` / `Space` | Shows or hides the value. |

#### SortableList

[API and examples](../ai/components/SortableList.json)

How to use:

- Use it when the order is the point: priorities, the steps of a plan, the songs of a playlist, the columns of a board.
- Pass `items` in the current order, each with `id` and `label`, and save the new order from `onReorder`, which also says `from` and `to`.
- People drag the handle with the mouse, a finger or a pen; a line marks where the item lands, and the list scrolls near its edge.
- Without dragging, tap the handle to pick the item up and tap another handle to drop it in that place; tapping the same handle again drops it where it is.
- With the keyboard the handle is a button: Space or Enter picks the item up, the arrows move it, Space or Enter drops it and Escape puts it back. Each step is announced.
- Mark items that must stay put with `disabled`; draw richer rows with `renderItem`. Use `orientation="horizontal"` for a row of tabs or columns.

Choose something else:

- Moving cards between columns: KanbanBoard.
- Ordering by a value people pick, such as date or name: Table with sorting.
- A nested list of folders: TreeView.

| Key | What it does |
|---|---|
| `Tab` | Moves from one handle to the next. |
| `Space` / `Enter` | Picks up the item, or drops it where it is. |
| `↑` `↓` / `←` `→` | Moves the picked item one position; `←` `→` when horizontal. |
| `Home` / `End` | Moves the picked item to the start or the end. |
| `Esc` | Puts the picked item back where it was. |

#### Stat

[API and examples](../ai/components/Stat.json)

How to use:

- Use it for the main numbers of a dashboard or plan: revenue, active users, limit per minute.
- Write the name in `label`, the number in `value` and the unit in `unit`. Explain the number in `description` when it is not obvious.
- Show the change with `delta` and a small trend in `chart`. Your application calculates both.
- Put several in a `StatGroup`: it places them side by side, as many as fit at 180 px each, and wraps on a narrow screen. It has no column prop.

Choose something else:

- Usage against a limit: UsageMeter.
- A score from 0 to 100: ScoreGauge.

| Key | What it does |
|---|---|
| — | The number does not receive focus. Screen readers read the name, the value and the change. |
#### ScoreGauge

[API and examples](../ai/components/ScoreGauge.json)

How to use:

- Use it for a score from 0 to 100 shown at a glance: quality, health, match.
- Pick `size` by place: `sm` in table rows, `md` in cards, `lg` at the top of a page.
- Set the bands with `okAt` and `warnAt`, and say next to it what the score measures.

Choose something else:

- A number with unit and trend: Stat.
- Progress of a task: ProgressBar.

| Key | What it does |
|---|---|
| — | The gauge does not receive focus. Screen readers read the score and its label. |
#### ReferenceRange

[API and examples](../ai/components/ReferenceRange.json)

How to use:

- Use it for a lab result or any measurement read against a normal range. Pass `label`, `value`, `unit`, `low` and `high`; the normal range includes both ends.
- Add `criticalLow` and `criticalHigh` when the test has critical values: a result at or beyond them is "Critical low" or "Critical high". Otherwise it is Low, Normal or High.
- When the lab already flagged the result, pass `status` (`criticalLow`, `low`, `normal`, `high`, `criticalHigh`); it wins over the limits.
- Numbers follow the page language; `formatOptions` takes Intl.NumberFormat options (for example `{ maximumFractionDigits: 1 }`), and `locale` overrides the language. On mobile the default language is pt-BR.
- The bar runs one normal range past each limit by default, not below 0 when the limits are positive. Set `min` and `max` to show critical zones; a value past either end sits at the end with an arrow and the exact number stays in the text.
- The status badge always has a word, and screen readers hear one meter with name, value, unit, status and range. Don't repeat the value next to it.
- `referenceStatus(value, { low, high, criticalLow?, criticalHigh? })` returns `"normal"`, `"low"`, `"high"`, `"criticalLow"` or `"criticalHigh"`, the same status the bar shows. For a list of readings, put one `ReferenceRange` per reading: each row then shows the bar and the status in words. Use `referenceStatus` only where the bar does not fit, such as a column inside a `Table` with a Badge; the word for each status is up to the screen. `referenceScale` gives the positions of the bar for a drawing of your own.

Choose something else:

- A score from 0 to 100 with quality bands: ScoreGauge.
- Usage against a quota: UsageMeter.
- Progress of a task: ProgressBar.
- A number with unit and trend: Stat.

| Key | What it does |
|---|---|
| — | The meter does not receive focus. Screen readers read the name, value, unit, status and range. |

#### ActivityItem

[API and examples](../ai/components/ActivityItem.json)

How to use:

- Use it for one event: who did what and when, such as "Ana approved the invoice, 2 h ago".
- Fill `actor`, `title` and `timestamp`; add `description`, `badge` or `status` only when they change what the person reads.
- Use `density="compact"` in side panels and small widgets.

Choose something else:

- A list of events grouped by day: ActivityTimeline.
- Milestones of a project: Timeline.

| Key | What it does |
|---|---|
| `Tab` | Moves to the author link and to the action, when there are. |
| `Enter` | Opens the link or runs the action. |
#### KanbanCard

[API and examples](../ai/components/KanbanCard.json)

How to use:

- Use it for one work item on a board: title, owner, due date, tags.
- Open the detail in `onOpen`, usually in a Drawer. Put quick actions in `actions`.
- Inside KanbanBoard the drag handle comes from the board; alone, the card only shows the item.

Choose something else:

- A full board with columns: KanbanBoard.
- Content to read, with image: ContentCard.

| Key | What it does |
|---|---|
| `Tab` | Moves to the title, which opens the card, and to the actions. |
| `Enter` or `Space` | Opens the card or runs the action in focus. |
#### Countdown

[API and examples](../ai/components/Countdown.json)

How to use:

- Use it for an offer, a launch or a reservation that ends at a set time: pass `to` as a Date, an ISO string or a timestamp, and `label` with what ends ("Offer ends in").
- `variant="boxes"` puts each unit in a box with its name below ("3 days", "1 hour"), in the plural of the locale; `inline` fits a line of text or a product card.
- `format="auto"` shows days only while one day or more is left; `hms` and `ms` keep the same units until the end.
- `format="dhm"` leaves the seconds out, as on a free-trial banner; the minutes round up.
- Screen readers do not hear every second: the timer's name says "Ends in 2 hours and 5 minutes" and changes once a minute, and the end is announced once with `completedLabel`.
- Use `onComplete` to hide the offer or release the reservation. It also runs when `to` is already in the past.
- When the page is rendered on the server, pass `now` with the same time on both sides so the first render matches; the clock takes over in the browser.

Choose something else:

- How long ago something happened, or a date: show it as text with the date.
- Progress of a task with a known end: ProgressBar.

| Key | What it does |
|---|---|
| — | The countdown does not receive focus; it is read with the text around it. |
#### Timer

[API and examples](../ai/components/Timer.json)

How to use:

- Use it for time the person controls: a focus session, a recipe step, an exercise. `mode="countdown"` with `duration` counts down; the default stopwatch counts up, and `laps` adds the Lap button.
- For time that is already running somewhere else, such as an order in a kitchen, pass `startedAt` and `controls={false}`.
- It counts from the clock, not from ticks, so a tab in the background or a phone that slept shows the right time when it comes back. `onFinish` is called once when a countdown reaches zero.
- Screen readers hear start, pause with the time left, each full minute, each lap and the end; the seconds themselves are never announced.

Choose something else:

- Time until a fixed date, such as an offer or a launch: Countdown.
- Progress of a task with known steps: ProgressBar.

| Key | What it does |
|---|---|
| `Tab` | Moves between Start or Pause, Lap and Reset. |
| `Enter` / `Space` | Presses the button in focus. |

#### UptimeBar

[API and examples](../ai/components/UptimeBar.json)

How to use:

- Use it on a status page, one per service: pass `days` from oldest to newest with `date` and `status`, `label` with the service name and `status` with its state now.
- Add `note` to days with an incident ("API unavailable for 79 minutes"); the tooltip and screen readers get the date, the status and the note.
- The uptime percentage is calculated from the days shown: maintenance and days without data do not count, and a partial outage counts as half a day. Pass `uptime` per day, or for the whole bar, when you measure it in minutes.
- Each status has its own pattern besides the color, so the bar still reads without telling colors apart.
- With `responsive`, narrow screens show the last 60 or 30 days, and the legend follows; the page never scrolls sideways.

Choose something else:

- A single value against a limit: UsageMeter.
- A trend over time: Sparkline or a line chart.
- The current state alone: StatusDot or Badge.

| Key | What it does |
|---|---|
| `Tab` | Enters the bar on the selected day (today at first) and leaves it in one step. |
| `←` `→` | Moves to the previous or next day and shows its tooltip. |
| `Home` / `End` | Goes to the first day or to today. |
### Content and identity

#### AvatarGroup

[API and examples](../ai/components/AvatarGroup.json)

How to use:

- Use it to show who takes part in something in little space: members of a project, people in a conversation.
- Pass the `items` in a stable order and limit with `max`; the rest becomes "+N".
- Use `onOverflowClick` to open the full list, and `onItemClick` to open a person.
- A screen reader announces each person as an image with the name, with a photo or with initials; with `onItemClick`, as a button with the name.

Choose something else:

- One person: Avatar.
- A list of people with name and role: PersonCell in a list or Table.

| Key | What it does |
|---|---|
| `Tab` | With `onItemClick` or `onOverflowClick`, moves through the avatars and the "+N". |
| `Enter` or `Space` | Opens the person or the full list. |
#### PresenceAvatars

[API and examples](../ai/components/PresenceAvatars.json)

How to use:

- Use it to show who has the page open right now, as in collaborative editors: a stack of avatars at the top of a document, a board or a form.
- Pass `people` with a stable `id`: the id picks the ring color from the chart palette, so the same person has the same color on every screen. Pass `color` to use your own.
- Set `status: "away"` for people with the tab open but idle: dashed ring, gray photo and a hollow dot, and "away" in the accessible name.
- Limit the stack with `max`; the rest becomes a "+N" button that opens the list with name and status.
- For live pointers, wrap the shared area in `PresenceCursors` with the same `people` and `cursors` from 0 to 1. Cursors never catch clicks and are hidden from screen readers: the stack is what they read.

Choose something else:

- Members of a project, not who is online now: AvatarGroup.
- One person: Avatar.

| Key | What it does |
|---|---|
| `Tab` | Moves to the "+N" button when some people do not fit. |
| `Enter` / `Space` | Opens and closes the list of the other people. |
| `Escape` | Closes the list and returns focus to "+N". |
#### PersonCell

[API and examples](../ai/components/PersonCell.json)

How to use:

- Use it to identify a person or company in a table cell or list row: avatar, name and one line of detail.
- Put the e-mail or the role in `secondary`, and a short mark such as "you" in `tag`.
- Use `size="sm"` in table cells and `md` in lists.

Choose something else:

- Only the picture: Avatar.
- A row that opens something or holds a setting: SettingRow or NavCard.

| Key | What it does |
|---|---|
| — | The cell does not receive focus. Wrap the name in a link when it opens a profile. |
#### Card

[API and examples](../ai/components/Card.json)

How to use:

- Use it to group content about one subject on a surface: a summary, a form section, a chart with its title.
- Open it with CardHeader for title, description and action. Use `elevation` 0 or 1 on pages and higher values only for things floating above.
- When the whole card opens something, put a link or button inside it: the card itself is not clickable.

Choose something else:

- A destination in a list: NavCard.
- Content with image, facts and actions: ContentCard.

| Key | What it does |
|---|---|
| — | The card does not receive focus. The links and buttons inside it do. |
#### Accordion

[API and examples](../ai/components/Accordion.json)

How to use:

- Use it for content people read in parts and seldom all at once: FAQ, filters by group, sections of a long form.
- Write titles that say what is inside, so people find the part without opening all of them.
- Use `type="multiple"` when people compare parts, and `defaultValue` to open the most read one.
- Use `variant="plain"` inside cards, where the outer border would repeat.

Choose something else:

- Sections people switch between often: Tabs.
- A single block that opens and closes: Collapsible.

| Key | What it does |
|---|---|
| `Tab` | Moves from one title to the next. |
| `Enter` or `Space` | Opens or closes the section. |
#### CodeBlock

[API and examples](../ai/components/CodeBlock.json)

How to use:

- Use it for code people copy: install commands, examples, API keys.
- Set `language` for the colors and `label` for the file name or the purpose ("Production API key").
- Use `secret` for keys: the value stays hidden, shows only the last characters, and the copy button copies the full value.

Choose something else:

- A word of code inside a sentence: `<code>`.
- Text people edit: Textarea.

| Key | What it does |
|---|---|
| `Tab` | Moves to the copy button and, with `secret`, to the show button. |
| `Enter` or `Space` | Copies the code, or shows and hides the secret. |
#### PropertyMedia

[API and examples](../ai/components/PropertyMedia.json)

How to use:

- Use it for the photos of one item: a listing, a product, a place.
- Set `aspectRatio` so the area keeps its size while loading, and `fit` to crop or show the whole picture.
- Show `loading` while the photos arrive, and `errorMessage` with `onRetry` when they fail. In new code, import it as MediaGallery.

Choose something else:

- Different content in slides: Carousel.
- One fixed image: AspectRatio with an `<img>`.

| Key | What it does |
|---|---|
| `Tab` | Moves to the gallery, the previous and next buttons and the thumbnails. |
| `←` or `→` | Shows the previous or next photo. |
#### VoiceRecorder

[API and examples](../ai/components/VoiceRecorder.json)

How to use:

- Use it where people can speak instead of typing: a voice note, a search by voice, a message.
- In a chat, pass `variant="compact"`: while recording it takes the place of the composer in one row up to 56 px tall, with discard, time, wave and send.
- Pass `onPause` only when your capture can pause. Without it, the pause button does not render.
- Your application records, asks for the microphone and transcribes. Pass the `state`, the `duration` and the `level` it reads.
- Show the `transcript` for review before sending, and offer typing with `onUseFallback` when the microphone fails.

Choose something else:

- Attaching an existing audio file: FileUpload.
- A request with text and voice together: IntentComposer.
- A form or screen with room for title, hint and level bar: the default `variant="panel"`.

| Key | What it does |
|---|---|
| `Tab` | Moves through start, pause, resume, cancel and finish. |
| `Enter` or `Space` | Runs the button in focus. |
| `Tab` in `compact` | Moves through discard, pause (only with `onPause`) and send. |
#### Carousel

[API and examples](../ai/components/Carousel.json)

How to use:

- Use it for a few slides that people go through in order: highlights, onboarding screens, testimonials.
- Give it a `label` and keep each slide readable on its own. It does not move by itself.
- Control the position with `index` and `onIndexChange` when the page needs to know it.

Choose something else:

- Deciding on each item: DecisionDeck.
- Photos of one item: MediaGallery.
- Content people compare: a grid.

| Key | What it does |
|---|---|
| `Tab` | Moves to the carousel and to the previous and next buttons. |
| `←` or `→` | Shows the previous or next slide. |
#### Collapsible

[API and examples](../ai/components/Collapsible.json)

How to use:

- Use it for one block that people open only when they need it: advanced options, details of an order, the rest of a long text.
- Write a `title` that says what is inside ("Advanced options"). Start it open with `defaultOpen` when most people need it.

Choose something else:

- Several blocks of the same kind: Accordion.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the title. |
| `Enter` or `Space` | Opens or closes the block. |
#### Item

[API and examples](../ai/components/Item.json)

How to use:

- Use it for a row of a list: a file, a contact, a result, with title, description, picture and actions.
- Pass `onClick` when the row opens something; mark the chosen one with `selected`.
- Use `variant` without surface when the row sits inside a Card.

Choose something else:

- Data compared in columns: Table.
- A settings row: SettingRow.

| Key | What it does |
|---|---|
| `Tab` | With `onClick`, moves to the row; then to the actions. |
| `Enter` or `Space` | Opens the row. |
#### Message

[API and examples](../ai/components/Message.json)

How to use:

- Use it for a message of a conversation with author and time: support chat, comments, an assistant.
- Fill `author`, `initials` and `time`; set `side` to tell who speaks.
- Put Reactions or message actions in `footer`: they sit under the bubble, aligned to it.
- Your application sends and receives the messages.

Choose something else:

- Only the bubble, without author: Bubble.
- The list of messages with scroll: MessageScroller.

| Key | What it does |
|---|---|
| — | The message does not receive focus. Its links and actions do. |
#### MessageScroller

[API and examples](../ai/components/MessageScroller.json)

How to use:

- Use it for the area that holds the messages of a conversation and scrolls on its own.
- Set `maxHeight` and a `label` ("Conversation with support"). When people scroll up, a button takes them back to the latest messages.

Choose something else:

- Any content with its own scroll: ScrollArea.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the area. |
| `↓` `↑` `PageDown` `PageUp` | Scroll the messages. |
| `Enter` or `Space` on the button | Goes back to the latest messages. |

#### CompareSlider

[API and examples](../ai/components/CompareSlider.json)

How to use:

- Pass the two versions as `before` and `after`, usually two `<img>` of the same size with their own `alt`; set `aspectRatio` so the frame does not jump while they load.
- People drag the divider with the mouse, a finger or a pen, click anywhere to move it there, or use the arrow keys. `position` goes from 0 to 100 and says how much of the frame shows `before`.
- Use `orientation="vertical"` for tall images, and `beforeLabel` and `afterLabel` for words other than "Before" and "After" ("Original" and "Edited"); `showLabels={false}` hides the tags.
- Control it with `position` and `onPositionChange` to add buttons such as "Show after".

Choose something else:

- Several photos to browse one at a time: ImageGallery or Carousel.
- Two options side by side with their features: ComparisonTable.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the divider. |
| `→` `↑` / `←` `↓` | Moves the divider 1% (10% with `Shift`); when vertical, `↓` moves it down. |
| `PageUp` / `PageDown` | Moves the divider 10%. |
| `Home` / `End` | Shows only the "after" or only the "before" image. |
#### Figure

[API and examples](../ai/components/Figure.json)

How to use:

- Use it for an image or a chart with its caption in an article: `src`, `alt`, `width` and `height` for an image, or `children` for a chart in HTML, a table or a `CompareSlider`. The caption goes in `caption`, in a real `<figcaption>`.
- Inside `Prose`, `span="wide"` takes the whole column and `span="bleed"` the whole screen, while the paragraphs stay on the text measure. `span="text"` (the default) stays on the measure. Put the figure as a direct child of `Prose`, and keep the text around it in blocks (`<p>`, headings, lists): loose text next to a wide figure falls out of the text column.
- `bleed` reaches the edges of the screen, or the inner edges (inside the padding) of the nearest ancestor with `container-type: inline-size`, and assumes the column is centered there. With a classic scrollbar (Windows, some Linux setups) the screen is wider than the document, for `bleed` and for the edge-to-edge scroll: give the main wrapper `container-type: inline-size`, or `<html>` `overflow-x: clip`.
- For a wide chart, add `narrow="scroll"`: when the figure is 40rem or narrower, the image keeps `--figure-scroll-width` and scrolls sideways. The default, `182cqi` (182% of the column), fits two charts side by side: on a phone one chart is almost whole and the next one shows at the side. For three charts, use about `273cqi`. Give the token in `cqi`: a `%` would be measured against the scroll area, not the column. `narrow="scroll"` gives the content that width, made for an image or a chart that fills its width; for content with a fixed width of its own, set the token to that width. Content with its own padding should use `box-sizing: border-box`, or the token should include that padding. `narrow="fit"` (the default) shrinks the image to the column.
- On a phone (screen 40rem or narrower) the scroll area goes from edge to edge, measured like `bleed`. In a narrow column on a wide screen it scrolls inside the column.
- The scroll area is named by the caption. When the caption does not say what the image shows, or there is none, pass `scrollLabel`, which comes first; without both it takes the `alt`, then `aria-label`. Write an `alt` that says what the chart shows, not just its title.
- On the native phone app, the width of a figure and its scrolling are the app's own layout; Figure is web only.

Choose something else:

- Several photos to browse, with a viewer: ImageGallery.
- Before and after of the same image: CompareSlider (it can go inside a Figure as `children`).

| Key | What it does |
|---|---|
| `Tab` | With `narrow="scroll"`, moves focus to the scroll area, with a visible ring, only while the image is wider than the area. |
| `→` `←` | Scroll the image sideways while the area has focus. |
| — | With `narrow="fit"`, or when the image fits, the figure does not receive focus. |

### Structure and composition

#### OverflowList

[API and examples](../ai/components/OverflowList.json)

How to use:

- Use it for a row that must stay on one line: toolbar actions, tags on a card or a long breadcrumb trail. What does not fit goes into a "+N" button that opens a menu with the hidden items.
- Leave `collapseFrom="end"` for actions, so the first ones stay; use `"start"` for a breadcrumb trail, so the current page stays and "+N" comes first.
- Keep the items that must never hide with `minVisible`, and cap the row with `maxVisible` even when there is room.
- Draw your own items with `renderItem`; the width is measured from what you draw. `renderOverflow` replaces the "+N" button and its menu with your own control and receives the hidden items.
- For tags or other items that are not actions, set `readOnly`: the items are plain text and "+N" opens a list of the hidden ones to read.
- The widths are measured once before the first paint and the row follows its container with a ResizeObserver, so nothing jumps; if the item in focus is hidden by a resize, the focus moves to "+N".

Choose something else:

- Every item must stay visible: let the row wrap, or use FilterBar, which scrolls sideways.
- A long text: Truncate.
- A set of actions on selected items: BulkActionBar.

| Key | What it does |
|---|---|
| `Tab` | Moves through the visible items and then the "+N" button. |
| `Enter` / `Space` | Activates the item in focus, or opens the menu from "+N". |
| `↓` / `↑` | On "+N", opens the menu on the first or last item; in the menu, moves between items. |
| `Escape` | Closes the menu and returns the focus to "+N". |

#### PageHeader

[API and examples](../ai/components/PageHeader.json)

How to use:

- Use it at the top of each page: the title, a line that says what the page is for, and the main actions.
- The `title` becomes the page's only `<h1>`. Put the description in `lead` and the actions in `actions`, with at most one primary.
- Pass a Breadcrumb in `breadcrumb` on deep pages, and context in `eyebrow` ("Team · Settings").

Choose something else:

- A section inside the page: SectionHeader.
- The opening of a public site: Hero.

| Key | What it does |
|---|---|
| `Tab` | Moves through the path and the actions. The title does not receive focus. |
#### SectionHeader

[API and examples](../ai/components/SectionHeader.json)

How to use:

- Use it to open each section of a page: "Members", "Recent invoices", "API keys".
- The `title` becomes an `<h2>`. Show how many items there are in `count` and put a link or small button in `action` ("Manage").
- Give it an `id` when the page has a TableOfContents. Use `rule` on dashboards.

Choose something else:

- The top of the page: PageHeader.

| Key | What it does |
|---|---|
| `Tab` | Moves to the action, when there is one. |
#### DeviceFrame

[API and examples](../ai/components/DeviceFrame.json)

How to use:

- Use it to show a page working inside a browser window or a phone, at the real width of the device.
- Pass the page in `src` with a `frameTitle`, and the device size in `viewport`; it scales to fit.
- The page inside does not react to clicks. Offer a link to open it for real.

Choose something else:

- A plain screenshot with no frame: an `<img>` in AspectRatio.

| Key | What it does |
|---|---|
| — | The page inside does not receive focus. |
#### StickyBar

[API and examples](../ai/components/StickyBar.json)

How to use:

- Use it to keep the context and the actions of a long page in view while scrolling: the item open, its state, Save.
- Show it with `visible` once the original header leaves the screen. Fill `title`, `status` and `actions`.

Choose something else:

- Save and cancel at the end of a form: StickyFooter.

| Key | What it does |
|---|---|
| `Tab` | Moves through the actions of the bar. |
#### StickyFooter

[API and examples](../ai/components/StickyFooter.json)

How to use:

- Use it at the bottom of long forms, so Save and Cancel stay in reach.
- Put the state in `start` ("Unsaved changes", "2 errors"), and the buttons on the right.
- Your form validates and blocks Save when needed.

Choose something else:

- Context and actions at the top: StickyBar.

| Key | What it does |
|---|---|
| `Tab` | Moves through the actions of the footer. |
#### SettingRow

[API and examples](../ai/components/SettingRow.json)

How to use:

- Use it for each item of a settings page: a preference, a connected account, a session, an API key.
- Write the `title` and a short `description`; put the detail (e-mail, date, masked key) in `meta`.
- Put the control in `actions` (Switch, Button). Or make the whole row a link with `href`, with no controls inside.

Choose something else:

- A destination card in a list: NavCard.
- An integration with connect and disconnect: ConnectorCard.

| Key | What it does |
|---|---|
| `Tab` | Moves to the row, when it is a link, or to its controls. |
| `Enter` | Opens the row link. Controls keep their own keys. |
#### PlanCard

[API and examples](../ai/components/PlanCard.json)

How to use:

- Use it side by side to compare plans on a pricing or upgrade page.
- Fill `name`, `price`, `period` and the `features`, in the same order in every card.
- Mark the recommended plan with `highlighted` and the current one with `current`, which turns off its button.
- A photo or cover of the plan goes in `media`, flush with the top of the card.
- Choosing only starts the change: your application confirms and charges.

Choose something else:

- The payment method and next charge: BillingCard.
- Usage against the plan limit: UsageMeter.

| Key | What it does |
|---|---|
| `Tab` | Moves to the button of each plan. |
| `Enter` or `Space` | Chooses the plan. |
#### BillingCard

[API and examples](../ai/components/BillingCard.json)

How to use:

- Use it on the billing page: the payment method, the state of the subscription and the next charge.
- Show only the last digits in `lastDigits`, never the full card. Put the state in `status` with a Badge.
- Put "Change card" and "View invoices" in `actions`. The card data is collected by your payment provider.

Choose something else:

- Comparing plans: PlanCard.

| Key | What it does |
|---|---|
| `Tab` | Moves through the actions of the card. |
| `Enter` or `Space` | Runs the action in focus. |
#### ConnectorCard

[API and examples](../ai/components/ConnectorCard.json)

How to use:

- Use it on integrations pages: one card per service, with its state and what it does.
- Put the service logo in `logo`, the state in `status`, and "Connect" or "Configure" in `actions`.
- Use `locked` with `lockHint` when the plan does not include the integration; keep the upgrade button working.
- Your application runs the sign-in with the service.

Choose something else:

- Signing in to the app with an account: OAuthButton.

| Key | What it does |
|---|---|
| `Tab` | Moves through the actions of the card. |
| `Enter` or `Space` | Runs the action in focus. |
#### DangerZone

[API and examples](../ai/components/DangerZone.json)

How to use:

- Use it at the end of a settings page for actions that delete or cannot be undone: delete project, transfer ownership.
- Say what is lost in each action, in plain words.
- Each button opens an AlertDialog before running: the zone does not confirm by itself.
- An action that can be undone, such as Archive, takes `actionVariant="secondary"` so it does not look like Delete.

Choose something else:

- The confirmation itself: AlertDialog.

| Key | What it does |
|---|---|
| `Tab` | Moves through the actions of the zone. |
| `Enter` or `Space` | Opens the confirmation of the action. |
#### Resizable

[API and examples](../ai/components/Resizable.json)

How to use:

- Use it for two panels side by side whose width people adjust: list and detail, code and preview.
- Pass the panels in `first` and `second`, the start size in `defaultSize`, and limits in `min` and `max`. Save the size in `onSizeChange` to keep it.
- Without dragging, a tap on the divider picks it up and the next tap, on either panel, moves it there. `Enter` collapses the first panel to `min` and brings back the size it had.
- On mobile, show one panel at a time.

Choose something else:

- A fixed split: a CSS grid.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the divider. |
| `←` or `→` | Moves the divider by 2%. |
| `Home` or `End` | Moves it to the minimum or the maximum. |
| `Enter` | Collapses the first panel to the minimum, or brings back the size it had. |
## Organisms

### Forms and choices

#### AccessibilityPanel

[API and examples](../ai/components/AccessibilityPanel.json)

How to use:

- Use it for reading comfort on top of the WCAG floor the components already meet: text size, spacing, a readable font, high contrast, color filters, reading mode and read aloud.
- Put it where people look for settings: a Drawer opened by an "Accessibility" button in the header, or a settings page. It applies to the whole page and saves in this browser under `storageKey`; panels with the same key share the settings. `null` saves nothing. Controlled with `value`, it applies but does not save: call `saveComfort`.
- Add `<script dangerouslySetInnerHTML={{ __html: comfortBootScript() }} />` to `<head>` so saved settings apply before the first paint, with no flash, and `suppressHydrationWarning` on `<html>`, because the script adds attributes to it.
- Text size multiplies the theme text tokens (`--text-*`), so text grows and the layout reflows; positions measured by script stay right. High contrast and the readable font swap theme tokens; the color filters sit on `<html>`, so fixed layers keep their place. Photos and videos keep their colors when the page inverts.
- Show only what your product needs with `switches`, `profiles` and `saturation`. "Read aloud" uses the browser's speech and only shows where the browser has it; it reads the selection, else `readTarget`, else `<main>`.
- Mark decorative blocks with `data-refy-reading="hide"` so reading mode hides them.
- `vlibras` shows the Libras option, which opens VLibras, the Brazilian government's Portuguese to Brazilian Sign Language translator. Its script comes from vlibras.gov.br only when the person picks Libras; `{ src }` loads your own copy, with the widget files next to it. In a Drawer, close it in `onLibrasOpen`, or the widget stays behind it. Mention VLibras in your privacy policy. With a Content-Security-Policy, allow `https://vlibras.gov.br` in `script-src` and in `frame-src`, where the interpreter runs, and in `font-src` together with `https://cdn.jsdelivr.net`, where its font comes from.

Choose something else:

- The light and dark choice of the theme: ThemeProvider `mode`.
- A settings page with your own preferences: SettingsSubnav with Switch and Segmented.

| Key | What it does |
|---|---|
| `Tab` | Goes through the profiles, the text size, the saturation, each switch and the buttons. |
| `←` / `→` | Moves the text size and the saturation. |
| `Space` | Turns a switch or a profile on and off. |

#### ImageCropper

[API and examples](../ai/components/ImageCropper.json)

How to use:

- Use it after someone picks a photo, to frame a profile picture or a cover before uploading it.
- `shape="circle"` shows a round frame and `"rect"` a rectangle; `aspect` sets width over height (1 for a profile photo, 3 for a wide cover).
- Read the crop from `onCropComplete`, in pixels of the original image, and pass it to `cropImage` to get a Blob to upload (or `cropImageToDataURL` for a preview). The image must be same-origin or allow CORS.
- `zoom` with `onZoomChange` controls the zoom from your app; `minZoom` and `maxZoom` set the range. Turn on `preview` to show the result beside the frame.
- Zoom and position are announced in short after each change, and the instructions under the slider say which keys to use.

Choose something else:

- Choosing the file: FileUpload.
- Comparing two images side by side: CompareSlider.

| Key | What it does |
|---|---|
| `Tab` | Moves to the crop area, then to the zoom slider. |
| `ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown` | Moves the photo; with `Shift`, in bigger steps. |
| `+` / `-` | Zooms in and out. |
| `PageUp` / `PageDown` | Zooms in and out. |
| `Home` | Goes back to the starting zoom and the center of the photo. |

#### RichTextEditor

[API and examples](../ai/components/RichTextEditor.json)

How to use:

- Use it for text that needs a little formatting: a task description, a support reply, a release note. Give `label` the name of the text.
- Read `onChange`: it gives `html`, already cleaned, and `markdown`. Store one of them; show the HTML as is, or send the markdown to tools that read it.
- Start with `defaultValue` or keep it in your state with `value`. Both take HTML, which is cleaned first: scripts, event attributes and links that are not http, https or mailto are removed. Pasted text is cleaned the same way.
- Choose the buttons with `formats`; pass `mentionOptions` for "@" and `slashItems` for "/" at the start of a line, as in SlashMenu.
- Use `readOnly` to show saved text with the same look, and `disabled` while it cannot be changed. Show problems with `error`.

Choose something else:

- Plain text with no formatting: Textarea.
- Plain text with "@" mentions only: Mentions.
- A short title edited in place: InlineEdit.

| Key | What it does |
|---|---|
| `Tab` | Moves from the toolbar to the text, in one stop each. |
| `←` `→` / `Home` `End` | Moves between the toolbar buttons. |
| `Ctrl` / `Cmd` + `B` | Turns bold on or off for the selection. |
| `Ctrl` / `Cmd` + `I` | Turns italic on or off for the selection. |
| `Ctrl` / `Cmd` + `K` | Opens the link field; `Enter` applies it and `Esc` goes back to the text. |
| `@` / `/` | Opens the people or the blocks; `↓` `↑` move, `Enter` or `Tab` choose and `Esc` closes. |

#### VisitSchedulePicker

[API and examples](../ai/components/VisitSchedulePicker.json)

How to use:

- Use it to book a time: a visit, an appointment, a call. The person picks a day, then one of the times available that day.
- Pass the free times your server computed, and mark the busy ones with `unavailable`. Limit the days with `minDate` and `maxDate`.
- Set `timezone` whenever the person and the place can be in different time zones; the summary shows it.
- Confirm the booking on your server before saying it is done: the time can be taken in the meantime.

Choose something else:

- Only a date, with no time: DatePicker or Calendar.

| Key | What it does |
|---|---|
| `Tab` | Moves from the calendar to the times and then to the summary. |
| `←` `→` `↑` `↓` in the calendar | Moves one day or one week, as in Calendar. |
| `Enter` or `Space` | Selects the day or the time in focus. |
#### GeoAreaPicker

[API and examples](../ai/components/GeoAreaPicker.json)

How to use:

- Use it when people choose where a search applies: a radius around a point, or a list of neighborhoods.
- Pass the regions in `neighborhoods` and the center in `baseId`. Limit the radius with `minRadius`, `maxRadius` and `radiusStep`.
- The map is optional: pass your map provider in `map`. Without it, the choice works by text and the slider.

Choose something else:

- A full address: PostalCodeInput and Input.
- Picking a few cities from a list, without radius: Multiselect.

| Key | What it does |
|---|---|
| `Tab` | Moves through the radius, the region search and the chosen regions. |
| `←` or `→` on the radius | Changes the radius by one step, as in Range. |
| Search keys | Same as Multiselect: `↓` `↑` move, `Enter` adds or removes, `Escape` closes. |
#### Questionnaire

[API and examples](../ai/components/Questionnaire.json)

How to use:

- Use it for questions asked one at a time: onboarding, a short survey, a quiz to recommend something.
- Pass the `questions` with their answers, and save the result in `onSubmit`. Keep it short: five to seven questions.
- To keep a half-filled questionnaire, save the answers in `onChange` and bring them back in `defaultValue`, or hold them in `value` and `onChange`.

Choose something else:

- A long form with sections: WizardStepper with fields.

| Key | What it does |
|---|---|
| `Tab` | Moves through the answers and the back and next buttons. |
| `↓` or `↑` | Changes the answer, as in RadioGroup. |
| `Enter` | Goes to the next question. |

#### FilterBar

[API and examples](../ai/components/FilterBar.json)

How to use:

- Put it above search results with the filters people use most: a pill without `content` is a toggle ("Free cancellation"); a pill with `content` opens a popover, such as a price range.
- Pass `value` with the chosen value in words; the pill shows "Price: up to $500" and counts as active.
- Put the full set of filters in `moreFilters`: "More filters" shows how many are on and opens a drawer with "Clear all" and "Show N results". Keep `resultCount` up to date while people change the filters.
- With `onClear`, a "Clear" button appears while a filter is on. Use `sticky` on long result pages so the bar stays at the top.
- The row scrolls sideways when the pills do not fit; the page itself never scrolls sideways, even at 375 px.

Choose something else:

- A single choice among a few options that changes the whole view: Segmented or Tabs.
- Filters inside a data table: the column filters of Table.
- A search box that suggests filters while typing: IntentComposer.

| Key | What it does |
|---|---|
| `Tab` | Moves through the pills, "Clear" and "More filters"; the row scrolls to show the pill in focus. |
| `Enter` or `Space` | Turns a filter on or off, or opens its popover. |
| `Esc` | Closes the popover or the drawer and puts the focus back where it was. |

#### SeatMap

[API and examples](../ai/components/SeatMap.json)

How to use:

- Use it to pick seats on a flight, in a cinema or at a show: pass `rows`, each with `label` and `seats`, and `null` where the aisle is.
- Give seats a `category` and list the `categories` with `label`, `price` and `tone`; the legend shows them with their price. Use `formatPrice` for the currency.
- Mark seats that cannot be picked with `status` "occupied" (a cross) or "blocked" (a slash); they are read but not selectable.
- Set `max` for the number of travelers or tickets; with 1, picking another seat swaps them. Keep the choice in `value` and `onChange` to show the total next to it.
- Set `adjacent` when the group must sit together: a seat away from the block starts the choice again from it and the map says why.
- For a seat per traveler, pass `passengers`: each seat goes to the traveler picked in the list, the map announces who got it, and once everyone has a seat, picking another one moves the active traveler.
- `variant="cinema"` shows the screen at the top; "plane" shows the front and reads window seats.
- On a narrow screen the map scrolls inside the component, seats stay at least 28 px, and the page never scrolls sideways.

Choose something else:

- A few fixed options with a price each: ChoiceCard or RadioGroup.
- Picking a day and a time: SchedulePicker.
- Size or color of a product: VariantPicker.

| Key | What it does |
|---|---|
| `Tab` | Moves into the map, onto the last seat in focus, and out of it. |
| `←` `→` | Moves to the seat beside, skipping the aisle. |
| `↑` `↓` | Moves to the seat in front or behind, in the same column or the nearest one. |
| `Home` / `End` | Goes to the first or last seat of the row. |
| `Ctrl` + `Home` / `End` | Goes to the first or last seat of the map. |
| `Enter` / `Space` | Picks or drops the seat. |
### Feedback and states

#### SetupChecklist

[API and examples](../ai/components/SetupChecklist.json)

How to use:

- Use it on the home screen of a new account to list the steps that make it ready: verify the email, add business details, connect a bank.
- Pass `items` in order, each with `id`, `title`, `description` and an `action`; mark finished steps with `done`. The header shows "3 of 5 completed" and the bar.
- The first step not done starts open. Use `type="multiple"` to let several steps stay open, and `value` with `onChange` to control which are open.
- To count what is left instead ("3 of 5 left"), use `countMode="remaining"`.
- When a step turns `done`, it is announced politely ("Step completed: Add a bank account. 3 of 5 completed."), and a finished step is read as "completed".
- People fold the steps away with the arrow button, leaving the title and the progress; set `collapsible={false}` to keep them open. Pass `onDismiss` to show the dismiss button, and hide the list in your state.

Choose something else:

- A step-by-step form that collects data: WizardStepper or Questionnaire.
- A tour that points at parts of the screen: GuidedTour.
- Sections of text that open and close: Accordion.

| Key | What it does |
|---|---|
| `Tab` | Moves through the fold and dismiss buttons, the steps and the actions of the open step. |
| `Enter` / `Space` | Opens or closes the step in focus, or runs the button in focus. |

#### GuidedTour

[API and examples](../ai/components/GuidedTour.json)

How to use:

- Use it to present a new screen or feature in three to five steps, each one pointing at a part of the interface.
- Open it on the first visit and save in `onComplete` that the person has seen it. Let people close it at any step.
- Point each step only at elements already on screen.

Choose something else:

- Help that stays available: HelpMenu or HelpField.
- A first-use flow that collects data: Questionnaire or WizardStepper.

| Key | What it does |
|---|---|
| `Tab` | Moves through previous, next and close. |
| `Enter` or `Space` | Runs the button in focus. |
| `Escape` | Closes the tour. |
#### Modal

[API and examples](../ai/components/Modal.json)

How to use:

- Use it for a short task that must be finished or cancelled before going on: edit a record, invite a person, confirm details.
- Give it a `title` that says the task, and put the actions in `footer`, with the main one last.
- Control it with `open` and `onClose`. Use `width` for wider content, up to a form with two columns.
- For a photo or a video in full view, use `fullScreen`.
- When it closes, focus goes back to the button that opened it.

Choose something else:

- Confirming an action that deletes or cannot be undone: AlertDialog.
- Details people consult while still seeing the page: Drawer.
- A long task with several steps: a page with WizardStepper.

| Key | What it does |
|---|---|
| `Tab` or `Shift` + `Tab` | Moves between the controls of the modal, without leaving it. |
| `Escape` | Closes the modal and returns focus to where it was. |
#### Drawer

[API and examples](../ai/components/Drawer.json)

How to use:

- Use it for details or editing that people do while keeping the page in sight: the record of a table row, filters, a cart.
- Choose `side`: `right` for details, `left` for navigation, `bottom` on mobile, `full` for a screen of its own.
- By default the page behind is blocked. Set `modal={false}` when people need to keep using it.
- Put the actions in `footer`, which stays fixed while the content scrolls.
- From the bottom, `detents` makes the panel stop at heights, smallest first: `peek` shows a summary, `medium` half the screen, `large` almost all of it. Use it for options over a map, such as the rides of a ride app: the person pulls the panel up to see all of them.
- With heights, the handle is a button that says the current height and switches to the next. Dragging stops at the nearest height; below the smallest the panel closes, or stays at the smallest with `dismissible={false}`.
- Below the top height, a drag on the content makes the panel taller; at the top height it scrolls the list. Keep the main action in `footer`, which shows at every height.
- Based on the Uber help, which tells people to swipe up to see all vehicle options, and on the Apple Human Interface Guidelines for sheets.

Choose something else:

- A short task that interrupts everything: Modal.
- A few controls attached to a button: Popover.

| Key | What it does |
|---|---|
| `Tab` | With `modal`, moves only inside the panel. Without it, the page behind joins the order. |
| `Escape` | Closes the panel and returns focus to where it was. |
| `Enter` / `Space` on the handle | Switches to the next height. |
#### FloatingPanel

[API and examples](../ai/components/FloatingPanel.json)

How to use:

- Use it for a window that stays on top while the person keeps working on the page: properties of the selected item, a small video call, help. Pass `title` and the content as `children`. It is a non-modal dialog: focus is not trapped, and the rest of the page keeps working.
- The title bar drags the panel and the corner resizes it; it always stays inside the browser window, also when the window shrinks. `placement` says where it first appears (`bottom-end` by default), and `position` and `size` with their `on…Change` keep it where the person left it.
- People who do not drag use the Move and resize menu in the bar: ready spots (corners and center), Larger and Smaller, or Move and Resize with the arrow keys.
- Minimize leaves only the title bar. Close and `Escape` call `onOpenChange(false)`; focus goes back to where it was before the panel opened. Turn them off with `minimizable={false}` and `closable={false}`.
- FloatingPanel is web only: on the native phone app there is no loose window; use Drawer or a bottom sheet.

Choose something else:

- A task that must be finished or cancelled before going on: Modal.
- A side panel that pushes or covers the page edge: Drawer.
- A few options tied to a button: Popover.

| Key | What it does |
|---|---|
| `Tab` | Moves between the bar buttons and the content. |
| `Escape` | Closes the panel (when `closable`); during Move or Resize, goes back to where it was. |
| `↑` `↓` `←` `→` | During Move, move the panel 16 px; during Resize, change width and height. With `Shift`, 64 px. |
| `Enter` | Finishes Move or Resize. |

#### VideoCall

[API and examples](../ai/components/VideoCall.json)

How to use:

- Use it for the screen of a video call, as in telehealth and meeting apps. Pass `participants` (`id`, `name`, `muted`, `cameraOff`, `isSelf`) and `state`: `preview`, `waiting`, `inCall` (default), `reconnecting` or `ended`.
- Refy does not transmit video. On the web each person brings a `MediaStream` in `stream`, which plays in a `<video playsInline autoPlay>` muted for `isSelf`, or a ready node in `video`. On mobile only `video` exists, e.g. the view of your call SDK.
- Mic and camera are controlled by the app: pass `micOn` and `cameraOn`. `onToggleMic` and `onToggleCamera` receive the new value. The buttons keep a fixed name and show their state with `aria-pressed` and a crossed-out icon.
- `onLeave` is required. The Leave button is red and does not show in `preview` and `ended`. Switch camera and Settings show only when `onSwitchCamera` and `onSettings` are given.
- In a one-to-one call the other person is large and your own image is small in the corner, mirrored. In a group everyone shares the grid. Each tile shows the name and, when muted, an icon read as "Microphone off". With the camera off it shows the Avatar with the initials and keeps the `<video>` mounted, because the audio comes through it.
- `waiting` shows `waitingMessage` (e.g. an EmptyState) with your own image and the mic and camera buttons. `reconnecting` shows a notice and announces it in a `role="status"` region. `ended` replaces the stage with `endedMessage` (e.g. the summary) and moves focus there if it was on the controls.
- There is no chat. Put messages in a separate panel beside the call.
- A participant without `video` or `stream` shows the Avatar with the initials, as with the camera off, which is enough for a draft or a test before the call SDK is in. Leave `video` out until the call SDK gives you a view: do not paint a placeholder `div` with a background, which goes outside the theme, and do not pass a photo or an `img` in `video`, because a still photo looks like a live camera and is not one.
- `micOn` and `cameraOn` already drive your own tile (`isSelf`): the crossed-out microphone and the Avatar show without `muted` and `cameraOff` on that participant. The reconnecting notice and the button names follow the `LocaleProvider`.

Choose something else:

- A recorded video with a play button: Video.
- A small call window that floats over the page while the person keeps working: put VideoCall inside FloatingPanel.
- Who is viewing a document now, without video: PresenceAvatars.

| Key | What it does |
|---|---|
| `Tab` | Moves between the call buttons: microphone, camera, switch camera, settings and leave. |
| `Enter` / `Space` | Presses the focused button; microphone and camera say if they are on. |

#### Command

[API and examples](../ai/components/Command.json)

How to use:

- Use it as a search box for actions and pages of the app, opened by a shortcut such as ⌘K.
- Group the `items` (Pages, Actions, Recent) and show the shortcut of each one when there is.
- Run the choice in `onSelect`. Listen for the opening shortcut in your app and keep the normal navigation visible: not everybody knows the shortcut.

Choose something else:

- Few actions about one item: Menu.
- Picking a value in a form: Combobox.

| Key | What it does |
|---|---|
| Typing | Filters the results. |
| `↓` or `↑` | Moves between the results. |
| `Enter` | Runs the highlighted result. |
| `Escape` | Closes the palette and returns focus to where it was. |
#### AlertDialog

[API and examples](../ai/components/AlertDialog.json)

How to use:

- Use it to confirm an action that deletes, charges or cannot be undone.
- Write the `title` as a question with the object ("Delete project Refy?") and say what is lost in the text.
- Name the button with the action (`confirmLabel` "Delete"), never "OK". Use `destructive` for deletion.
- While your server runs the action, set `pending`; show the error in the dialog if it fails.
- To warn before leaving a page with unsaved changes, open it from your router's navigation guard, with a title such as "Discard changes?" and `confirmLabel` "Discard". Refy does not stop the browser's own close or reload; for that, the app listens to `beforeunload`.

Choose something else:

- A task with a form: Modal.
- An action that can be undone: run it and offer "Undo" in a Toast.

| Key | What it does |
|---|---|
| `Tab` or `Shift` + `Tab` | Moves between cancel and confirm, without leaving the dialog. |
| `Enter` or `Space` | Runs the button in focus. |
| `Escape` | Cancels and returns focus to where it was. |
### Data

#### Table

[API and examples](../ai/components/Table.json)

How to use:

- Use it when people compare the same fields across many records: each column is a field and each row is one record.
- On a whole page, the page title and the page actions go in `PageHeader` (`title`, `lead`, `actions`) above the table, never in a loose `h1` or a header row of your own. See the example "Table on a whole page".
- Align numbers and amounts with `align="num"`, so digits line up on the right.
- Turn on `searchable` for long lists, and `filterable` on columns with a few repeated values, such as status or owner.
- Mark `sortable` only on the columns people sort by, such as date or amount.
- When a row opens a detail, pass `onRowClick` and `rowLabel`, which names the row for screen readers.
- For actions on several rows, turn on `selectable` and read the checked keys in `onSelectionChange`; the header box checks every filtered row.
- To flag a whole row, such as low stock, return a tone from `rowTone`: `success`, `info`, `warn` or `danger`, the same names as `Badge`.
- Show `loading`, `error` and `empty` in place of the rows instead of hiding the table.
- On mobile, set `minTableWidth`: the table scrolls sideways instead of squeezing the columns.
- To let people hide columns, keep the visible keys in state and pass only those columns in `columns`; a Popover with one Checkbox per column works as the picker. The table has no visibility prop of its own.

Choose something else:

- Records that move between stages: KanbanBoard.
- A few items with image and text: ContentCard in a grid.
- Thousands of rows on a server: search and paginate on the server, and pass only the current page to the table.

| Key | What it does |
|---|---|
| `Tab` | Moves through search, filters, sortable headers, rows and pagination, in that order. Rows receive focus only when `onRowClick` is set. |
| `Enter` or `Space` on a header | Sorts the column: ascending, descending, then back to the original order. |
| `Enter` or `Space` on a row | Runs `onRowClick` for that row. |
| `Enter` or `Space` on a filter value | Selects or clears that value. |
| `Escape` | Closes the open filter list. |
#### DataGrid

[API and examples](../ai/components/DataGrid.json)

How to use:

- Use it when people edit many records in place, as in a spreadsheet: prices, stock, owners, dates, with no form per row.
- Give each column a `type`: `text`, `number` (shown with `format` in the page locale), `select` with `options`, `checkbox` or `date` (stored as "YYYY-MM-DD").
- Keep the rows with `rows` and `onRowsChange`, which receives the new rows and the cells that changed in one call per edit, paste or clear; `onCellChange` reports each cell.
- Check values with `required` and `validate`, which returns the message; the editor stays open with the error, and invalid cells already in the data are marked and read with their message.
- Mark `readOnly` on columns people only read, such as an id; set `stickyFirstColumn` and `maxHeight` for long or wide grids.
- Copy and paste use TSV, so a range goes to and from any spreadsheet; pasted values are read by the column type, and those that do not fit are skipped and counted.
- Mark `sortable` on columns people sort: the header sorts ascending, descending, then back to the original order; the order is kept by row id, so an edit does not move the row. Control it with `sort` and `onSortChange`.
- Set `selectable` for actions on several rows: a checkbox starts each row and one in the header picks every row; the ids come in `onSelectionChange`.
- Set `resizableColumns` when people need to read long text; the header edge drags or moves with the arrow keys, and `onColumnResize` gives the width to keep. Web only.

Choose something else:

- Reading and sorting records without editing them: Table.
- One text edited in place: InlineEdit.
- Thousands of rows: VirtualList, or paginate on the server.

| Key | What it does |
|---|---|
| `↑` `↓` `←` `→` | Moves the active cell; with `Ctrl` or `Cmd`, to the edge of the grid. |
| `Shift` + arrows | Extends the selected range. |
| `Enter` / `F2` / typing | Starts editing the cell; typing replaces the value. |
| `Enter` | Saves and moves down; on a checkbox, switches it. |
| `Tab` | Saves and moves right while editing; otherwise leaves the grid. |
| `Esc` | Cancels the edit and keeps the old value. |
| `Space` | Switches a checkbox cell. |
| `Delete` / `Backspace` | Clears the selected cells. |
| `Home` / `End` | Moves to the first or last cell of the row; with `Ctrl` or `Cmd`, of the grid. |
| `Ctrl` / `Cmd` + `C`, `X`, `V` | Copies, cuts or pastes the selected range as TSV. |
| `Ctrl` / `Cmd` + `A` | Selects every cell. |
#### Charts

[API and examples](../ai/components/Charts.json)

How to use:

- Use it to show numbers that change or compare: sales by month, share by channel, distribution of values.
- Choose the chart by the question: line for time, bars to compare, pie only for parts of a whole with few slices.
- Always set `title`, the axis titles (`yTitle`, `xTitle`) and `formatY` with the unit.
- Offer the data as a table next to it when people need the exact values.

Choose something else:

- One number with its trend: Stat.
- A score from 0 to 100: ScoreGauge.
- Exact values to look up: Table.

| Key | What it does |
|---|---|
| `Tab` | Moves focus to the chart. |
| `←` or `→` | Moves between the points or bars, and reads the value. |
| `Home` or `End` | Goes to the first or last point. |
| `Enter` or `Space` | Highlights the point in focus. |
| `Escape` | Clears the highlight. |
#### Matrix2x2

[API and examples](../ai/components/Matrix2x2.json)

How to use:

- Use it to place items by two criteria and see which quadrant each one falls in: impact and effort, risk and likelihood.
- Name the axes with `xLabel` and `yLabel`, and each quadrant in `quadrants` ("Do now", "Plan").
- Pass the `points` in order of priority; open the detail of the chosen point in `onPointClick`.
- Set `showLabels` to write each name beside its point when the matrix has to read without a list; with many points close together, leave it off and show the chosen one in `onPointClick`.

Choose something else:

- Values over time: Charts.
- A ranked list: Table with sorting.

| Key | What it does |
|---|---|
| `Tab` | Moves from one point to the next, in order of priority. |
| `Enter` or `Space` | Selects the point in focus, or clears it. |
#### Timeline

[API and examples](../ai/components/Timeline.json)

How to use:

- Use it for the milestones of a journey: an order from purchase to delivery, a project from kick-off to launch.
- Pass the `items` in the order they happen, each with date and title; add media or an action when a milestone needs them.
- Use `orientation="horizontal"` for few milestones in a wide area; vertical works on mobile.

Choose something else:

- Many events by people and systems: ActivityTimeline.
- Steps the person still has to do: WizardStepper.

| Key | What it does |
|---|---|
| `Tab` | In horizontal, moves focus to the timeline. |
| `←` or `→` | In horizontal, scrolls to the previous or next milestones. |
| `Home` or `End` | In horizontal, goes to the first or last milestone. |
#### EventTimeline

[API and examples](../ai/components/EventTimeline.json)

How to use:

- Use it for the history of a record: comments, changes and system events, grouped by day.
- Pass the `events` with author and time; set `locale` and `timezone` of the people reading.
- Show loading failures with `error` and `onRetry`, and an empty history with `emptyTitle` and `emptyMessage`.
- For a small widget, use `density="compact"` and `groupByDate={false}`. In new code, import it as ActivityTimeline.

Choose something else:

- Milestones of a journey: Timeline.
- A single event: ActivityItem.

| Key | What it does |
|---|---|
| `Tab` | Moves through links, actions and "Load more", in reading order. |
| `Enter` | Opens the link or runs the action. |
#### KanbanBoard

[API and examples](../ai/components/KanbanBoard.json)

How to use:

- Use it for work that moves through stages: sales pipeline, tasks, hiring.
- Pass the `columns` with their cards and save the moves in `onColumnsChange`. Open a card in `onCardClick`.
- Set a limit per column with `wipLimit` and the allowed moves with `allowedTransitions`. Check them on your server too: two people can move the same card.
- Each card can also be moved by its menu, without dragging.

Choose something else:

- Comparing many fields of each item: Table.
- Dates and deadlines: Calendar or Timeline.

| Key | What it does |
|---|---|
| `Enter` or `Space` on the handle | Picks up the card, and drops it again. |
| `←` or `→` | With the card picked up, chooses the column. |
| `Escape` | Cancels the move and puts the card back. |
#### ApprovalWorkbench

[API and examples](../ai/components/ApprovalWorkbench.json)

How to use:

- Use it for a queue of items reviewed one by one: documents to approve, submissions to check, claims to analyse.
- Pass the `items`; the list stays on one side and the item in `activeId` opens in the panel. Change it in `onActiveChange`.
- Your application decides and saves the outcome of each item.
- Mark each finished item with `state` "approved" or "rejected" so the list shows the decision; "complete" is a done item with no decision. All three count in the progress.

Choose something else:

- A decision on a single item: DecisionActions.
- A list to browse, with no decision: Table.

| Key | What it does |
|---|---|
| `Tab` | Moves through the list items and the panel actions. |
| `Enter` or `Space` | Opens the item in focus, or runs the action. |
#### Trace

[API and examples](../ai/components/Trace.json)

How to use:

- Use it to show the steps of a process people want to follow or audit: what an assistant did, a deploy, an import.
- Pass the `steps` with their state and result; each one opens to show the details and the code.
- A step's `detail` is shown as code (`detailLanguage`, default JSON); a list of files or links goes in `content`.

Choose something else:

- A history of what people did: ActivityTimeline.

| Key | What it does |
|---|---|
| `Tab` | Moves from one step to the next, and to the copy buttons. |
| `Enter` or `Space` | Opens or closes the step, or copies the code. |
#### TreeView

[API and examples](../ai/components/TreeView.json)

How to use:

- Use it for nested folders and files, categories or a project outline: pass `items` with `children`, and `label` for screen readers.
- Mark folders whose contents come later with `hasChildren` and give `loadChildren`; the folder shows a spinner while it loads and a retry message if it fails.
- Keep the open folders in `expanded` and the chosen item in `selected` when the app needs them, for example to show the folder in a Table next to the tree.
- Pass `icon` per item for file types; `showIcons={false}` hides the folder and file icons.

Choose something else:

- One level of links: Sidebar or NavigationMenu.
- Sections that open and close in a page: Accordion.
- Where the person is in a path: Breadcrumb.

| Key | What it does |
|---|---|
| `Tab` | Moves into the tree, onto the selected item, and out of it. |
| `↑` `↓` | Moves to the item above or below. |
| `→` | Opens a closed folder; in an open one, goes to its first child. |
| `←` | Closes an open folder; otherwise goes to its parent. |
| `Home` / `End` | Goes to the first or last visible item. |
| `Enter` / `Space` | Selects the item. |
| `*` | Opens every folder at the same level. |
| Letters | Goes to the next item whose name starts with them. |

#### JsonTreeView

[API and examples](../ai/components/JsonTreeView.json)

How to use:

- Use it to inspect a JSON value: a webhook payload, an API response, a configuration. Pass `data` and `label` for screen readers; `rootName` is the start of the path (`event` gives `event.order.items[0]`).
- `defaultExpandDepth` sets how many levels start open (1 by default). Empty objects and lists show `{}` and `[]` and do not open.
- The bar on top shows the path of the chosen item and copies it: `pathFormat="js"` writes `event.order.customer["tax-id"]`, with brackets where the key is not a plain name; `pathFormat="pointer"` writes the JSON Pointer `/order/customer/tax-id`. `onSelect` gets the path and the whole value, even when the row cuts a long text at `maxStringLength`.
- On mobile the package does not copy by itself: pass `onCopy` and copy there (for example with expo-clipboard); without it the copy button does not show. On the web `onCopy` is called after the path is in the clipboard.
- `showPath={false}` hides the bar, for when the app shows the chosen value elsewhere.
- `data` takes `JsonValue`, exported by the package. A value typed `unknown` or `Record<string, unknown>`, as `response.json()` gives, goes in with `as JsonValue`.
- The keys at the top of `data` are the first rows: the root object or list is not a row, so `onSelect` never gets an empty path. A single value in `data` is one row named `rootName`.
- When `data` changes, the chosen item stays chosen if its path still exists, and the open items that still exist stay open; otherwise the choice clears. To start over with each new value, give the tree a `key`.

Choose something else:

- Folders and files, or any tree that is not JSON: TreeView.
- A few fields to read, not to explore: KeyValueList.
- Raw JSON to read or copy whole: CodeBlock.

| Key | What it does |
|---|---|
| `Tab` | Moves into the tree, onto the chosen item, then to the copy button. |
| `↑` `↓` | Moves to the item above or below. |
| `→` | Opens a closed object or list; in an open one, goes to its first item. |
| `←` | Closes an open object or list; otherwise goes to its parent. |
| `Enter` / `Space` | Chooses the item and shows its path. |

#### VirtualList

[API and examples](../ai/components/VirtualList.json)

How to use:

- Use it for lists with hundreds or thousands of rows, such as a log, an inbox or a catalog: pass `items`, `renderItem`, `getKey` with a stable id and `label` for screen readers. Only the rows in view, plus `overscan`, are in the page.
- When every row has the same height, set `itemHeight`: it is the fastest mode and scrolling to a row is exact. When rows differ, leave it out and set `estimateHeight` close to the usual height; each row is measured once it is drawn.
- Keep each row simple and without its own scroll. With `selectable`, rows become options of a single-choice list, so do not put buttons or links inside them.
- Load the next page in `onEndReached`: it is called once per length of `items` when the view gets near the end. Set `loading` while it runs, so the list shows and announces it, and `hasMore={false}` when there is nothing left.
- Use the ref to call `scrollToIndex(index, { align })`, e.g. to bring a chosen row into view. The scroll is smooth unless the person asked for reduced motion.
- Pass `emptyState` with what to do next when there are no items; without it the list says "Nothing here yet".

Choose something else:

- Up to a few hundred rows with columns, sorting or filters: Table.
- Pages of results the person moves through on purpose: Pagination.
- Cards of different heights in columns: Masonry.

| Key | What it does |
|---|---|
| `Tab` | Moves into the list, onto the last row in focus, and out of it in one step. |
| `↑` `↓` | Moves to the row above or below; the list scrolls to show it. |
| `PageUp` / `PageDown` | Moves one screen of rows up or down. |
| `Home` / `End` | Goes to the first or the last row, even if it was never drawn. |
| `Enter` / `Space` | Picks the row, when the list is selectable. |

#### LogViewer

[API and examples](../ai/components/LogViewer.json)

How to use:

- Use it for the output of a build, a deploy, a job or a server: pass `lines` as plain text, or `entries` with `level`, `time` and `group`. Thousands of lines are fine; only the ones in view are in the page.
- Each line shows its number and its level as a word ("ERROR", "WARN") and a color. Without `level`, it is read from the start of the text.
- To show the detail of a line beside the log, pass `onLineSelect` and `selectedLine`.
- Choose the level filter buttons with `levelFilters` (`["info", "warn", "error"]` leaves debug out, `false` hides them when the screen has its own filter) and rename them with `levelLabels` (`{ error: "Critical" }`).
- Set `streaming` while lines arrive. The view follows the end until the person scrolls up; then "Jump to end" appears. Keep it with `follow` and `onFollowChange`.
- Search marks every match and shows "3 of 12"; `Enter` and `Shift` + `Enter` move between them, opening a folded step when needed. The level buttons hide and show each level, with its count.
- Pass `groups` to fold lines into steps, as in a CI run. Each line can be copied, or its link (`#L12` by default, or `lineHref`).
- Terminal colors become theme colors and are never injected as HTML. Screen readers hear new errors, grouped, and the end of the stream, never each line.

Choose something else:

- A fixed block of code to read and copy: CodeBlock.
- A list of events with people and dates: ActivityTimeline or EventTimeline.
- A long list of anything else: VirtualList.

| Key | What it does |
|---|---|
| `Tab` | Moves through search, the level and option buttons, the list, and the copy buttons of the line in focus. |
| `Enter` / `Shift` + `Enter` in search | Goes to the next or the previous match. |
| `Escape` in search | Clears the search. |
| `↑` `↓` | Moves to the line above or below. |
| `PageUp` / `PageDown` | Moves one screen of lines up or down. |
| `Home` / `End` | Goes to the first or the last line. |
| `Enter` / `Space` on a step | Opens or closes the step. |

#### Gantt

[API and examples](../ai/components/Gantt.json)

How to use:

- Use it for a roadmap or a project plan: pass `items` with `start` and `end` as "YYYY-MM-DD", and `label` for screen readers.
- Give items a `group` to put them under a row that opens and closes; `defaultCollapsed` starts some groups closed.
- Set `progress` and `status` to fill part of the bar and color it; the status is also read in the name of the row and shown in the legend.
- Mark a date with `milestone`, and link items with `dependsOn` to draw an arrow from the end of one to the start of the next.
- Choose `scale` "week", "month" or "quarter"; the dates in the header follow the locale. Pass `today` to fix the "Today" line, or `null` to hide it.
- When `onItemClick` opens the item in a drawer or a side panel, pass its id in `selectedId`: the row stays highlighted and is read as selected.
- The timeline scrolls sideways inside the component with the names fixed; the page never scrolls sideways, even at 375 px.
- On a phone the name of each row wraps to two lines instead of being cut, and each date in the header stays at the start of the visible part of its column.

Choose something else:

- Events on a time axis without duration: Timeline.
- Tasks by stage, moved between columns: KanbanBoard.
- Appointments on given days: Agenda or Calendar.

| Key | What it does |
|---|---|
| `Tab` | Moves into the roadmap, onto the last row in focus, and out of it. |
| `↑` `↓` | Moves to the row above or below; the timeline scrolls to show the bar. |
| `→` | Opens a closed group; in an open one, goes to its first item. |
| `←` | Closes an open group; on an item, goes to its group. |
| `Home` / `End` | Goes to the first or last row. |
| `Enter` / `Space` | Opens the item, or opens or closes the group. |

#### WeekCalendar

[API and examples](../ai/components/WeekCalendar.json)

How to use:

- Use it to see and rearrange a week of meetings, shifts or bookings: pass `events` with `start` and `end` and set the hours shown with `startHour` and `endHour`. Events that overlap cascade: each one sits a little to the right of the one before, so every title stays in view.
- Moving needs `onEventChange`: drag an event to another day or hour, or drag its bottom edge to change the end, in steps of `step` minutes. Update `events` there; otherwise the event goes back. `locked` events can be opened but not moved.
- `onEventSelect` opens an event on click or Enter, and `onSlotSelect` gets the hour of an empty cell that was clicked, to create an event there.
- Pass `weekStart` to choose the week and `now` to fix the "now" line; without `now` it follows the device clock, and `null` hides it. Days and hours follow the page locale.
- On a narrow screen the days scroll sideways inside the component, with the hours and the day names fixed, and it opens on today. On touch, the first tap focuses an event and a drag on it moves it; elsewhere the grid scrolls.

Choose something else:

- A list of appointments by day: Agenda.
- Picking one date: Calendar or DatePicker.
- Work that spans weeks or months: Gantt.

| Key | What it does |
|---|---|
| `Tab` | Moves through the events in order, then to the grid of empty cells. |
| `↑` `↓` | Moves the event in focus one step earlier or later; in the grid, goes to the hour above or below. |
| `←` `→` | Moves the event to the day before or after; in the grid, goes to the next day. |
| `Shift` + `↑` `↓` | Makes the event end one step earlier or later. |
| `Enter` / `Space` | Confirms the new time, opens the event when it did not move, or picks the empty cell in focus. |
| `Escape` | Cancels the move and puts the event back. |

#### DeliveryTracker

[API and examples](../ai/components/DeliveryTracker.json)

How to use:

- Use it to follow an order after checkout, as in food and parcel apps: pass `stages` in order and the id of the stage it is in now in `current`. The ids "placed", "preparing", "out-for-delivery", "arriving" and "delivered" get a translated label; any other id needs its own `label`.
- Give each stage that already happened a `time`; it shows as the hour in the page locale. Pass `timeZone` when the hours must follow the store or the customer and not the device.
- For a delivery over several days, pass `stageTimeFormat` with `day` and `month` (as in `{ day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }`) so each stage shows the date too.
- Pass `eta` with `from` and `to` for the arrival window. Set `status` to "delayed" with a `note` saying why, "cancelled" to stop at the stage reached, or "delivered" to close every stage and show the delivery time.
- Add `map` with `destination`, `courier` and `route` as [longitude, latitude]. Nothing is fetched: update the props as the courier moves. The courier and the destination are buttons that screen readers read with the distance, and a sentence under the map says the same in text.
- To draw the neighbourhood, add `streets` (lines) and `areas` (outlines with `kind` park, water or building) to `map`. They go under the route and do not move the framing, which follows the route and the markers.
- Each change of `current` or `status` is announced once to screen readers; the first render says nothing. Leave the map out on screens where the stages are enough.

Choose something else:

- Milestones of a longer journey with descriptions: Timeline.
- Steps the person moves through and can go back to: WizardStepper.
- A history of what happened and who did it: EventTimeline.

| Key | What it does |
|---|---|
| `Tab` | Moves to the map, then to the destination and the courier markers. |
| `Enter` / `Space` | On a marker, calls `onMarkerSelect` with "destination" or "courier". |

#### Ticket

[API and examples](../ai/components/Ticket.json)

How to use:

- Use it for a boarding pass, an event ticket or a bus ticket: the same API, with `from`/`to`, `status` and `code` all optional. An event ticket leaves out the route and sets `timeZone` on the ticket.
- Times come as ISO 8601 with offset or `Z` (`"2027-03-14T08:00:00-03:00"`), or as a `Date`. Each time shows in the zone of its place: `from.timeZone` by default, `to.timeZone` with `place: "to"` (the arrival). A string without offset would read in the device zone. A zone `Intl` does not know falls back to the device zone and the ticket still renders.
- When a time changed, pass the plan in `scheduled` and the new time in `current`: the original stays visible and crossed out, the new one shows beside it, and screen readers hear "was 07:20, now 08:05". If `current` is the same instant as `scheduled`, no change shows.
- `fields` are `{ label, value, emphasis? }`. Write the value without the word of the label: `"12"`, not `"Gate 12"`. Empty values (undefined, null or blank text; `0` counts as a value) hide and the next fields move up. A part with nothing left (times, fields, badges, code, actions) leaves the screen whole.
- `status` (`onTime`, `delayed`, `gateChanged`, `boarding`, `cancelled`) shows as a badge with a word and a color, in the page language.
- Badges with `assistance: true` (wheelchair, help to board) show after the others, whatever the order you pass.
- `code.type: "qr"` is drawn with the Refy QRCode from `code.value`; `aztec`, `pdf417` and `code128` come as an image in `code.src`, on a light plate in every theme. `code.alternateText` shows under the code, so the person can type it when the scanner fails; `code.label` is the accessible name ("Ticket code" by default).
- `actions` go under the code; the first one is the main button. "Add to wallet" is an action the app handles with its own button: the component draws no third-party wallet art.
- `variant="row"` is one line for a list of trips: issuer, route, first time and status, without fields, code or actions.
- Without a route, the row shows `title` (the name of the show or event). The row is not a button: to open the full ticket, put a Button or a link beside it.
- The accessible name is `label`, or the `title`, or the route. `locale` and `timeFormat` change how the times read (`{ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }` for an event on another day).

Choose something else:

- A delivery on its way, with stages and a map: DeliveryTracker.
- Picking the seat before the ticket exists: SeatMap.
- A product, place or listing to choose, not a ticket to show: EntityCard.
- Only a code to scan, with no ticket around it: QRCode.

| Key | What it does |
|---|---|
| `Tab` | Moves between the ticket actions; the rest of the ticket is read in order. |
| `Enter` / `Space` | Presses the focused action. |

#### DiffView

[API and examples](../ai/components/DiffView.json)

How to use:

- Use it to review a change, as in a GitHub pull request: pass `oldText` and `newText` and the diff is computed line by line, or pass `hunks` that a server or `git diff` already produced.
- `mode="unified"` shows one column with removed lines above added ones; `mode="split"` shows old and new side by side. On a phone, keep unified.
- Unchanged runs longer than `context` lines around each change fold into "Show N lines". Set `filename` so the header and the table have a name.
- Added and removed lines are announced as "added" and "removed", not only by color; the changed words inside a line are marked with `ins` and `del`.

Choose something else:

- A single block of code with no comparison: CodeBlock.
- Two versions of a value or a short field: KeyValueList or ComparisonTable.
- A before and after image: CompareSlider.

| Key | What it does |
|---|---|
| `Tab` | Moves to the code block, then to each "Show N lines" button. |
| `←` `→` | With the code block in focus, scrolls long lines sideways. |
| `Enter` / `Space` | On "Show N lines", opens the hidden lines and moves the focus to the first of them. |

### Content and identity

#### Coverflow

[API and examples](../ai/components/Coverflow.json)

How to use:

- Use it to browse a finite set of covers or visual references and pick one: albums, themes, templates.
- Draw each item with `renderItem` using only image and text: links and buttons inside it do not work.
- Selecting moves the item to the center (`onSelectionChange`); opening it is a separate step (`onActivate`).
- `loop` makes it circular: next on the last item goes back to the first. `autoplay` advances on its own every 5 s, or `{ interval }` from 2 s up, and offers a pause button.
- `autoplay` stops while the pointer is over it, while focus is inside, with the tab hidden and with reduced motion. Without `loop`, it stops on the last item.

Choose something else:

- A long list to read: a list or a grid of ContentCard.
- Slides that people only go through: Carousel.

| Key | What it does |
|---|---|
| `Tab` | Moves to the item in the center and to the controls. |
| `←` or `→` | Selects the previous or next item. |
| `Home` or `End` | Selects the first or last item. |
| `Enter` or `Space` | Opens the item in the center. |
#### PropertyCard

[API and examples](../ai/components/PropertyCard.json)

How to use:

- Use it for items people browse and compare by picture and facts: listings, products, places, courses.
- Fill `title`, `media` and a few `facts`; add `badges`, `summary` or `matchScore` when they help decide.
- Choose `layout` by place: vertical in grids, horizontal in lists. Put the actions in `actions`.
- In new code, import it as ContentCard.

Choose something else:

- A destination with one line of context: NavCard.
- Deciding on items one at a time: DecisionDeck.

| Key | What it does |
|---|---|
| `Tab` | Moves through the media controls and the actions of the card. |
| `←` or `→` on the media | Shows the previous or next photo, as in MediaGallery. |
#### SwipeDeck

[API and examples](../ai/components/SwipeDeck.json)

How to use:

- Use it to decide on items one at a time, like or skip: candidates, listings, suggestions.
- Save each decision in `onAction`. The buttons do the same as the gesture, so people who do not swipe can decide too.
- For a yes or no queue, pass `actions={["reject", "select"]}` so Save leaves, and rename the buttons with `labels` (`{ reject: "Pass", select: "Like" }`); the drag label follows the same text.
- Offer to start over in `onReset` when the cards end. In new code, import it as DecisionDeck.

Choose something else:

- Slides with no decision: Carousel.
- Comparing several items side by side: a grid of ContentCard.

| Key | What it does |
|---|---|
| `←` | Skips the card. |
| `→` | Keeps the card. |
| `Tab` | Moves to the action buttons. |
#### IntentComposer

[API and examples](../ai/components/IntentComposer.json)

How to use:

- Use it as the box where people describe what they want in their own words, by text or voice: a search, an order, a question to an assistant.
- Offer `examples` of good requests and the `filters` that narrow it. Handle the request in `onSubmit`.
- For the compact box of a chat, use `rows={1}` and `submitOnEnter`: Enter sends and Shift+Enter breaks the line.
- While your service processes, set `state`; then show what was understood in `understoodSummary`, with a way to edit.
- The component does not run AI: your application interprets the text.

Choose something else:

- A plain form field: Input or Textarea.
- Messages of a conversation: Message and MessageScroller.

| Key | What it does |
|---|---|
| `Tab` | Moves through the filters, the text, the voice button and Continue. |
| `Enter` | In the text, starts a new line. Sending is on the Continue button. |
#### Masonry

[API and examples](../ai/components/Masonry.json)

How to use:

- Use it for photos, pins or cards of different heights, as in Pinterest and Unsplash: one child per item, and `label` for the list.
- The number of columns follows the width: `minColumnWidth` sets the narrowest column and `maxColumns` the most columns. On a phone it falls to one or two.
- Items keep their order: reading and Tab go 1, 2, 3, row by row, never down one column first.
- With `hasMore` and `onLoadMore`, a "Load more" button sits at the end; when the new items arrive, the focus goes to the first of them and the count is announced. Set `loading` while they load.

Choose something else:

- Items of the same size in rows: a CSS grid of Card.
- Photos that open in a viewer: ImageGallery.
- One featured item at a time: Carousel or Coverflow.

| Key | What it does |
|---|---|
| `Tab` | Moves through the items in their order, then to "Load more". |

#### CommentThread

[API and examples](../ai/components/CommentThread.json)

How to use:

- Use it under an issue, a document or a task: pass `comments`, oldest first, each with `author`, `body` and `createdAt`, and the replies in `replies` (one level).
- Pass `currentUser` and handle `onReply`, `onEdit`, `onDelete` and `onReact` in your app; the component never changes `comments` by itself. Without `currentUser`, the thread is read only.
- To close a conversation, keep `resolved` with `onResolvedChange`: it shows "Resolve" and, once resolved, "Resolved" and "Reopen", and takes no new replies.
- `onReply` gets the text, the id of the comment answered (`null` for a new comment at the bottom) and the mentions; pass `mentionOptions` to suggest people after "@".
- Only comments whose author has the id of `currentUser` show Edit and Delete; deleting asks for confirmation first, and the header says "edited" when you set `edited`.
- Dates show as relative time in the locale ("2 hours ago", "yesterday"), with the full date on hover; pass `now` to fix the reference time.
- Set `loading` while the comments load; with no comments, the thread says so and keeps the field to write the first one.

Choose something else:

- A chat with messages that arrive live: Message and MessageScroller.
- A history of events without replies: ActivityItem or EventTimeline.
- Only reacting to a post, without comments: Reactions.

| Key | What it does |
|---|---|
| `Tab` | Moves through the reactions, Reply, Edit and Delete of each comment, and the comment field. |
| `Enter` or `Space` on Reply | Opens the reply field under the comment and puts the focus in it. |
| `Ctrl` + `Enter` | Sends the reply or the comment, or saves the edit. |
| `Esc` in a field | Cancels the reply or the edit and puts the focus back on the comment. |
| `@` | Opens the people suggestions in the field. |

#### StoryViewer

[API and examples](../ai/components/StoryViewer.json)

How to use:

- Use it for short photo and video posts that expire, as in Instagram: StoryRing shows a row of rings, one per person, and opens the viewer with `startUserId` in `onSelect`.
- Each person has `items`; a photo stays 5 seconds (`duration` changes it) and a video plays to its end. At the end of a person the viewer moves to the next one, and after the last one it closes.
- Mark items as seen in `onSeen`: the ring counts only new items in its name ("View stories by Ana, 3 new") and turns gray when everything was seen.
- Tap the left half to go back and the right half to go forward, hold to pause and swipe down to close; the pause, previous, next and close buttons do the same for people who do not use gestures. With reduced motion the viewer opens paused.

Choose something else:

- Photos that stay and open one by one: ImageGallery.
- One featured item at a time inside the page: Carousel or Coverflow.
- A single video: Video.

| Key | What it does |
|---|---|
| `Tab` | Moves through the rings; inside the viewer, through pause, close, previous and next, without leaving it. |
| `Enter` | On a ring, opens that person's stories. |
| `→` / `←` | Goes to the next or the previous item. |
| `Space` | Pauses or resumes. |
| `Escape` | Closes the viewer and returns the focus to the ring. |

#### MiniPlayer

[API and examples](../ai/components/MiniPlayer.json)

How to use:

- Use it to keep audio playing while people move between screens, as in music and podcast apps: cover, title and artist, play and pause, and a thin progress bar.
- With `track.src` it plays the file itself; when your app plays the audio, leave `src` out and drive `playing`, `onPlayingChange` and `currentTime`.
- Pass `onPrevious` and `onNext` for a queue and `onExpand` to open the full player; each button only shows when its callback exists. When a track with `src` ends, `onNext` is called.
- A new `track.id` is announced to screen readers ("Now playing: title, artist"); the first track is not.
- The default `position="sticky"` keeps it at the bottom of the scroll area and `"fixed"` at the bottom of the screen; it adds the safe area at the bottom. With a BottomNav, set `aboveBottomNav` and render it right before the BottomNav: it sits on top of the bar, offset by `--bottom-nav-height`, and never covers it.

Choose something else:

- A player inside the page content, with seeking and 15-second skips: AudioPlayer.
- A video: Video.

| Key | What it does |
|---|---|
| `Tab` | Moves through previous, play, next and open, in visual order. |
| `Enter` / `Space` | Activates the button in focus. |

### Structure and composition

#### AppShell

[API and examples](../ai/components/AppShell.json)

How to use:

- Use it as the frame of an app: sidebar on the left, top bar and the content of the page.
- Configure the sidebar in `sidebar` and the top bar in `topbar`; the page goes in `children`.
- Turn on `responsiveSidebar` so the sidebar becomes a drawer on mobile. Limit the reading width with `contentMaxWidth`.
- Pass a BottomNav in `bottomNav`: it shows at the bottom at 720 px or less, in place of the sidebar.
- The page keeps 72 px clear under the fixed top bar when the browser scrolls to a focused control. With a taller top bar, set `--app-shell-scroll-padding` on `html`: scroll padding belongs to the document, so the `ThemeProvider` cannot set it.

Choose something else:

- A public site page: SiteHeader, Hero, Section and SiteFooter.
- An app made only for phones, with a bottom bar and no sidebar: PageHeader and the page, with a BottomNav at the end, without AppShell.

| Key | What it does |
|---|---|
| `Tab` | First stops on "Skip to content", which takes focus straight to the page; then goes through the sidebar, the top bar and the page. |
| Other keys | Each part keeps its own: see Sidebar, Topbar and WorkspaceSwitcher. |
#### Sidebar

[API and examples](../ai/components/Sidebar.json)

How to use:

- Use it for the main places of an app, always visible on the side: Home, Projects, Reports, Settings.
- Split items into `groups`, mark the page open with `activeId`, and put the main creation action in `cta` ("New project").
- Use `workspaces` to switch companies at the top, and `account` for the person at the foot.
- `icon` on each item is optional: without it the item shows only the label, and the first letter of the label when the sidebar is collapsed to icons.

Choose something else:

- Areas inside a settings page: SettingsSubnav.
- A site with few pages: NavigationMenu.

| Key | What it does |
|---|---|
| `Tab` | Moves through the items, in reading order. |
| `Enter` | Opens the item in focus. |
| Menus | The workspace and account menus use the keys of WorkspaceSwitcher and Menu. |
#### BottomNav

[API and examples](../ai/components/BottomNav.json)

How to use:

- Use it for the main destinations of a phone screen, three to five of them, each with an `icon` and a short `label` that are always visible.
- Give each item an `href` to render links, or leave it out and use `onSelect` to switch screens yourself; pass the current destination in `value`, and it gets `aria-current="page"`.
- Use `badge: true` for a dot and a number for a counter; screen readers hear "Inbox, 3 new", or your own `badgeLabel`. Counts above `max` show as "99+".
- Put the main creation action in `action` ("New post"): it sits raised in the middle and the destinations split around it.
- The bar adds the safe area at the bottom of the screen (`env(safe-area-inset-bottom)`); add `viewport-fit=cover` to the page's viewport meta tag so the browser reports it. `position="fixed"` pins it to the screen; the default `sticky` keeps it at the bottom of the scroll area.

Choose something else:

- Navigation on wide screens: Sidebar or NavigationMenu.
- Switching views of the same content: Tabs or Segmented.
- More than five destinations: keep the main ones and move the rest to a "More" screen or a Drawer.

| Key | What it does |
|---|---|
| `Tab` | Moves through the destinations in visual order, including the middle action. |
| `Enter` | Opens the destination in focus. |
| `Space` | Opens the destination in focus when it is a button. |
#### Topbar

[API and examples](../ai/components/Topbar.json)

How to use:

- Use it at the top of each app page: where the person is, search, and the global actions.
- Show the path in `crumbs`, open the search in `onSearchClick`, and switch views with `tabs` or `segments`.
- Put NotificationBell, HelpMenu and UserMenu in `actions`.
- Put your product's logo or name in `logo` (an image, an SVG or text); `brand` only knows the Refy brand.
- With no search, tabs or segments, use `composition="plain"`.

Choose something else:

- The title and actions of one page: PageHeader.
- The header of a public site, with links that go to a drawer on the phone: SiteHeader.

| Key | What it does |
|---|---|
| `Tab` | Moves through the path, search, tabs and actions. |
| Other keys | Each part keeps its own: see Breadcrumb, Tabs, Segmented and Menu. |
#### Hero

[API and examples](../ai/components/Hero.json)

How to use:

- Use it for the first screen of a public page: the main title, one sentence and the main actions.
- Write the `title` as the promise of the page, the `lead` as the proof in one sentence, and put one primary and one secondary action in `actions`.
- The layout comes from the theme: switching the theme changes the hero without code.
- A Hero without media over Sections with a SectionHeader reads on two axes when it is centered, the default: declare `--hero-align: start` in the theme so title, lead and actions start on the header's line. `--hero-align` takes `start` or `center`.
- Put it straight in the page, without a container: when it spans the window it gets the page side margin (`--section-padding-inline`), the same as Section.

Choose something else:

- The title of an app screen: PageHeader.

| Key | What it does |
|---|---|
| `Tab` | Moves to the actions. The title does not receive focus. |
#### Section

[API and examples](../ai/components/Section.json)

How to use:

- Use it for each block of a public page: an argument with its proof, such as text next to an image, a demo or numbers.
- Put the proof in `aside`. Use `layout="split"` for side by side, and `reverse` to alternate sides down the page.
- On mobile the parts stack, and screen readers always read the text first.
- Set the page width with `width`: `content` for text, forms and grids, `wide` for a gallery without a title, `full` edge to edge. The widths come from the theme, so no page writes its own max-width, and SiteHeader lines up with `content`: a Section with a SectionHeader at `wide` starts off the header's line.
- Without `width`, a section that spans the window gets the page side margin, the same as `content` and `wide`; inside a narrower container, such as a `wide` section or a Card, it gets none.

Choose something else:

- Data grids inside an app: Table or Card.

| Key | What it does |
|---|---|
| `Tab` | Moves through the links and buttons of the section, in reading order. |
#### SiteHeader

[API and examples](../ai/components/SiteHeader.json)

How to use:

- Use it at the top of public pages: logo that leads home, up to five links and one call to action.
- On a narrow screen the links go to a drawer behind the Menu button; the logo and the action stay in the bar.
- Use `tone="brand"` to paint the bar in the brand color. Pass `logo` (drawn for light backgrounds), `logoInverse` (drawn for dark backgrounds) or both: the header measures its own background and shows the one made for it. With only the other one, an image logo sits on a plate of the opposite tone, so it never disappears.
- Without a logo, `homeLabel` shows as the name of the site, cut with an ellipsis before the action and the Menu.
- Pass `onNavigate` when the app has its own router; without it the links follow `href`.

Choose something else:

- The top bar of an app, with search, tabs or breadcrumbs: Topbar.

| Key | What it does |
|---|---|
| `Tab` | Moves through the logo, the links, the action and, on a narrow screen, the Menu button. |
| `Enter` | Opens the link, or the drawer from the Menu button. |
| `Esc` | Closes the drawer and returns focus to the Menu button. |
#### SiteFooter

[API and examples](../ai/components/SiteFooter.json)

How to use:

- Use it at the end of public pages: brand, link columns, credits and legal notes.
- Give each column a title; each one becomes a navigation named by it. Links to other sites open in a new tab and show ↗.
- Put language and color mode in `settings`.

Choose something else:

- Navigation inside an app: Sidebar.

| Key | What it does |
|---|---|
| `Tab` | Moves through the links, column by column. |
| `Enter` | Opens the link. |
## Applying it to a real screen

1. Identify the task, data, states and flows of the existing system; preserve contracts and business rules.
2. Choose controls by the guidance above, checking "Choose something else" for each one. A page composes families; it is not a new organism family.
3. Copy the public example/API and connect your state/callback. To start from a ready composition, use Templates and their complete files.
4. Use the theme for identity and the modes for light/dark/system; validate states and real text. Do not use private CSS Modules selectors.
5. Test keyboard, focus, layers and observable effects in the application. The [agent kit](AGENT_ADOPTION.md) helps with static inspection and mapping, but does not automatically prove visual quality or that every business rule is preserved.

Legacy aliases remain available per [SKINS.md](SKINS.md). The old folder/story name does not turn the component into a domain contract: in new code prefer ContentCard, MediaGallery, DecisionActions, DecisionDeck, SchedulePicker and ActivityTimeline.
