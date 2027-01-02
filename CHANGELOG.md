# Changelog

[Português](docs/pt-BR/CHANGELOG.md) · [Español](docs/es/CHANGELOG.md)

All notable changes to Refy are recorded here. The format follows [Keep a Changelog 1.1](https://keepachangelog.com/en/1.1.0/) and Refy follows [Semantic Versioning](https://semver.org/). Each version groups its changes into Added, Changed, Deprecated, Removed, Fixed and Security.

## [1.61.0] - 2027-01-02

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Added

- `ChipGroup`: new `scroll` prop puts the chips on one line that scrolls sideways, for filters or categories on the same page. The row keeps room for the 44px touch area and the focus ring, so on a phone it no longer scrolls 7px up and down under a finger, as a row built by hand with `overflow-x: auto` does. Arrow keys bring the chosen chip into view, and with a mouse a thin scrollbar stays. Without `scroll` nothing changes.

## [1.60.0] - 2027-01-02

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Fixed

- Glass theme (`"material": "glass"`): a box that scrolls no longer scrolls past its content because of the glass inside it. Each glass piece draws on a canvas larger than itself (shadow, rim, the swell of a press), and that canvas counted toward the scroll size of the box around it. On a phone, a row of chips with `overflow-x: auto` scrolled 28px up and down, and the site's navigation drawer scrolled 13px sideways. The canvas now stops at the end of what the scrolling box holds; nothing that showed is cut, and the glass looks the same.

## [1.59.0] - 2027-01-02

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Fixed

- `Hero`: the `top` line now has 12px below it (`--hero-top-gap`). In a theme without `--hero-title-margin` it sat 4px above the title and touched a large one. A theme that already spaces the title with `--hero-title-margin` gets the 12px on top of that space: declare `--hero-top-gap: 0` to keep the old spacing, as the included themes that space the title (Cobalt, Fluido, Terracotta and the Refy site theme) do.
- `PlanCard`: new hooks for the name (`--plan-card-name-size`, `--plan-card-name-weight`, `--plan-card-name-tracking`), the price (`--plan-card-price-font`, `--plan-card-price-size`, `--plan-card-price-weight`, `--plan-card-price-tracking`), the price note (`--plan-card-price-note-font`, `--plan-card-price-note-color`) and the card's top padding (`--plan-card-padding-block-start`, which the cover follows). A theme with a condensed font no longer needs a selector on internal classes, and a large name keeps its distance from the tag. Without the hooks nothing changes.

## [1.58.0] - 2027-01-01

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Changed

- Text in the package, the agent kit, the MCP tool descriptions and the docs writes Refy with a capital R, as the site already does. The package name, the commands (`refy check`, `refy audit`), the tools (`refy_search`), the `refy://` resources and the `refy` theme stay lowercase.

## [1.57.0] - 2027-01-01

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Fixed

- `Hero`: without a theme hook, the lead sat 4px under the title and ran edge to edge. It now has 16px above, a 60ch measure (`--hero-lead-max-width`; `none` restores the old line), follows the hero alignment and avoids a lone last word. The hero's default padding without a theme hook goes from 24px to 48px. Hero actions follow `--hero-align` when the theme leaves out `--hero-actions-justify`; before, a start-aligned hero kept its buttons centered.
- `refy check` warns when a top-level `Section width="wide"` with a `SectionHeader` sits under a `SiteHeader` (`page-width-wide-title`): wide is wider than the header, so the title leaves the header's line. It also warns when a Hero without media sits over Sections with a SectionHeader and the theme does not set `--hero-align` (`page-hero-axis`): the top reads on two axes; declare `--hero-align: start`.
- `AccessibilityPanel`: the saturation options now share the width like the text size options. At 390px the right segment ran 3px past the edge and the page scrolled sideways.

## [1.56.0] - 2027-01-01

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Added

- Templates for real estate, the step that closes the deal: Compare homes (`compare-homes-01`), saved apartments side by side with the monthly cost, space and building, the best of each row marked, only the differences on a switch and a home that leaves with undo; Rental offer (`rent-offer-01`), who will live there, the proposed rent with the month's total beside it, the move-in date, what you ask in the apartment and a note, then a summary of what the owner sees; and Offers received (`offer-review-01`), the owner's list of offers with accept, answer with another value or decline with a reason, where accepting one puts the others on hold.

## [1.55.0] - 2027-01-01

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Fixed

- `refy_audit`: a Refy token published in `tokens.css` outside the foundation set (the `--chart-*` data colors, `--shadow-1`, `--shadow-2`) now counts as a Refy token. Until 1.54.0 a site that painted a chart with `var(--chart-primary)` lost token points, because the audit saw the color the token is defined with. The token contract is still measured by the foundation tokens only.

## [1.54.0] - 2027-01-01

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Fixed

- `refy_translate`: a section with prices in currency but no plan signal (a period such as /month, a choose or subscribe action, a plan name) no longer reads as pricing with PlanCard; short values in currency or percent read as Stat. A table whose cells are form fields reads as data entry with DataGrid and keeps the fields outside it, instead of a plan comparison, and a region built by script (empty table body, template, add-row button) gets a note to pass the html after the page loads.
- `refy_search` in Portuguese and Spanish: citation, quote, percent change, dropdown menu, highlighted number and bibliographic reference find Citation, Stat and Select; on its own, fonte or fuente is the source of the data, and the typography sense comes from phrases such as fonte para dislexia. Comparison table puts ComparisonTable before Table. A new test checks 25 pairs: the family that the English query finds in the top 3 shows up in the top 3 in Portuguese and Spanish.
- `refy_search`: four keys repeated in the search glossary (configuracoes, rodape, cabecalho, encabezado) were removed; only the last one ever counted, so results are the same. A test fails on any repeated key.

## [1.53.0] - 2027-01-01

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Fixed

- Templates: password recovery says on each step what to do, accepts any six-digit code and keeps the blurred photo behind it unreadable; the workout panel keeps its contrast in dark mode, lets a run end before the first kilometer and says that it does not count; the project page answers what is left, shows recent activity and moves over for the conversation panel on a computer; the playlist reads each row by its own text and keeps the player title on one line; health goals return the focus to the goal after changing it; notifications open each notice in a panel, say who a follow button is for and announce when all are read.

## [1.52.0] - 2026-12-31

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Added

- `refy_audit`, in the local and remote MCP servers, and `refy audit`, in the CLI, grade how closely a site or project follows Refy from published criteria: token use for color, font, radius and shadow, Refy families versus raw controls (in a project folder) and static accessibility checks. In a folder, an identical stylesheet, `<style>` block or rule counts once, and build output, third-party code and generated pages are left out and listed with the reason (`--exclude` and `--include-generated` adjust it). Each criterion returns its conforming and total counts. What cannot be measured is reported as not measured, and a site without the Refy token contract gets no grade. Weights and thresholds live in `tools/refy-agent/audit-criteria.json` and on the Conformance audit page of the Docs, which also shows the badge for each report stored in the repository. Proposed by iosbilario ([#23](https://github.com/viniciuscoimbra/refy-design/issues/23)).
- The sitemap lists each page's share image, so Google Images can find it. Until 1.51.0, the images were only in the share tags, which image search does not read.

### Changed

- Built with Refy, in the Docs, lists the public sites that credit Refy, from `site/showcase.json`, with each one's audit grade when the repository has its report. Observatório de Taxas is the first site after refy.design ([#23](https://github.com/viniciuscoimbra/refy-design/issues/23)).

## [1.51.0] - 2026-12-31

Mobile: `@refy-design/mobile` does not follow and stays at 1.28.0.

### Added

- The Compatibility page in the docs and the home show how compatible Refy is with ChatGPT (Codex), as a High, Medium or Low level. Each component page shows the level of every model measured on it.

## [1.50.0] - 2026-12-31

Mobile: `@refy-design/mobile` goes to 1.28.0, with numeric `gap` and `justify="between"` on `Stack`, `layout="grid"` on `KeyValueList`, `description` on `PageHeader`, and `block`, text `rules` and `onValueChange` on `PasswordInput`.

### Added

- `PasswordInput` takes `onValueChange`, the name Input, Select and Switch use for the value, and `Stack` takes `justify="between"` as another name for `"space-between"`. In the AI tests of `Stack`, Haiku wrote both.
- `PasswordInput` takes `block`, like Input, and plain texts in `rules`: a text shows as a requirement without the met mark, because only a rule object with `test` can be checked. In the AI tests of `Stack`, Haiku passed both to the password field and the screens did not compile.
- `Stack` takes the step number of the theme spacing scale in `gap`: `gap={4}` is `--space-4`, the same as `"md"`. In the AI tests, Haiku wrote `gap={4}` in every screen of one session, which did not compile.
- `KeyValueList` takes `layout="grid"` as another name for `"columns"`, and `PageHeader` takes `description` as another name for `lead`. In the AI tests, Haiku used both names and the screens did not compile.

### Fixed

- `Table`: the documentation gains an example of a whole page, with the title and the action in `PageHeader` and the page in `Stack as="main"`, and a usage line saying the page title never goes in a loose `h1` above the table. In the blind AI test on Codex, 6 of the 9 screens on 1.46.0 put a loose `h1` above the table (3 of 9); with the example alone, 6 of 9; with the usage line too, 9 of 9 on the local package, also after the example moved to a subject outside the test requests.
- `ReferenceRange`: for a list of readings, the documentation now says to put one `ReferenceRange` per reading and keeps `referenceStatus` for a column inside a `Table`; it gains the example "List of readings". In the blind AI test on Codex, the three list screens on 1.46.0 used `referenceStatus` with a Badge and no `ReferenceRange` (6 of 9); with the fix, 9 of 9 on the local package.
- `Checkbox`: a usage line says the page title goes in `PageHeader`. On Codex, with the whole-screen example alone, one session of three still wrote a loose `h1` (6 of 9, as on 1.46.0); with the line too, a new blind round made 9 of 9.
- `VideoCall` made 9 of 9 in a new blind round on Codex with the photo rule above (0 of 9 on 1.46.0). `Avatar` and `FloatingPanel` went from 7 and 8 of 9 to 9 of 9 in the same round without a change to their documentation, which may be variation between rounds.

## [1.49.0] - 2026-12-31

Mobile: `@refy-design/mobile` does not follow and stays at 1.27.0.

### Added

- `Stack` takes `as="main"` and `as="article"`, so the wrapper of a whole page can be the page's `main` without a loose tag around it. In the AI test of `Checkbox`, one session wrapped the page in `<Stack as="main">`, which did not compile.

### Fixed

- `Avatar` and `Checkbox` stay Stable, now backed by a blind round: in a blind round on Sonnet with the fixes above, both made 9 of 9 screens using the family. Avatar got new requests written from the need, because in the earlier round the requests for a comment and for a header were answered with CommentThread and UserMenu, which already draw the Avatar.
- `Checkbox`: the documentation gains an example of a whole small screen, with the title in `PageHeader` and, on a real page, the wrapper in `Stack as="main"`. Its eight examples showed only the field, and in the AI tests every failure, in all three models, came from the one session that built the page around it: a title as a loose `h1` or as styled text, or a wrapper that did not compile.
- `VideoCall`: the documentation says not to pass a photo or an `img` in `video` until the call SDK gives a view; without `video`, the tile shows the Avatar. In the AI test, Codex filled every tile with a photo.

## [1.48.0] - 2026-12-31

Mobile: `@refy-design/mobile` does not follow and stays at 1.27.0.

### Changed

- Every page of refy.design has its own share image, made from its real screen when the site is built: a theme page shows the theme on a screen and names its file, a component page shows the component as it appears on its page, a template page shows the screen, and the home and AI pages show an agent asking for a screen and the Refy tools it calls. Until 1.47.0, the pages shared one image.
- Theme pages have new titles and descriptions for search and sharing: the theme name, its segment and what one file changes, in English, Portuguese and Spanish.

### Fixed

- On refy.design at phone width, the menu opens scrolled to the component whose page is open even when the section list above it arrives later; on a slow phone the component ended up off screen.

## [1.47.0] - 2026-12-30

Mobile: `@refy-design/mobile` does not follow and stays at 1.27.0.

### Added

- `Breadcrumb` takes `fit="wrap"`: when the trail does not fit its width, it wraps to a new line and every level stays in view and clickable, instead of moving the middle levels into the "…" menu. refy.design uses it in every trail, so on a phone the industry of a template and Collections stay on screen.
- `Menu` items take `href`: the item is a link (`<a role="menuitem">`), so it opens in a new tab and shows its address; with `onSelect` too, a plain click calls `onSelect` and the page stays. The hidden levels of a `Breadcrumb` use it.
- `SettingsSubnav` groups take `href`: the group title becomes a link to the group's own page and is marked active there. In the component sidebar of refy.design, the Collections title leads to the collections page.

### Fixed

- `Breadcrumb`: the "…" button measures 24 × 24 px (it was 22, below the 24 px of WCAG 2.2, criterion 2.5.8), its menu is named "Hidden trail levels" instead of "Actions", and each hidden level is a link with its address.
- `Breadcrumb`: when a font finishes loading and the trail is measured again, the focus on "…" or on a level stays there; it used to fall to the page body, and keyboard and screen reader users lost their place.
- `Combobox` open from the start (`defaultOpen`) no longer scrolls the page down to itself: the active option comes into view by scrolling only the list, and the same goes for `Multiselect` when the arrow keys move through the options. On refy.design, collection pages opened scrolled down to the country field demo (about 11,000 px on a 390 px phone), with the title and the trail off screen.

## [1.46.0] - 2026-12-30

Mobile: `@refy-design/mobile` does not follow and stays at 1.27.0.

### Added

- Templates for media: Home with rails (`streaming-home-01`), the featured title over its art with play and my list, a filter by kind, continue watching in wide frames with the bar of what was seen, and posters in trending and my list; Title with episodes (`title-01`), resume where you stopped, the season picker and each episode with its length and how much was watched; Video player (`player-01`), the video and the list of what comes next, which swaps the video and moves the queue; and Who is watching (`profiles-01`), each profile a button with the name, a kids badge, add profile and the manage mode. They open in the dark, like the apps.
- Template for delivery: Delivery home (`delivery-home-01`), the delivery address, search, six categories with a photo, quick filters that add up and the stores nearby with rating, time and fee; a closed store stays in the list, faded, with the time it opens, and an empty result clears everything at once.
- Template for social: Stories (`stories-01`), one person's photos in a 9:16 frame, a bar per story that fills in five seconds, tap left to go back and right to go forward, pause, like and reply; typing pauses the story, and after the last one a card offers to watch again.
- Template for fitness: Challenge ranking (`challenge-01`), six people in a 100 km month, the top three on a podium and the rest in a list with your row marked, distance or active days to rank them, your progress with how much is left per day, and a cheer confirmed next to the list.

### Changed

- `npm run check:theme-vars` fails when a component, block or theme asks for a CSS variable, with no fallback, that no theme, token or code defines. `npm run check:template-quality` opens every template at 320, 390 and 1440 px and lists what a person would see as wrong: a phone margin off the theme value, text over a photo under 4.5:1 (a title under 3:1) at its worst pixel, cards in one row with photos or prices out of line, a font that is not the theme's, sideways scroll and an empty first screen.
- `MediaRail` takes `--media-rail-aspect` for the shape of each frame, so a rail can show wide frames instead of squares.

### Fixed

- `Calendar` keeps the keyboard focus on a day. PageUp and PageDown move the active day a month, to the last day when the month is shorter; before, they changed only the month and the focus fell out of the calendar. No key and no month arrow goes past `min` or `max`: a month with every day out of range left the grid with no day to focus. At the limit, the month arrow shows as off.
- With a finger, `Chip`, `Tabs`, `Button` with `variant="link"` and the month arrows of `Calendar` answer in an area at least 44 px tall; the chip, the link and the arrows keep how they look, and each tab grows to 44 px; chips in a `ChipGroup` that wrap get 14 px between lines and side-by-side arrows 14 px between them.
- `Calendar` with `numberOfMonths={2}` shows only each month's own days, so the first month no longer repeats the start of the next one; a night turned off by `isDateDisabled` keeps a readable ink with its strike.
- `ImageGallery` captions are at least 13 px.
- Templates: the inbox and the priorities screen no longer scroll sideways at 320 px with a theme of wider type or in Spanish; the unread badge moves under the title instead of widening the page.
- `Table` no longer adds a keyboard stop for its scroll region when the table fits or is hidden from view (screen-reader-only tables were a blank Tab stop).
- `NumberInput` size `sm` grows its step buttons to 44 px wide and the field to 36 px tall on touch screens.
- `IntentComposer` names its group after `label` when one is given, and on phones the examples wrap above the button instead of scrolling cut off.
- Templates: the menu item, customer record and visit route keep footers and buttons inside the screen at 320 px in any theme; the route marks a visit done, moves to the next stop and says so to screen readers; the menu item shows prices in its own currency; the priorities screen says in words how far the quarter is over and opens the detail right under the matrix on phones; the inbox no longer shows a conversation as open while only the list is on screen.
- Templates: the customer record keeps the page margin on a phone; prices of the store, menu and product search line up across a row, and every product card says what shipping costs; an out-of-stock product offers Notify me in place of Add to cart; the featured title on the media home has a stronger veil.
- `Checkbox` draws its box in the outline color, readable against the page at 3:1; before it used the divider color at 1.3:1.
- `WeekCalendar` draws the current-time line under the events, so it no longer strikes through the title of the meeting happening now; event titles take up to two lines, breaking between words; events at the same hour cascade, each 24 px to the right of the one before, in place of equal columns that cut two meetings to a few letters even at 1440 px; on narrow events of 30 minutes the time leaves the view and stays in the event's accessible name.
- Templates: the ride request keeps the panel on the left from 900 px with the whole route in view, says the driver and the car to screen readers and offers the fastest car when the chosen one has no driver nearby; the café home trades the floating bag for a bar with the item count and total, at the top of the right column on a computer, and the tapped Add says Added; files fit a phone with the folders folded under a button, upload a file from the device and keep Undo after a delete until the next action; the week shows one day at a time on a phone and three days up to 1280 px, starting today, with the calendars folded under a button; the lesson shows the right answer and marks the misplaced words after a wrong try; the spreadsheet tells phone users the table scrolls sideways.
- `TableOfContents` marks the first section at the top of the page and the last one at the end: a short last section never reached the reading line, so clicking it marked the one before, and the mark stayed when the page went back up.
- The Refy site theme draws field borders in the outline color, at 3:1 against the page; before they used the divider color at 1.3:1.
- Templates: the dashboard marks a project done with a labeled button, says so and offers Undo, and fits a phone with owner and date under the project name; deliveries and the chart reach December 2026; New project puts the focus in the name field, closes the phone menu and shows the new project with the focus on its row; the place search frames the whole route on a phone, counts distances from the chosen pickup and offers two ride options with prices after the destination is set, and a requested ride shows its state with Cancel request; the article wraps code on a phone, folds its contents under the title and keeps them in view on a computer; the rent page shows the rent of each of six neighborhoods in reais in every language, on two columns on a phone, without the example-data label.
- `AppShell`: in the phone drawer, the sidebar's main action closes the drawer before it runs, as the menu items do; a window it opened sat over the drawer, and the drawer stayed over the result. The focus goes back to the menu button.
- `Popover` closes when the keyboard focus leaves it and when Escape is pressed with the focus outside it; before, it stayed open over the page after Tab moved on.
- `VisitSchedulePicker` shows on each calendar day how many times are open, names the time zone in words, marks a chosen time with a check and the primary color, and offers Remove this day; before, a chosen time differed from a free one only by a thin border.
- `BarChart` keeps room after the longest bar for its value; a value such as 1h40 was cut at the edge of the chart. A narrow chart shows fewer axis ticks, so their labels no longer run together.
- Templates: the visit booking starts in January 2027 with the home above the calendar on a phone; reviews filter by star from the breakdown bars, which show the count; the roadmap shows the quarter around today and turns into a list by area on a phone; the focus timer counts only the minutes that ran; leaving the teleconsultation asks first and lets you join again; flight results show the fare next to the button and a bar to continue with the chosen flight.
- `IntentComposer` wraps its examples instead of scrolling them under the send button, labels them Common requests, and names the examples group only when there are examples; an empty group carried a label that screen readers do not allow.
- `EntityCard` names each action button with its label followed by the card's title, as in Add to cart Cast-iron teapot, so seven Add to cart buttons in a grid no longer sound the same to a screen reader.
- `VisitSchedulePicker` draws the check on a chosen time without reading it: the time button is named 08:00 and its pressed state says it is chosen, where screen readers used to read check mark 08:00.
- `Refy translate` and the MCP `refy_translate` pick a whole-screen template for one part of a description below 8 points only when the template matches every word of that part: recent orders on a sales dashboard used to get the order tracking template by the word orders alone.
- Templates: the home search assistant drops a criterion from its chip or from a sentence such as no need to be near the subway, reads R$ 3.500,00 as 3,500, sends on Enter and keeps the focus in the field; the project chat answers what was asked, with January dates; product search shows two products per row on a phone, real photos for each name and opens a product from its name; the inspiration wall shows two columns on a phone and no repeated photos; the chart explorer shows every other month on a phone and a trend with its value and change.
- `promote.mjs preparar` refuses to start on macOS without `CI=1` and `REFY_FIREFOX_CONTAINER=1`, and says why: without them, Firefox does not open on macOS and the tests run on the Storybook dev server, with false failures in the catalog.
- `PropertyPicker`: a shortcut pressed right after Esc opens its menu and the menu stays open. The focus no longer goes back late to the button that just closed, which shut the new menu.

## [1.45.1] - 2026-12-30

Mobile: `@refy-design/mobile` does not follow and stays at 1.27.0.

### Fixed

- Component pages in Portuguese and Spanish no longer show sentences in English: 155 phrases (newer prop descriptions, example names and descriptions, deprecation notes and AI test prompts) and 54 texts inside the examples gained their translation. Up to 1.43.0, 51 of the 195 pages had sentences in English.
- A test fails when a phrase of a component page has no Portuguese or Spanish translation, and `node scripts/ficha-locale.mjs --render <url>` opens every page in both languages and fails on English in the visible text, examples included. Against refy.design at 1.43.0 it found 166 sentences; against this version, none.
- The `DeviceFrame` examples load the home page of the app that shows them (`src="/"`), which exists on the site, in Storybook and in any project that copies the code. They pointed to a Storybook address, so the frame on refy.design loaded a page that does not exist, and the copied code carried that address.
- On the English and Spanish component pages, the home inside the `DeviceFrame` example is in the language of the page. It used to show the Portuguese home.
- `node scripts/lojas.mjs` also checks the version pinned in the public local plugin: when that version is not on npm, the local server does not start, and the row says to publish it or move the pin back.

## [1.45.0] - 2026-12-30

Mobile: `@refy-design/mobile` does not follow and stays at 1.27.0.

### Changed

- The theme gallery shows each theme as its own block: the card has a tinted background and a visible border, the screen sits in its own frame inside it, and the gap between themes is 32 to 40 px. Card focus is visible again, and previews appear only once their screen is ready.
- The theme gallery opens with one screen in every theme: pick a theme and only the file changes on the account home screen, with the heading font and the action, background and card colors read from the file, and a button to download it.
- Travel home: each deal opens from its name or card and leads with the total for the 3 nights, with the nightly price below; the hero subtitle reaches 4.5:1 on the green. Dates, guests, the last search, the destinations and the deal cards show the focus ring (also in Store home and Account home), the fields are 44 px tall on touch, dates and guests stack below 360 px, and picking a destination puts it in the search and moves to Search.

### Fixed

- Theme pages no longer scroll sideways on phones: with a long theme name on both sides of the previous and next links (Terracotta after Roast), the page was 14 px wider than a 390 px screen.
- The site Marquee test waits for React to mount the page. The build delivers the page ready, and React replaces it about 200 ms later; a test that grabbed the strip before that lost it mid-action.

## [1.44.3] - 2026-12-29

Mobile: `@refy-design/mobile` does not follow and stays at 1.27.0.

1.44.2 did not reach npm: two template tests failed in the public CI and passed here. 1.44.3 carries all of 1.44.2 and runs in the public CI before the tag.

### Fixed

- A template preview loads only the template it shows. It used to load all 93 to show one, 250 files per preview, and on a slower machine those files waited in line for more than 15 s.
- The component geometry test opens one family at a time. With every family open at once, the Avatar demo waited for 195 others and took more than 35 s on a slower machine.
- The workout template test stops the clock between steps: with it running, a slower machine added a second to the run summary.
- The heading font test waits for the theme before measuring, and when a preview does not load, it says what the page was still waiting for.
- The public CI also runs on candidato/v* branches: a version runs there in full before main moves and the tag is created.

## [1.44.2] - 2026-12-29

Not published to npm; its content ships in 1.44.3.

Mobile: `@refy-design/mobile` does not follow and stays at 1.27.0.

1.44.0 and 1.44.1 did not reach npm: in the public CI, a site test waited for the network to go quiet and stayed stuck there for 15 minutes. 1.44.2 carries all of 1.44.1.

### Fixed

- Site tests wait for what the page shows, not for the network to go quiet.
- The API history check reads each version in one batch: about 15 s instead of 20 minutes, which had pushed the check job past its limit.

## [1.44.1] - 2026-12-29

Not published to npm; its content ships in 1.44.3.

Mobile: `@refy-design/mobile` does not follow and stays at 1.27.0.

1.44.0 did not reach npm: its Chromium run in the public CI went past the 30-minute job limit. 1.44.1 carries all of 1.44.0.

### Fixed

- The public CI runs the Chromium suite in two halves, with the same tests.
- AppShell picks phone or computer before painting. At 375 px it used to show one frame with the side menu, and the page scrolled sideways.

## [1.44.0] - 2026-12-28

Not published to npm; its content ships in 1.44.3.

Mobile: `@refy-design/mobile` does not follow and stays at 1.27.0.

### Added

- Templates for banking: Card bill (`card-bill-01`), the bill amount up front with the closing and due dates, round buttons to pay, see the card details and lock the card, the card drawn with the limit used, and the bill split by category, each category opening its purchases; paying opens a panel with the full bill or the minimum, with the interest written out. Investments (`investments-01`), the total invested with the gain of the period, a chart for 1 month, 6 months, 12 months or all, the split by kind of investment and each investment with its value and gain; investing opens a panel with where and how much, capped by the account balance.
- Templates for delivery: Rate the order (`order-rating-01`), stars for the food with a word for each score, reasons that switch at four stars, a like or dislike on each item with its photo, the courier rated apart because the store does not choose who delivers, an optional note for the store and the order beside it with items, fee and total.
- Templates for travel: Stay listing (`stay-01`), photos with the main one larger, what the place has, the host, the dates on a two-month calendar with the taken nights closed, the guests up to the limit of the place and the price broken into nights, cleaning and service, with Reserve confirming at once; and My trips (`trips-01`), upcoming and past trips, the next one up front with what happens on each day, the cancelled one with its refund and a rating asked only for the stay that has none.
- Template for work: Customer record (`customer-01`), the person with their role, company and deal stage, three numbers for the open deal, what was paid and the last contact, contact and company on the side, and the history under Activity, Deals and Notes, where a saved note goes to the top of the activity and is announced.
- Card reads `--card-backdrop`: a theme can frost its cards with a `backdrop-filter`. Glass uses it, so a device without a graphics card sees frosted panels instead of opaque white ones.
- Templates for the Terracotta and Cobalt themes: Store home (`store-home-01`), a store of handmade objects with five aisles as round photos, the week's new pieces with who made each one and the delivery promises in one band; and Travel home (`travel-home-01`), the search on a blue band, stays with a star score out of five, the old price struck and free cancellation, and two destinations as large photos.
- Seven new themes: Reserve (banking), Pace (sports), Nocturne (music), Onyx (team tools), Recess (learning), Newsprint (editorial) and Roast (café). Each is one file in `src/themes`, with light and dark modes, its own fonts and contrast checked like the others. Their fonts (Plus Jakarta Sans, Figtree, Nunito, Nunito Sans, Playfair Display, Work Sans, Lora, Barlow and Barlow Condensed) ship self-hosted under the SIL Open Font License.
- Templates that show each new theme at its best: Account (`account-home-01`), Race week (`race-01`), Album (`album-01`), My tasks (`issues-01`), Lesson exercise (`lesson-01`), Magazine front page (`front-01`) and Café home (`cafe-home-01`).
- Theme gallery on the site at /temas, /en/themes and /es/temas: each theme on its own screen, in its original mode, light or dark, with a phone preview and a button that downloads the theme file.
- A page for each theme at /temas/<name> (/en/themes/<name>, /es/temas/<name>): the theme name, a breadcrumb back to the gallery, the screen on computer and phone side by side, the Download theme button, a link that opens the theme in the editor, the components on the screen by atom, molecule and organism with a link to each one's page, four more screens from the same field already in the theme, links to the template and to more screens from the same industry, and the previous and next themes. Each gallery card opens its page, and the home's theme section links to the gallery.

### Changed

- Education templates redone as an online school, all about the same ceramics course with real photos: My courses (`course-01`), the lesson where you stopped up front with its progress, the courses in progress and the catalog by topic; Course page (`modules-01`), the cover with the trailer, rating, what you will learn, the content by module and the teacher, with the price and Buy in a card fixed at the side on a wide screen and in the footer on a phone; Student area (`video-lesson-01`), a large player with the modules and lessons beside it, the current lesson marked, Finish to go to the next and the materials; and Module quiz (`quiz-01`), one question about the course at a time with the photo of the step and why the answer is right. The lesson path with circles and no drawn way between them left the showcase.
- The bank app menu gains Invest, shared by the account, Pix, card bill and investments templates.
- Terracotta and Cobalt use photos of their own: the Cobalt deals show a cabin, a hotel room, a porch over the sea and a brick loft, and the product page shows the lamp lit in a living room. On phones the fifth category peeks at the edge, dates and guests share a row and the first deal shows right under the search.
- On the Terracotta store home, Add to bag lines up at the base of every card, the save heart over photos is 32 px again in Terracotta and Cobalt, and ceramics, the knit throw and the notebook use photos with a setting instead of a white background.
- Nocturne and Onyx use background shades of their own, Onyx names its iterations Sprints, and the album screen drops the explicit-track badge. On phones the Nocturne preview in the gallery reaches the first track.
- Onyx marks status with a dot and priority as P1 to P3, and its search field drops the keyboard shortcut. On phones the profile counters sit on their own row under the photo and the name.
- Nocturne, Onyx, Roast and Recess use their own colors: none repeats the exact hex of a known brand. Recess is orange now.
- Terracotta and Cobalt read text at 13, 15, 16 and 18 px and make buttons and fields 44 px tall; section titles keep a 1.15 line height. Terracotta has six new photos and Cobalt keeps its blue band in dark mode.
- Café home shows a stamp card toward the next free coffee, Lesson exercise counts the exercise (6/10) instead of lives, and the rent card on the Glass dashboard shows the trend with its period.
- The Refy theme's sidebar is 224 px wide, so navigation labels and the account name are not cut.
- Terracotta and Cobalt write field labels and interface details in the body font, without capitals, and Cobalt fields are 44 px tall. Both themes are back in the gallery, each on its own screen.
- Glass puts soft color patches behind every card of the data bento screen, so the frosted cards show color instead of reading as white. Templates read the backdrop from `--bento-backdrop`.
- Gallery cards open the theme from anywhere on the card, with one Tab stop each, and the preview box is born at its final height. The mode picker says Theme default instead of Original. On the theme gallery and on each theme page, the Light and Dark switch is 44 px tall on phones, and the Refy theme's preview shows three numbers instead of one.
- The theme editor moved to /temas/criar (/en/themes/create, /es/temas/crear); the gallery's Create a theme button opens it.
- The theme editor is titled Theme editor, names the open theme and shows a breadcrumb back to the gallery or to the theme it came from.
- The Vidro, Terracota and Cobalto themes are shown as Glass, Terracotta and Cobalt in every language. The ids and file names stay the same.

### Fixed

- Charts read their real width before the first paint. Until then a map was framed at the 520 px starting width, and the `DeliveryTracker` markers showed for a moment out of place.
- `refy_translate` no longer offers a template for a page because both share a sticky bottom bar: `StickyFooter` counts as frame, like the header and the footer. A course sales page covered a wellness landing only because both had an `Accordion` and a bar at the bottom. A template is the starting point only with three pieces in common beyond the frame.
- `Segmented` brings the option chosen with the arrow keys into view when the group scrolls sideways, on a narrow screen or at high zoom. The option took the focus outside the visible area, and the focus ring could not be seen.
- `NavigationMenu` with `href` and `onNavigate` lets Ctrl, Cmd, Shift and the middle button open the link in another tab. The click always went to `onNavigate`, so the item could not be opened in a new tab.
- `Calendar` keeps a day the keyboard can reach after the month changes with the header arrows. The active day stayed in the month that left the view, and Tab skipped the calendar.
- `ActivityItem` with an actor starts the description and the details where the name starts, past the photo. They started under the photo, one column to the left of the name and the time.
- In dark mode the warning color (`--weak`) is amber, as in light and editorial. It pointed to `--tertiary-container`, a salmon that read as an error: `Rating` stars, the warning `ProgressBar`, the warning `Callout`, `StatusDot` and charts painted a warning in the color of a failure.
- A read-only `Rating` puts its first star on the text edge and keeps the stars together. Each star kept the free space of its drawing, so the row started about 2 px inside the text and the stars sat 5 px apart. The value now shows up to two decimals: 4.95 read as 5. Empty stars have an outline of at least 3:1, so they no longer fade into a tinted surface or dark mode.
- The caption over a photo in the `featured` `ImageGallery` is light text on a dark veil in both modes. In dark mode the veil turned light and the text dark, and the caption could not be read over the photo.
- ImageGallery: in the featured layout with two photos, the second takes the full height beside the first instead of leaving an empty cell.
- Café home ends where its content ends: the floating bag button no longer adds empty grid rows below the menu.
- Button is 44 px tall at every size under a coarse pointer, IconButton gets an invisible 44 px touch area there without changing its look, and the Table sort header's touch area grows to 44 px.
- Café home no longer repeats a photo: the tea banner and the pour-over coffee have their own photos, on dark backgrounds.
- Segmented options are 44 px tall under a coarse pointer, so each one is a full touch target on phones and tablets; with a mouse the theme height stays.
- The hint under a ColorField is written in the body font. It took the monospace capitals of the hex value.
- `Video` writes the caption over the poster in light text on a dark veil in both modes, in the page font. In dark mode the veil turned light, and the play button used the browser font.
- `EntityCard` puts the price at the foot of the body with its note below, so prices and buttons line up across a row. A portrait photo no longer stretches the photo box past 4:3.
- On a phone `StickyFooter` starts at the page margin of the theme, and `Calendar` can shrink to the screen width inside a grid. Both pushed the page sideways at 320 px.
- A small `plain` `Accordion` keeps its titles on the column edge. They sat 12 px inside.

## [1.43.0] - 2026-12-28

Mobile: `@refy-design/mobile` goes to 1.27.0, with the fixes to `Combobox`, `Drawer` and `Avatar`.

### Added

- Templates for mobility: Address search (`place-search-01`), pickup and destination as two linked searches with saved and recent places, a swap button and the route on the map; Driver on the way (`ride-tracking-01`), the car and the minutes on the map, the plate in large type, the pickup code, quick messages and cancelling with the fee stated first; Rate and tip (`ride-rating-01`), stars with a word for each score, reasons that switch at four stars, a tip in ready amounts or another value and the receipt beside it; and Ride history (`ride-history-01`), rides by month with the total spent, personal or business profile and the chosen ride beside the list or as the next screen on a phone.
- Templates for health: Find a doctor (`doctor-search-01`), the specialty and filters for the plan, video visits and this week, each doctor with the rating, where they see patients and the free times by day, and the booking with what it costs; Today's medicines (`medications-01`), the doses by time of day with take, skip and undo, the late dose marked, the refill running out and the week in bars; and Health goals (`health-goals-01`), steps, water, sleep and active minutes against their goals, water counted with a tap, a goal changed with a slider and the week's steps with the goal line and the days in a row.
- Templates for social apps: Photo feed (`feed-01`), with posts that you like (also with a double click on the photo), save and comment on in the post itself, For you and Following, and suggestions of whom to follow, the posts touching the screen edges on a phone; Profile with grid (`profile-01`), with posts, followers and following, follow and message, the bio and the photos in a three-column portrait grid with a tab for the photos the person was tagged in; and Notifications (`notifications-01`), with likes, comments, mentions and new followers grouped by today, this week and earlier, filters for mentions and your posts, unread ones marked until Mark all as read, and follow back on the line itself.

### Changed

- Component maturity: `Card` and `Stat` become Stable, with the interaction tests of the social templates, which run axe in light and dark.

### Fixed

- `Combobox` with a controlled `value`, on the web and on mobile, shows the label of the new option when `value` changes from outside, such as a saved place picked elsewhere on the screen or two fields swapped, and empties the field when `value` is cleared from outside. The field kept the old text. Typing is kept when the screen clears the choice on each key, and an option that arrives after loading fills in its label.
- `ActivityItem`: on a narrow row the action moves below the text only when the text would get narrower than 10rem. Before, it always moved below under a 380 px container, even when it fit.
- `ActivityItem` puts one space between the name and the text. It had a space plus a margin, which read as a double gap.
- `Drawer` starts the title and the footer on the same line as the content (16 px, on the web and on mobile). Opened by a tap or a click, the panel no longer shows a focus ring as it takes focus; opened from the keyboard, it shows the controls' focus outline, which was invalid and hidden before.
- `Avatar` with a `seed` or with the brand gradient darkens its colors so the white initials pass 4.5:1, on the web and on mobile. In dark mode the info, critical and gray gradients started at 1.6:1.

## [1.42.0] - 2026-12-28

Mobile: `@refy-design/mobile` goes to 1.26.0, with streets and areas under the route on `DeliveryTracker`.

### Added

- `DeliveryTracker` draws streets and areas under the route, on the web and on mobile: `map.streets` takes lines and `map.areas` takes outlines with `kind` park, water or building. Both are optional and keep the framing on the route and the markers.
- Templates for fitness: Workout in progress (`workout-01`), a stopwatch with a lap at each kilometer, the distance, average pace and last kilometer that follow the laps, the weekly goal and the summary when the run ends; and Activity with map and splits (`activity-01`), the route on a drawn map with the climb marked, the totals, the pace and climb of each kilometer with the fastest one, the elevation chart, kudos and the climb ranking among everyone or the people you follow.
- Templates take their page edge from the theme: `--page-margin` (24 px on a computer by default) and `--page-margin-phone` (16 px on phones). A theme that sets them moves every template at once; a theme without them looks the same as before.

### Changed

- Templates end 16 px from the screen edge on phones, with no extra frame around them, and the data chart template no longer shows a demo button.
- Bank, Pix, sign-in, focus and setup templates look like product screens on a computer: bank and Pix share one app with a menu, the sign-in family floats over a photo with the code fields as wide as the button, and the demo texts left these screens and the checkout, files, status page and store ones. `SetupBlock` takes `layout="page"` for a page with the pitch beside the flow; the inline flow stays the default.
- The Menu template (`menu-01`) is a café with a cover photo, the best sellers as photo cards with the add button on the photo, the delivery fee under the store name and a round add button on each row.
- The Menu item template (`menu-item-01`) shows Tea for two with a photo, in place of the drawn burger, with tea, milk, extras and sweeteners as the add-on groups.
- The Telehealth template (`telehealth-01`) no longer shows demo controls: the clinician joins a few seconds after the waiting area opens, the reconnecting state follows the browser going offline and online, and the permission result comes from what the browser already knows about the camera, without opening it.

### Fixed

- `ActivityItem` with `density="compact"` keeps a short action, such as an amount, beside the title in a container up to 380 px wide. It used to drop to its own line there, so each row took three lines; now it drops only when the title would get less than 10rem.
- Theme validation checks the inverse pairs, text and accent on `--inverse-surface`, at 4.5:1. Terracota and Vidro failed it in dark mode (4.21:1 and 3.77:1): their `--inverse-primary` is darker now.
- The large `Timer` sizes each digit cell by the widest figure of the theme font. It used a fixed fraction of the font size, so in themes with wide figures the digits overlapped.
- Templates read the theme's page edge everywhere: the footers of the listing, menu item and quiz, the quiz body, the sign-in screens on phones, account setup and the article on a computer used fixed 16 or 24 px. The theme editor keeps `--page-margin` and `--page-margin-phone` when a theme is imported; it used to drop them.
- The `Timer` reads left to right on right-to-left pages. Each digit has its own cell, so 12:34 showed as 43:21. In the workout template an hour (1:00:00) fits a 320 px screen in themes with wide figures.
- The Contract template (`contract-01`) title has a heading size. It used a text size that does not exist, so it showed at body size.
## [1.41.0] - 2026-12-27

Mobile: `@refy-design/mobile` goes to 1.25.0, with `LessonPath`.

### Added

- `LessonPath`, on the web and on mobile: the path of a course in units and steps, each step done, current, available or locked, with the current one marked and a round button in the corner that brings it back when it leaves the screen, without covering any step. Arrow keys move between steps on the web; `layout="list"` shows the steps as rows with the mastery level.
- Templates for education: Lesson path (`course-01`), Right or wrong exercise (`quiz-01`), Modules and lessons (`modules-01`) and Video lesson (`video-lesson-01`).

### Fixed

- `Timer`: the lap list fills the width of its container. It stopped at 24rem and left the lap times in the middle of a wide card. At the large size each digit of the time sits in its own narrower cell, so "11" no longer shows a gap and a ticking second does not move the other digits.
- Education templates: the same page margins as the other templates. The lesson path has no demo tabs (its loading, empty and finished states come from the `state` prop) and puts the progress beside the path on a wide screen. The exercise shows the situation and the question in large type, the answers as large cards near the thumb on a phone, and marks the right answer and the one chosen. The video lesson has a photo cover and the chapters right under the video. A module title no longer breaks the count of lessons in two lines.
- Property listing: on a phone the bar with the price and the visit button goes edge to edge, and the last row of the page stays clear of it.
- The table with the data of a chart takes its caption from the page language: it said "Dados:" in Portuguese in English and Spanish too.
- Real estate templates: the Mortgage simulator puts its result cards in one column when the result column is narrow, so the largest price still fits, and the Property listing announces the scheduled visit to screen readers after the panel closes.

## [1.39.0] - 2026-12-27

A2UI: `@refy-design/a2ui` goes to 0.8.0, with 77 pieces.

Mobile: `@refy-design/mobile` does not follow and stays at 1.24.0.

### Added

- A2UI: the curated catalog gets the fifteen families that ready-made screens use most, on the web and on mobile: `Badge`, `Callout`, `EmptyState`, `PageHeader`, `Segmented`, `Tabs`, `Accordion`, `ActivityItem`, `Video`, `Carousel`, `ScoreGauge`, `AvatarGroup`, `Switch`, `Item` and `Questionnaire`. `@refy-design/a2ui` goes to 0.8.0, with 77 pieces.
- A2UI: `Tabs`, `Accordion` and `Carousel` take one child per tab, section or slide in `children`, by position, and write what is open to the bound `value` (`Carousel`: `index`). `Video` takes `url`, the name in the A2UI basic `Video`. `Questionnaire` writes the answers to `value` and then sends `submit`.
- Templates for real estate: Property listing (`listing-01`), with the photos, the facts that decide, the monthly cost broken into rent, building fee, property tax and insurance with the total, and the visit booked in a side panel with day and time, the total and the button staying at the bottom on a phone; and Mortgage simulator (`mortgage-01`), with price, down payment, term and yearly rate, payments that go down over time or stay the same, the first and last payment, the total interest, the balance by year and a notice when the first payment goes over 30% of income.

### Changed

- A2UI: `@refy-design/a2ui` asks for `@refy-design/web` 1.38 and `@refy-design/mobile` 1.24 or newer, the first versions with everything its new pieces use.
- A2UI: the example of a piece outside the catalog is now `AudioPlayer`, in the README, the Docs and the blog, because `Video` joined the catalog.

### Fixed

- The A2UI page of the Docs counts the pieces of the catalog again: it missed `Ticket`, `ReferenceRange` and `Drawer`.

## [1.38.0] - 2026-12-27

Mobile: `@refy-design/mobile` goes to 1.24.0: `Drawer` takes `detents` with the web API, and with `modal={false}` it stays in the app tree, outside the React Native `Modal`, so the screen behind keeps getting touches.

### Added

- `Drawer` from the bottom stops at heights: `detents` (`"peek"`, `"medium"`, `"large"` or a fraction of the screen), `detent` and `onDetentChange` to control it, `peekHeight` and `dismissible`. With more than one height, a handle button says the current height and switches to the next. Dragging stops at the nearest height; below the smallest the sheet closes, or stays at the smallest with `dismissible={false}`. Below the top height a drag on the content makes the sheet taller; at the top height it scrolls the list. The `"peek"` height never hides the handle, title and footer. Same API on web and mobile, based on the Uber help and the Apple Human Interface Guidelines for sheets.
- A2UI: the curated catalog gets `Drawer`, with `detents` and the current `detent` as data bound to the model, and `@refy-design/a2ui` goes to 0.7.0.
- Templates: Ride request (`ride-01`), with the ride options in a `Drawer` with heights over a full-screen map, the pickup confirmation, the search with cancel, the notice when there is no driver and the driver on the way; and Search with filters (`product-search-01`), with pills, the panel with every filter, the count of products left, sorting and the product grid. No counts per filter option: there is no source for them.

### Changed

- Mobile: `Drawer` with `modal={false}` renders in the app tree instead of inside the React Native `Modal`, so the screen behind keeps receiving touches; the Android back button still closes it. Until 1.23 it opened inside the `Modal` even without `modal`.

## [1.37.0] - 2026-12-27

Mobile: `@refy-design/mobile` goes to 1.23.0: `ColorField`, zoom, brush and live data on `D3Chart`, `Money`, `LevelMeter` and `MediaRail`, `block` on `Segmented`, `tone` on `Avatar` and the `floating` variant on `IconButton`.

### Added

- `Money` (Beta), on the web and on mobile: an amount in tabular figures, written by `Intl` in the page language and currency, with the currency at a short gap on the side the language asks for and tight separators. `signed` writes the plus sign before credits.
- `LevelMeter` (Beta), on the web and on mobile: a meter in labeled steps, with the steps up to the current level lit, for a short ordered scale such as priority, difficulty or password strength. Screen readers announce the name of the level.
- `MediaRail` (Beta), on the web and on mobile: a rail of square media cards with title, supporting line and detail that scrolls sideways. A card with `href` is a link and, with `onItemPress` and no `href`, a button; on the web the exit edge fades, on the left in right-to-left languages.
- `block` on `Segmented`, on the web and on mobile: the control fills its container and the segments split the width evenly.
- `tone` on `Avatar`, on the web and on mobile: a solid tone for initials (soft background, strong text of the same status family); `"auto"` picks the tone from the name, so the same person always gets the same one.
- The `floating` variant on `IconButton`, on the web and on mobile: a translucent pill that stays readable over a map, a photo or a video scrolling under it.
- `useCurrency` and `currencyOf` in the library: the currency of the region of the page language (en is dollars, es is euros, pt is reais).
- `width` on `Hero` (`auto`, `content`, `wide`, `full`), with the same tokens as `Section`. Under a `SiteHeader`, `width="content"` lines up the header, the hero and the sections.
- `refy check` warns with `page-width-unset` when a top-level `Hero` or `Section` has no `width` on a page with a `SiteHeader`.
- `ColorField` on mobile, with the same props as the web: the swatch opens the picker with hue, saturation and lightness sliders and the theme colors, and the hexadecimal applies when the field loses focus or on the keyboard's return key.
- On the mobile `D3Chart`, `stream`, `zoom`, `brush`, `renderMark` and `renderOverlay`, as on the web: zoom by buttons or pinch, the X range picked with a two-thumb range below the chart, and the same SVG (`<circle>`, `<path>`) drawn by `renderMark` on both platforms. Mobile `line` and `area` also take `areaFill`, `dataTable` and `dataTableLabel`.

### Changed

- The templates with prices use the currency of the page language: in English they show dollars, in Spanish euros and in Portuguese reais. `checkout-01` offers Pix only in reais, and a card wallet in the other currencies.
- The `Hero` lead uses the body font at the lead size of the theme. A theme that wants another font for it sets `--hero-lead-font`, `--hero-lead-leading` and `--hero-lead-tracking`; the site theme keeps its heading font.
- `SiteHeader` takes its side padding from `--section-padding-inline`, the same as `Section`.
- The page rules returned with every family (`Refy component`, `refy_component`) now say: under a `SiteHeader`, `width="content"`; prices by `useCurrency`, and Pix only in reais.
- Mobile parity by API goes from 138 to 143 equal families of 194: `Charts` and `ColorField` are now equal, and `Money`, `LevelMeter` and `MediaRail` start equal. 28 differ only by a platform limit, 2 still have a difference of their own (`Select` and `PostalCodeInput`, which change in 2.0) and 21 are web only.

### Fixed

- Theme extraction (`Refy theme extract`, `refy_theme_extract`) took the color of a pseudo-element or a small tag as the surface. It now ignores `::before`, `::after`, badges, chips and labels for the surface, and weighs card backgrounds more.
- On the mobile `DataGrid`, a sticky first column fits the grid also when its `width` is larger than the grid and after the grid gets narrower, as when the screen rotates.
- On the mobile `Coverflow`, a finger outside the carousel no longer holds the autoplay pause, and with two items in a loop the other card enters from the side the drag reveals.
- On the web and mobile `D3Chart`, turning on `stream` or raising `maxPoints` keeps the points the series already had until the first batch arrives, and turning `stream` off clears the warning of the last rejected batch.

## [1.36.0] - 2026-12-27

Mobile: `@refy-design/mobile` goes to 1.22.0: `ChipGroup`, `defaultValue` on `Select`, `resizableColumns` on `DataGrid`, `loop` and `autoplay` on `Coverflow` and other props the web already had, and the icon of the current `BottomNav` item becomes readable on its indicator.

### Added

- `defaultValue` on the mobile `Select`: without `value`, the field keeps the choice, as on the web.
- `ChipGroup` on mobile, with `value` on `Chip`, the same as on the web: `single` is a radio group named by its label and `multiple` toggles each chip.
- On mobile, `eyebrow` and `direction` on `NavCard`, `position` on `StickyFooter`, and `placeholder` and `maxLength` on `PasswordInput`, `NumberInput` and `TimePicker` (`maxLength` also on `TagsInput`), the same props as on the web.
- On the web, `minTileWidth` on `StatGroup`, `height` on `Matrix2x2` (the minimum height) and `itemWidth` on `Coverflow`, the same props as on mobile.
- `loop` and `autoplay` on the mobile `Coverflow`, as on the web: autoplay pauses while pressed, with the app in the background, with the screen reader on and when `disabled`, and has a pause button.
- `appearance="field"` on the mobile `Button`, `OAuthButton` and `GoogleButton`, with the same precedence as the web: field colors at rest, the variant's background when pressed, Google colors kept.
- `resizableColumns` and `onColumnResize` on the mobile `DataGrid`: a handle at the edge of each header changes the width by dragging, and the screen reader adjusts it in steps of 16.
- `fromTop` on the web `Toast`, as on mobile: a toast shown on its own at the top enters and leaves from above. The top center region now also enters from above, as the top right one already did.

### Changed

- Mobile parity by API goes from 129 to 138 equal families of 191. Of the other 31 families on both sides, 28 differ only by a platform limit, listed with its reason (HTML form validation, CSS text values, keyboard and hover), and 3 still have a difference of their own (`Select`, `PostalCodeInput` and `Charts`); 22 are web only. The parity report gets the `limite-da-plataforma` status and the `limits` list; before this version the 40 families that differed were all counted as debt.
- On the web `Button` with `appearance="field"`, success and error colors now win over the field colors, at rest and on hover.
- The mobile `Label` takes no children, like the `<label>` of the web.
- Release: after `promote.mjs preparar`, the Linux Chromium suite runs once on the public tree, not twice. The Docker run before the PR, the preparation and the PR CI stay the same.

### Fixed

- `BottomNav`: the icon of the current item used `--primary-ink` on the indicator, 1.25:1 in the Refy light theme and 1.63:1 in cobalto. It now uses `--on-primary-container` (9.6:1 and 12.2:1), on the web and on mobile, and a theme can change it with `--bottom-nav-indicator-ink`. Theme validation now checks that pair at 3:1.

## [1.35.0] - 2026-12-26

Mobile: `@refy-design/mobile` goes to 1.21.0: `DecisionActions`, `DecisionDeck`, `ContentCard` and `MediaGallery` arrive with the web names, and `PropertyMedia` takes `aspectRatio` as CSS text, and `Button` gives its icons 14 px and the label color.

### Added

- Docs: an Icons page (`/docs/icones`) in pt, en and es. Refy ships no icon set and recommends Lucide, `lucide-react` on the web and `lucide-react-native` on Mobile, installed in the app; the AI page rules, the `Button` and `IconButton` prop docs and the Mobile README say the same: pass the icon with no size or color, and do not draw `svg` by hand.
- `DecisionActions`, `DecisionDeck`, `ContentCard` and `MediaGallery` on mobile, with the types `DecisionAction`, `DecisionDeckItem` and `MediaGalleryItem`, the same names as on the web. On mobile, `aspectRatio` of `PropertyMedia` also takes text with a positive number or two separated by `/`, such as `"4 / 3"`; other text, such as `"auto 16 / 9"`, falls back to 4/3.

### Changed

- Mobile parity by API goes from 125 to 129 equal families of 191, with 40 that differ and 22 web only. Of the 40, 22 have a prop, value, requirement or component of their own on one side, and 18 differ only in props one side inherits from the HTML element or from React Native, such as `required` and `minLength` on web fields. Before this version it was 26 and 18.
- `Hero` and `Section` without `width` get the page side margin (`--section-padding-inline`) when they span the window, so a page built without a container no longer has its title and text touching the edge of the phone screen. Inside a narrower container, such as a `wide` section or a Card, nothing changes, and `width="full"` stays edge to edge.
- A link without a component style uses `--primary-ink`, the brand text color every theme measures at 4.5:1 against the surface. `--primary` is a fill color and gave 3.7:1 in the dark mode of refy-site and vidro. A hand-made theme that sets `--primary` without `--primary-ink` now gets Refy's text color on loose links; themes from `Refy theme` always set both.

### Fixed

- Mobile: `Button` did not pass size and color to `leadingIcon` and `trailingIcon`, so an icon that reads `useIconStyle()` came out at 24 px in black; it now gets the same 14 px as the web and the label color.

- AI catalog: the `LocaleProvider` card said `locale` was optional without saying it holds only for the `@refy-design/web/locales/pt` import; in a light model test, a session mixed the root `LocaleProvider` with the `messages` of `/locales/pt` and no `locale`, and its three screens failed to compile. The card and the prop docs now say which import is which, that the one-language one takes no props, and that the two never mix.
- `SiteHeader` without a logo showed an empty home link: `homeLabel` was only its accessible name. It now shows as the name of the site, cut with an ellipsis before the action and the Menu.
- Site: the prerendered HTML pointed imported images to source paths (`/src/...`), which gave 404 on refy.design. They now point to the built files, and the site check refuses `/src/` in `src`, `href`, `srcset` and `poster`.
- `Chip` with `removable` no longer says it is a toggle: it kept `aria-pressed`, so screen readers heard "not pressed" on a button that removes, and the examples and `Multiselect` cleared it by hand with `aria-pressed={undefined}`. A removable chip is now an action, and its docs say a click anywhere removes it and that it needs an `aria-label` such as "Remove Design".
- AI catalog: the page rules came at the end of `Refy component` and the MCP card, after examples and tokens (line 354 of 361 for `Chip`), where a model that reads part of the output never gets; in a light model test a session wrote a loose `h1` on all three screens. They now come right after `import`.
- Usage guide: `Stat` says `StatGroup` places the stats side by side at 180 px each and wraps, with no column prop; `Table` says how to let people hide columns; `AppShell` points a phone-only app with a bottom bar to `PageHeader` and `BottomNav` without the shell.

## [1.34.0] - 2026-12-26

Mobile: `@refy-design/mobile` goes to 1.20.0: `DataGrid` sorts by a column header and selects rows.

### Added

- `locale` on the web in `DateInput`, `DataGrid`, `GuestPicker`, `InstallmentPicker`, `LogViewer`, `MaskedValue`, `ModifierGroup`, `PropertyPicker` and `WeekCalendar`, the same prop mobile already had. It sets the language and region the component formats dates and amounts with, also in what it opens inside (the calendar of `PropertyPicker`, the counters of `GuestPicker`, the nested groups of `ModifierGroup`; the date editor of `DataGrid` is the browser's own field) and wins over the `LocaleProvider` locale; without it nothing changes. The texts stay in the language of the messages.
- `DataGrid` sorts by a column header, selects rows with a checkbox and, on the web, lets people change column widths (`sortable`, `selectable`, `resizableColumns`)

### Changed

- AI test: `Stack` is Stable, with 9 of 9 in a blind round of nine requests written for it and never shown anywhere. Every screen was built with `Stack`.
- Mobile parity by API goes from 117 to 125 equal families of 191, with 44 that differ and 22 web only. Of the 44, 26 have a prop, value, requirement or component of their own on one side, and 18 differ only in props one side inherits from the HTML element or from React Native, such as `required` and `minLength` on web fields. `DataGrid` is among the 26: `resizableColumns` and `onColumnResize` are web only. Before this version it was 34 and 18.

### Fixed

- AI catalog: the `LocaleProvider` card from `Refy component` led with the three-language import from `@refy-design/web`, with `locale` required, which `refy check` refuses with a fixed locale. It now leads with the one-language import from `@refy-design/web/locales/pt`, where `locale` is optional, and keeps the other one as `switchingLanguagesImport`.
- Examples of `AccessibilityPanel`, `DateInput`, `ReferenceRange`, `TimePicker`, `Timer`, `UptimeBar` and `WeekCalendar` that `refy check` refused: they used the three-language `LocaleProvider` with a fixed locale. They now import the one-language providers from `@refy-design/web/locales/pt` and `/locales/es`, and English needs none.
- Examples of `AppShell`, `BottomNav`, `Card`, `Chip` and `StickyFooter` that `refy check` refused: loose font sizes, colors and backgrounds, and loose `h1`/`h3`. They now use `PageHeader`, `SectionHeader`, `CardHeader`, `Stat`, `Input` and `ThemeProvider`, the way a screen should.
- Examples of `Button`, `Coverflow`, `FilterBar`, `MiniPlayer` and `TableOfContents` that `refy check` refused: loose font sizes, colors, borders and backgrounds, and loose `h2`/`h3`. They now use `PageHeader`, `SectionHeader`, `Card`, `CardHeader` and `Badge`.
- Examples of `AccessibilityPanel`, `CompareSlider`, `Drawer`, `EmojiPicker`, `HoverCard`, `Masonry`, `PresenceAvatars`, `SettingsSubnav`, `Table`, `Timeline` and `VoiceRecorder` that `refy check` refused: loose font sizes, colors and backgrounds, a loose `h1`, a raw button and images without `loading`.
- The last 88 card examples that `refy check` refused, in 58 families from `AspectRatio` to `WorkspaceSwitcher`: loose font sizes, colors, borders and backgrounds, loose `h2`/`h3`, raw buttons and checkboxes, and images without `loading`. They now use `SectionHeader`, `CardHeader`, `Card`, `Badge`, `Button`, `Checkbox`, `Avatar` and `ThemeProvider`. None of the 932 examples fails `refy check` now, and the docs build refuses a new one.

## [1.33.0] - 2026-12-26

Mobile: `@refy-design/mobile` goes to 1.19.0 with `Stack`.

### Added

- `Stack`, on web and mobile: lines its children up, vertically or horizontally, with the space between them from the theme scale (`gap` from `xs` to `xl`, the same `sm`, `md` and `lg` steps as Masonry), plus `align`, `justify` and `wrap`. On the web, `as` changes the tag, and with `ul` the list has no bullet or indent. It stays out of A2UI, where `Row` and `Column` already do this. Beta, not yet measured.

### Changed

- AI catalog: `Refy component` and `refy_component` return `pageRules` with every family, the short list of rules for every screen (PageHeader as the page title, no loose headings, color and type from the theme, LocaleProvider, no raw controls), taken from the section "Regras de toda tela" of `ai/instructions.md`. A session that read only the family file did not see them: in two blind rounds of the AI test, one `Toast` session out of three opened the page with a loose `h1`. It adds 811 bytes to each answer.
- `Toast` stays Stable. Two blind rounds of the AI test gave 6 of 9: one session out of three wrote a loose `h1` as the page title on all its screens. A confirmation round of 9 new screens, after `pageRules` came into the answer of `Refy component`, had no errors. Repeated sessions add to the first one and do not replace it.

### Fixed

- Docs: the `IconButton`, `Toast`, `ImageGallery` and `AlertDialog` pages answer what a blind round of the AI test asked. An on/off format goes in `ToggleGroup`; the action of a toast closes it and calls `onDismiss`; the gallery viewer has its own close button; and `AlertDialog` shows how to warn before leaving with unsaved changes.

## [1.32.0] - 2026-12-26

Mobile: `@refy-design/mobile` goes to 1.18.1: a `VideoCall` participant without `video` shows the Avatar with the initials.

### Changed

- AI catalog: `aiTests` in the file of each family gives only the score of each round. The test requests and errors stay on the component page, so a session that reads the catalog does not see what the test will ask. Until 1.31.0 they were visible, and the pages say so. `Ticket`, `ReferenceRange` and `VideoCall` were measured again with new requests in a blind round: 9 of 9 each on the strong model.

### Fixed

- `VideoCall`: the examples and the Telehealth template no longer draw a placeholder video tile as a `div` with a background, which `refy check` refuses. A participant without `video` or `stream` shows the Avatar with the initials, on web and mobile, instead of an empty tile. Found by the AI test of `VideoCall`: three of nine screens on the strong model copied that tile and failed.
- Docs: `Ticket`, `ReferenceRange` and `VideoCall` get the AI test in Portuguese, English and Spanish, 9 screens on the strong model and 9 on the light one. The `ReferenceRange` page gives what `referenceStatus` takes and returns; the `Ticket` page says the row shows `title` without a route and is not a button; the `VideoCall` page says `micOn` and `cameraOn` already drive your own tile.

## [1.31.0] - 2026-12-26

Mobile: `@refy-design/mobile` goes to 1.18.0 with `Ticket`, `ReferenceRange` and `VideoCall`; `@refy-design/a2ui` goes to 0.6.0 with `Ticket` and `ReferenceRange`, 61 pieces.

### Added

- `Ticket` (Organisms), on web, mobile and A2UI: one ticket for a boarding pass, an event or a bus trip. Each time shows in the time zone of its place, a changed time shows next to the original one struck through, empty fields close, the status has a word besides the color, assistance badges come last and the code is a QR or the issuer's image with its text. Variant `row` for lists. Sources: the boarding pass template of Google Wallet and the semantic tags of Apple Wallet.
- `ReferenceRange` (Molecules), on web, mobile and A2UI: a lab value on a bar with the normal range marked and written ("Normal: 70 to 99 mg/dL"), and the status in words: Critical low, Low, Normal, High, Critical high. The status comes from the limits or is forced; screen readers hear value, unit, status and range in one meter. Sources: the patient portal of Oracle Health and MyChart.
- `VideoCall` (Organisms), on web and mobile: the screen of a video call, without sending video. It takes a `MediaStream` on the web, or a ready video node, shows the other person large and your own camera small in the corner, name and muted icon per person, and controlled microphone, camera and leave buttons, in preview, waiting, in call, reconnecting and ended. Source: the patient guide to video calls of healthdirect.
- Templates Boarding pass, Lab results, Telehealth, Flight search and Reviews. Lab results shows the history with the normal range behind the line and the loading, empty, not released, out of range and critical states; Telehealth covers blocked camera access, no camera and a dropped connection; Flight search ties filters, sort, calendar fares and chart; Reviews filters by star and verified purchase, without bars per star.

### Fixed

- Release: each version is published to npm once. The run of the `main` branch now skips when the tag has its own CI run, and two runs on the same commit wait for each other; in 1.30.0 both published and the second failed with 409.

## [1.30.0] - 2026-12-25

Mobile: `@refy-design/mobile` goes to 1.17.0 with `onValueChange` on `Input`, `Textarea`, `PhoneInput`, `Switch` and `Checkbox`, the approved and rejected states of `ApprovalWorkbench` and the level filters of `LogViewer`; `onCheckedChange` keeps working; `@refy-design/a2ui` stays at 0.5.0.

### Added

- `ApprovalWorkbench` items accept `state` "approved" and "rejected", which show the decision with a mark and a tone and count in the progress like "complete", on web and mobile. Both AI sessions of the combined test wrote the decision in `meta`.
- `LogViewer` accepts `levelFilters`, to choose or hide the level filter buttons, and `levelLabels`, to rename them, on web and mobile.
- `Sidebar`: `icon` on each item is optional. Without it the item shows only the label, and the first letter of the label when the sidebar is collapsed to icons. Found by the AI test of `FloatingPanel`: Refy has no icon set, and two of three screens with a side menu failed on the missing icon.

### Changed

- `onValueChange` has the same name on web and mobile in `Input`, `Textarea`, `PhoneInput`, `Switch` and `Checkbox`, and is part of their shared contract. On mobile, `onChangeText` keeps working and `onCheckedChange` stays accepted until the next major version; with both names, mobile calls only the old one.
- Mobile parity is measured by API: a family differs when one side accepts a prop or a value the other refuses, leaving out what belongs to the platform (`onPress` and `onClick`, `style` and `className`, `href`) and old names. Every component of a family counts, and so do the type of each value, what each value of `type` accepts, the inherited props that carry data (`value`, `defaultValue`, `placeholder`, `maxLength`, `minLength`, `required`, `disabled`) and the props each side requires, with each side's own names (the web `RadioGroup` requires `name`). By this measure, 113 of the 187 families have the same API on web and mobile, 52 differ and 22 are web only, the same as before this version. The five fields of this version lose the callback difference and still differ: `Input`, `Textarea` and `PhoneInput` because the web also accepts a number or a list in `value`, plus `minLength` and `required`; `Switch` and `Checkbox` by the props of the web `<input>`. The previous count (14 equal) treated every note in the divergence list as a difference.
- Docs: `JsonTreeView` and `FloatingPanel` get the AI test in Portuguese, English and Spanish, 9 screens on the strong model and 9 on the light one. The `JsonTreeView` page says the root is not a row, what happens to the chosen item when `data` changes, and how to pass a value typed `unknown`.

### Deprecated

- Mobile `Switch` and `Checkbox`: `onCheckedChange`. Use `onValueChange`.

### Fixed

- `refy check` no longer flags h2 to h6 inside `Prose` as loose headings: `Prose` gives them the theme's type.

## [1.29.0] - 2026-12-25

Mobile: `@refy-design/mobile` goes to 1.16.0 with `JsonTreeView` and the `TreeView` row meta read aloud; `@refy-design/a2ui` stays at 0.5.0; `FloatingPanel` is web only.

### Added

- `JsonTreeView` (Organisms): a JSON value as a tree that opens and closes, on top of `TreeView` and with its keyboard. Each row shows key and value in the color of the type, objects and lists show their count, and a bar shows the path of the chosen item in JavaScript or JSON Pointer with a button to copy it. Same API on mobile, where the app copies through `onCopy`.
- `FloatingPanel` (Organisms): a loose window over the page that drags by the title, resizes by the corner, minimizes and closes, and always stays inside the browser window. It is a non-modal dialog, so focus is not trapped; a Move and resize menu offers ready spots, Larger, Smaller and the arrow keys, so nothing needs dragging. Web only.

### Fixed

- Mobile `TreeView`: screen readers hear the row's `meta` (size, count, value), as on the web.
- `Marquee` from `@refy-design/web/motion`: a Pause button shows on keyboard focus, and a tap on the strip, outside links and buttons, stops and restarts it. A strip of only logos or text had nothing to focus, so keyboard and touch users could not pause it.

## [1.28.0] - 2026-12-25

Mobile: `@refy-design/mobile` stays at 1.15.0 and `@refy-design/a2ui` at 0.5.0; the two templates are web only.

### Added

- Template `contract-01` (Sign lease): summary of the lease, the full text in a box that scrolls, a check that the person read it, the `SignaturePad` drawn or typed and a Sign button that says what is missing; after signing, a receipt with date and time.
- Template `focus-01` (Focus): focus or break and the length in `Segmented`, a countdown `Timer` and the task list beside it; the end of a focus counts the session and switches to the break. On a phone the list goes under the timer.

## [1.27.0] - 2026-12-25

Mobile: `@refy-design/mobile` stays at 1.15.0 and `@refy-design/a2ui` at 0.5.0.

### Added

- `refy check` refuses a page whose `index.html` declares a language other than English when no file mounts `LocaleProvider` and a Refy piece with its own text is on screen (`locale-missing`): the labels and screen reader names came out in English on a Portuguese page.
- `SiteHeader` renders a "Skip to content" link before the header, hidden until focused, that moves focus to the element with `mainId` or to the first `<main>` (`skipLink={false}` turns it off). `refy check` refuses a hand-made skip link in a project that uses `SiteHeader` (`skip-link-duplicate`): the hand-made one sat over the logo and failed the touch target check.
- `CardHeader` and `EmptyState` take `titleAs` (`h2`, `h3`, `h4`).

### Changed

- The `CardHeader` count and the `Badge` dot follow the `Badge` corner (`--badge-radius`, then `--control-group-radius`): in the default theme the count was a pill next to rounded-rectangle badges.
- `ai/instructions.md` says the pieces of a record detail page in a dashboard: `Breadcrumb`, `PageHeader`, `KeyValueList` and `Table` for history, with `BarChart` for a value per month and `DateInput` for dates.
- `CardHeader` and `EmptyState` title with `h2` by default (before, `h3` and `h4` fixed), so the title never skips a level right under the page `h1`. The look does not change.

### Fixed

- `Table` wider than its container (`minTableWidth`) becomes a focusable region with a name, so the keyboard reaches the hidden columns; before, axe reported `scrollable-region-focusable`. Without overflow it adds no tab stop.
- `SiteHeader` brand in plain text keeps a 24 px touch target.
- A title or region focused only by script (`tabIndex={-1}`, no role), such as the `PageHeader` that receives focus after a route change, no longer draws the focus outline; before, every dashboard page opened with a box around its title. Controls and `role="alert"` keep the outline.
- `Card` inside a grid or flex no longer grows past its column because of wide content: a `Table` with `minTableWidth` inside it scrolls sideways, as it does outside. A dashboard on a 390 px phone opened 604 px wide.

## [1.26.0] - 2026-12-25

Mobile: `@refy-design/mobile` stays at 1.15.0 and `@refy-design/a2ui` at 0.5.0; `Figure` is web only.

### Added

- `@refy-design/web/locales/pt` and `@refy-design/web/locales/es`: the same `LocaleProvider`, held to one language. A site in one language ships one dictionary instead of three, about 21 kB gzip less. The `LocaleProvider` of `@refy-design/web` still brings en, pt and es, for switching languages on screen.
- `refy-agent theme <name> <color>` prints the theme of the same generator as `refy_theme_generate`, so an AI no longer derives background, ink and line colors by hand.
- `refy-agent check` refuses a loose `h1` (the page title is `Hero` or `PageHeader`), a loose `h2` to `h6` (`SectionHeader`, `CardHeader` or the title prop), a background painted with a token in page CSS, an `img` without `loading`, and a three-language `LocaleProvider` with a fixed `locale`.
- `refy-agent check` refuses text color from a token below 4.5:1 over `--bg` and `--surface` (`text-contrast`), and finds the theme on its own in `theme.json`, `src/tema.json` or `src/theme.json` when `--theme` is absent.
- `refy-agent check` refuses a theme whose light mode leaves `--bg`, `--surface`, `--ink-1` to `--ink-3`, `--line`, `--primary` or `--on-primary` to the default theme (`theme-incomplete`).
- `refy-agent check` refuses React Router routes when none of the checked files mounts a router (`router-missing`): the page builds and opens blank.
- `refy_translate` shows the parts of the screen to the person before building: `show` is a markdown list, in Portuguese, English and Spanish, with each part in the person's words, its shape (cards side by side, list in rows, form) and a preview link when the piece is decided; in Claude and ChatGPT the tool also draws a draft of the screen inside the conversation, one band per part, through the MCP Apps resource `ui://refy/screen-parts.html`, with the image of each piece. Each choice of a doubt also brings `image`. The site publishes the images of the 184 families and 51 templates at `refy.design/previews/`.
- `Figure` (Molecules): image or chart with a real `<figcaption>`. Inside `Prose`, `span="wide"` takes the whole column and `span="bleed"` the whole screen while the text stays on the measure; with `narrow="scroll"`, a narrow figure keeps the image wider than the column (`--figure-scroll-width`, 182% by default) and scrolls it sideways from edge to edge, in an area reachable by keyboard and named by the caption. Web only: on phones it is the app's layout. Thanks to @viniciuscoimbra for the request (#22).

### Changed

- Generated themes keep `--ink-4` at 4.5:1 over `--surface-2` in light and dark. Twenty components use it for small text, and the `Sidebar` section title came out at 3.93:1.
- `Stat`: the unit follows the text scale of the theme in each size, instead of 0.55 of the value.
- Inside the `ThemeProvider`, a link without a class inherits the color around it and is underlined, instead of the browser blue, when the app does not import `global.css`.
- `refy_search` and `Refy catalog <need>`: the whole-screen answer brings `firstQuestion`, the first question to ask the person in Portuguese, English and Spanish, listing the parts the screen will have and asking what is missing or left over; with a reading, `refy_translate` asks the agent to confirm the parts before the doubts. Before, the agent asked about colors and language and the person only found out at the end that a part they wanted was missing.

## [1.25.0] - 2026-12-24

Mobile: `@refy-design/mobile` goes to 1.15.0 with `Switch` and `Checkbox` taking the label as children; `@refy-design/a2ui` stays at 0.5.0.

### Added

- `refy_translate` (MCP and CLI `Refy translate`): reads a public website, a rendered HTML or a screen described in plain words and says, region by region, what Refy uses there: a whole template, a ready family, a composition, the closest family to extend with what is lost, or a gap. It compares by behavior, not by name: a select with search becomes `Combobox`, a field labelled phone becomes `PhoneInput`, a CPF field is flagged as a gap. For a screen described in words it first asks for the agent's own reading (the 51 templates and the candidate families per region, in a closed format) and returns the assembly when that reading comes back: the agent's piece wins where the rule only matched words, the rule's piece wins where it has written evidence (frame, field, observed HTML), and a disagreement comes back as a question in the person's words, with a preview link for each option. The CLI takes the reading with `--reading`, as a file or inline JSON.
- `refy_template` (MCP and CLI `Refy template`): the 51 templates of the site enter the AI catalog (`ai/catalog.json` and `ai/templates/`) with their families, and `refy_search` returns the template when the need is a whole screen (Pix receipt, checkout, task board, booking).

### Changed

- `refy_search` understands testimonials, FAQ, pricing, team, WhatsApp, statement, balance, Pix copy and paste, before and after, credit card and sales in Portuguese, Spanish and English; before, "depoimentos" and "CPF" returned nothing and FAQ led to `Questionnaire`.
- `refy_search` and `Refy catalog <need>`: when the need is a whole screen (a kind of page, three parts or a template named by title), the answer brings the reading request of `refy_translate` and the one-line command to send it. Before, a cheap model called the search on every screen and never the translator.
- `refy check` warns `page-without-translate`, without failing, when a file builds a whole page (a site or app frame, or eight families) so the agent compares it with `Refy translate`.
- `refy check` refuses `font-family` and `font-size` pointed at a theme token in a page (`typography-local`): the text goes to the component that owns it (`Hero`, `SectionHeader`, `PageHeader`, `Card`, `Stat`) and family and scale change in the theme. `ai/instructions.md` tells the agent to import `fonts.css` and to title with `Hero`, `PageHeader`, `SectionHeader` or `CardHeader`.

### Fixed

- `Switch` and `Checkbox` take the label as children too: `<Switch checked onValueChange={setOnly}>Gluten free</Switch>` passed type checks and then broke the page with React error #137, because the text went into the `<input>`, which takes no children. Web and mobile. `refy check` now refuses children in `Input`, `NumberInput`, `PasswordInput`, `PhoneInput`, `TagsInput`, `TimePicker`, `Combobox` and `Multiselect` and drops them at runtime; `children` on those fields is deprecated and leaves in 2.0.0.

## [1.24.0] - 2026-12-24

Mobile: `@refy-design/mobile` goes to 1.14.0 with `Timer`, `DateInput`, `SignaturePad` and the Copied notice of `Input`; `@refy-design/a2ui` stays at 0.5.0.

### Added

- `Timer` (Molecules): stopwatch or countdown the person starts, pauses and resets, with laps for the stopwatch. It counts from the clock, so a tab in the background or a phone that slept shows the right time when it comes back; `startedAt` runs it from a time that already started, such as an order in a kitchen. Screen readers hear start, pause with the time left, each full minute, each lap and the end, never every second. Web and mobile.
- `DateInput` (Atoms): a typed date in day, month and year fields, in the order of the language, that moves to the next field by itself and accepts a pasted date. `value` is "YYYY-MM-DD" read in local time; the error says whether the date does not exist or is before or after `min` and `max`, and waits for the full year. Web and mobile.
- `SignaturePad` (Molecules): area to sign with a finger, pen or mouse, with a baseline, the signer's name, Undo and Clear, and "Type the name" for keyboard and screen reader users. The value is the same on web and mobile, and `signatureToSvg` turns it into an SVG to store or send.
- Template "Pix" (`pix-01`): the `PixBlock` code gets `variant="charge"`, the Pix copy and paste of a charge: the QR code and the code in a read-only `Input` with `copyable`.
- `SiteHeader` (Organisms): header of a public site, built on `NavigationMenu` and `Drawer`: logo that leads home, links, one call to action that stays in the bar at every width and, on a narrow screen, the links in a drawer behind the Menu button. `tone="brand"` paints the bar in the brand color. The header measures its own background and shows the logo drawn for it (`logo` or `logoInverse`); with only the other one, an image logo sits on a plate of the opposite tone, so a light logo no longer disappears on a light bar. Web only: in an app, navigation comes from the router.
- `Section` gets `width`: `content` (72rem) for text and forms, `wide` (90rem) for grids and galleries, `full` edge to edge, read from the theme (`--section-width-content`, `--section-width-wide`). With it, no page writes its own max-width container; the default `auto` keeps the current width.

### Changed

- `Input` with `copyable` shows "Copied" next to the button for 2 seconds, and screen readers hear it; copying again within the 2 seconds starts them over. The mobile `Input` does the same with `announceForAccessibility`.
- `Countdown`: the boxes of `variant="boxes"` keep the same width when the theme font arrives, so the timer no longer jumps on load. The boxes are a little wider than before.
- Site: the For AI pages (MCP, Plugin, CLI, A2UI and Agentic design system) load when opened, not with the home. The JavaScript of the first load of the home went from 256.6 kB to 241.9 kB gzip.

### Fixed

- Glass theme: in a browser without a graphics card (WebGL drawn in software, as on CI machines), the theme now uses its CSS look instead of redrawing the page, which held it for seconds. Opening a template with Glass in that case went from 4.2 s to 1.6 s.

## [1.23.0] - 2026-12-24

Mobile: `@refy-design/mobile` goes to 1.13.0 with `ModifierGroup` (1.12.0 is only in the public 1.22.0 tag, which never reached npm), and `@refy-design/a2ui` goes to 0.5.0 with the 16 new pieces.

### Added

- `ModifierGroup` (Molecules): add-ons of a menu item, as in food delivery apps. One group per question with the rule under the name ("Required · choose 1", "Choose up to 2 · 2 free"); radios, checkboxes or quantity steppers come from `min`, `max` and each option's `max`. Sold-out options keep the focus but cannot be chosen, a chosen option can open groups inside it, and `freeCount` makes the cheapest units free. Pure functions give the screen the extras price and the missing required groups. Same API in `@refy-design/mobile`. Beta: the AI test is not measured yet.
- Template "Menu item with add-ons" (`menu-item-01`, Store): required groups first, total with add-ons times quantity, and Add scrolls to the first group with a problem and puts the focus there. Loading and sold-out states.
- `TableOfContents`: `orientation="horizontal"` turns the rail into one row that scrolls sideways, sticks to the top with `sticky` and brings the active section into view, as the category bar of a menu on a phone. Same scrollspy and `aria-current="location"`. Web only, as before. Beta again, because the API changed.
- Template "Pix" (`pix-01`, Account): send a Pix the way Brazil's Central Bank asks, with one field for any key, the recipient with full name and masked CPF and no branch or account, a check step that can schedule, password or biometrics, and the Central Bank's error wording; insufficient balance only at the end.
- Template "Pix receipt" (`pix-receipt-01`, Account): confirmed, scheduled or under review, with payer and recipient, amount, description, the EndToEndID with a copy button and the time to the second in Brasília time. Only a Share button.
- Template "Store menu" (`menu-01`, Store): store cover, search, one section per category and the bag in the footer; categories are a side rail on a wide screen and a sticky row on a phone. A sold-out category disappears; empty search, closed store and loading have their own state.
- A2UI: `@refy-design/a2ui` gets 16 pieces from 12 families that already exist on the web and on mobile: Stat, LineChart, AreaChart, BarChart, DonutChart, Sparkline, Avatar, GeoAreaPicker, Rating, KeyValueList, EntityCard, ProgressBar, Table, DeliveryTracker, ImageGallery and InstallmentPicker, with the same JSON on both. What the component takes as a function becomes data: charts and Table columns take `format`, an `Intl.NumberFormat` options object; a Table row click writes the row id to `selected` and sends `action`; each EntityCard action is `{label, action}`; the Stat `chart` and GeoAreaPicker `map` slots take the id of another piece. Rating, InstallmentPicker and GeoAreaPicker write the choice through `{"@path"}`.
- Docs: `PaymentCardInput` stays out of the A2UI catalog because the card number and CVC must not go through the agent's data model; its page (in Portuguese, English and Spanish) and the package README say so and point to a "Pay with card" action instead: a `Button` with an event the app handles by opening its own card field.

### Changed

- Publishing: the site goes up only once npm serves the same version. `promote.mjs publicar` now only pushes; `promote.mjs site X` checks `npm view @refy-design/web@X` before deploying, and the same command with an earlier version puts the site back on it.

### Fixed

- 1.22.0 never reached npm: on the public CI, which runs Chromium on Linux without a GPU, the Glass theme redraws the preview when the test window grows and holds the page for seconds, and the bento-01 tests ran out of their 5 s wait. The tests now grow the window before waiting and wait for the page to settle; the fix in the Glass theme itself comes in a later version. Everything in 1.22.0 (web) and in mobile 1.12.0 is in 1.23.0 and mobile 1.13.0.

## [1.22.0] - 2026-12-23

Mobile: `@refy-design/mobile` follows at 1.12.0 with the changes of this version that apply to phones (the same props as the web where they exist there), and `@refy-design/a2ui` stays at 0.4.0.

### Added

- Theme editor: Start from one color takes the brand color and builds light and dark mode at once (surfaces, text, main action, lines and the eight chart series), with the same generator and measured contrast as `refy_theme_generate`, in the Playground and in the site Customize panel.
- Docs: Foundations gets a Writing direction page in Portuguese, English and Spanish: how to turn on right-to-left with `dir="rtl"` or `Direction`, the same components side by side in both directions, what mirrors, what does not mirror yet (Slider, Range and the Liquid Glass Switch) and the logical CSS properties to use in your own screen.
- Storybook: a toolbar control switches every story between left to right and right to left.
- `AccessibilityPanel` (Organisms): reading comfort for the whole page on top of the WCAG floor: text size, WCAG 1.4.12 spacing, a readable font, left alignment, high contrast, grayscale, saturation, inverted colors, reading mode, less motion and read aloud with the browser's own speech, plus profiles for low vision, color blindness, ADHD and comfortable reading. Everything starts off, follows the theme and is saved in the browser; `comfortBootScript()` in `<head>` applies it before the first paint. Web only: on phones these are system settings. Thanks to @iosbilario for the Accessibility Pack proposal (#21).
- `AccessibilityPanel`: Libras on demand with `vlibras`. The option opens VLibras, the Brazilian government's Portuguese to Brazilian Sign Language translator, downloaded from vlibras.gov.br only when the person picks it, never before; `{ src }` loads your own copy. Thanks to @iosbilario (#21).
- Docs: the Accessibility page in Foundations gets a WCAG 2.2 AA checklist (each criterion, what Refy does and what stays with you, with ABNT NBR 17225 on the same base) and an accessibility statement template, in Portuguese, English and Spanish. Refy helps a site conform; the site owner declares conformance.
- Docs: the Accessibility page in Foundations gets a Comfort panel section in Portuguese, English and Spanish.
- `onValueChange` on the seven fields that draw a native control (`Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `PhoneInput`, `PostalCodeInput`): it receives the value (a `string`, or a `boolean` in `Checkbox` and `Switch`), like the `onChange` of the other fields. Their `onChange` still receives the native event.
- `tone: "danger"` on `Menu` entries, `SplitButton` options and `FabMenu` actions, the same name `Badge`, `Callout` and `BulkActionBar` use, on web and mobile.
- `Card` accepts `padding="lg"` and `Accordion` accepts `size="md"` (the same as `"default"`), so both follow the `sm`, `md`, `lg` scale of the other families, on web and mobile.
- Docs: every component page gets a Types section in Portuguese, English and Spanish with the fields or the accepted values of each type its properties name (320 types in 128 families, such as `TabItem`, `MenuEntry` and `BadgeTone`). `ai/components/*.json` and `refy_component` carry them in `types`.
- AI kit: `ThemeProvider` and `LocaleProvider` get their props and types in `ai/providers.json`, and `Refy component` and `refy_component` answer for them.
- `Modal` accepts `onOpenChange`, which receives `false` on close, the same name `AlertDialog`, `Drawer` and `Popover` use, on web and mobile. `onClose` keeps working and is now optional.
- `Table` accepts `selectable`, `selectedKeys`, `onSelectionChange` and `rowTone`, on web and mobile: a checkbox per row with a header box that checks every filtered row, and a tone that tints the whole row. The six AI sessions that built a table in the batch 2 test reported that row selection and row highlight were missing.
- `Checkbox` accepts `indeterminate`, for a "Select all" with only some items checked: it draws a dash and screen readers hear "mixed", on web and mobile. In the AI test, all six "Select all" screens changed the DOM by hand to get it.
- `Checkbox` accepts `error`, like the other fields: the text shows below the label and the box is marked invalid, on web and mobile.
- `AlertDialog` accepts `confirmDisabled`, which keeps the confirm button off until a condition holds, such as typing the project name, on web and mobile. In the AI test, the three Sonnet screens of that case left `AlertDialog` for `Modal`.
- `Select` accepts `placeholder` on the web, as on mobile: a first empty option that asks for a choice, which `required` refuses.
- `DatePicker` accepts `isDateDisabled`, like `Calendar`: weekends, holidays or sold-out days cannot be picked, on web and mobile. In the AI test, every session that had to skip weekends left `DatePicker` for `Calendar`.
- `FileUpload` accepts `maxFiles`, which caps the list and says the limit when a selection goes over it, and `fileProgress`, one progress bar per file during the upload, on web and mobile.
- `Textarea` accepts `showCount`: the counter under the field shows the characters typed, and the limit when `maxLength` is set (`42/280`), on web and mobile.
- `ProgressBar` accepts `label`, the text above the bar that also names it for screen readers, and `showValue`, the percentage on the right, on web and mobile.
- `SettingsSubnav` accepts `onChange` and `defaultActiveHref`, to switch sections on one screen without routes: the click marks the item and returns its `href`, on web and mobile.
- `PostalCodeInput` accepts `label`, `hint`, `required` and `id`, like the other fields, on web and mobile (`id` on the web). Both AI sessions of the combined test wrapped it in a `div` to link an error summary to it.
- `Multiselect` options accept `avatar` and `description`, as in `Combobox`, for picking people; the search also reads the description, on web and mobile.
- `GuestPicker` accepts rows of the app, such as rooms: any other `id` in `categories`, with `label` and `unit`. They do not count as guests nor need an adult (`needsAdult`), on web and mobile.
- `ButtonGroup` accepts `selection="none"` for separate actions, such as Undo and Redo, with no active button and no `aria-pressed`, on web and mobile.
- `MaskedValue` accepts `copyable` and `onCopy`: a copy button next to the eye that copies the real value even while hidden, on web and mobile (on mobile the app copies in `onCopy`).
- Menu entries accept `description`, a second line under the name, in `Menu`, `NavigationMenu`, `ContextMenu` and the other families that take `MenuEntry`, on web and mobile.
- `Topbar` accepts `composition="plain"`, a bar with no search, tabs or segments.
- `AppShell` accepts `bottomNav`: a bar shown at the bottom at 720 px or less, in place of the Sidebar.
- `Fab` and `FabMenu` accept `placement` (`bottom-end`, `bottom-start`), which fixes the button to a lower corner of the screen above the safe area, on web and mobile.
- `Button` accepts `variant="link"`: text only in the action color, with no background, border or control height, for a "See all" at the end of a header, on web and mobile. Both AI sessions of the combined test used `ghost` for it.
- `PlanCard` accepts `media`, a photo or cover flush with the top of the card, on web and mobile.
- `Countdown` accepts `format="dhm"`, without seconds, with the minutes rounded up, on web and mobile.
- `ToastRegion` accepts `position="bottom-center"` and `"top-center"`, on web and mobile.
- `UsageMeter` accepts `display="percent"`, which writes only the share of the limit, such as "42%" for CPU load, on web and mobile.
- `DangerZoneRow` accepts `actionVariant="secondary"` for an action that can be undone, such as Archive, next to a Delete, on web and mobile.
- `SetupChecklist` accepts `countMode="remaining"`, which counts the steps left ("3 of 5 left") instead of the finished ones, on web and mobile.
- `IntentComposer` accepts `rows` and `submitOnEnter` for the compact box of a chat: Enter sends and Shift+Enter breaks the line, on web and mobile. Both AI sessions of the combined test built the chat box by hand.
- `Message` accepts `footer`, for Reactions or actions under the bubble, aligned to it, on web and mobile.
- `Trace` steps accept `content`, free content such as a list of files or links, and `detailLanguage` for `detail`, which is now optional, on web and mobile.
- `LogViewer` accepts `onLineSelect` and `selectedLine`, to pick a line and show its detail beside the log, on web and mobile.
- `InlineEdit` accepts `activateOn="doubleClick"`, for a table cell where one click selects the row, on web and mobile.
- `KeyValueEditor` accepts `keyLabel`, `valueLabel`, `addLabel`, `keyPlaceholder` and `valuePlaceholder`, for pairs that are not variables, such as file metadata, on web and mobile.
- `AudioPlayer` accepts `playbackRates`, a speed button, and `playing`, `onPlayingChange` and `onTimeUpdate`, to mirror it in a MiniPlayer, on web and mobile. Both AI sessions of the combined test reached into the inner `<audio>` for this.
- `Modal` accepts `fullScreen`, for a photo or a video in full view, on web and mobile.
- `EntityCard` accepts `imageShape="avatar"` and `"logo"`, a small round photo or a square logo above the title instead of a cover, on web and mobile.
- `CommentThread` accepts `resolved` and `onResolvedChange`: "Resolve" and "Reopen", and a resolved conversation takes no new replies, on web and mobile.
- `DeliveryTracker` accepts `stageTimeFormat`, to show the date next to the hour of each stage in a delivery over several days, on web and mobile.
- `Matrix2x2` accepts `showLabels`, which writes each name beside its point, on web and mobile. Both AI sessions of the combined test kept a separate list to name the points.
- `Questionnaire` accepts `value`, `defaultValue` and `onChange`, to save a draft of the answers and bring it back, on web and mobile.
- `SeatMap` accepts `adjacent`, which keeps the seats of a group side by side in one row, on web and mobile.
- `Input` accepts `copyable` and `onCopy`: a copy button at the end of the field, for an invite link or an API key, on web and mobile.
- `DecisionDeck` (`SwipeDeck`) and `DecisionActions` (`PropertyActionGroup`) accept `actions`, to show only reject and select without Save, and the deck accepts `labels`, on web and mobile. Both AI sessions of the combined test could not hide Save.
- `InlineEdit` accepts `headingLevel`, to keep an editable page title as a heading, on web and mobile.
- `OverflowList` accepts `readOnly`, for tags: plain text, and "+N" lists the hidden ones without actions, on web and mobile.
- `Topbar` accepts `logo`, the logo or name of your product in place of the Refy brand.
- `refy_validate` on the local server runs the project's TypeScript (5 or 7) on the screen and returns each type error in `types.errors`, with line, code and message, such as `.startsWith` on a `string | Date`. The contract check alone did not see these errors. The remote server does not check types and says so in `types.reason`.
- Docs: every component page gets an AI test section in Portuguese, English and Spanish: an AI builds three fixed requests with only the catalog, three times on a strong model and three on a light one, and the table shows the date, version, model, right screens and each error. A family without a test says it is not measured yet; Menu, Input and Agenda are the first three. `refy_component` carries the results in `aiTests`. A new family, or one whose API changed, becomes stable only with 9 of 9 right screens on the strong model; the 63 families that were stable before stay stable until a recorded test fails.

### Changed

- Docs: the BrandLogo page said to pass your brand in `brand`, which only accepts "refy"; it now says to pass your logo as `children`.
- AI kit: an inherited HTML attribute appears on a component page only when it belongs to the form control the component draws. `Button`, `Avatar` and other families that are not fields no longer list `value`, `defaultValue` and `onChange`; `Checkbox` and `Switch` list `checked` and `defaultChecked`, and their native `onChange` says to read `event.target.checked`.
- `PlanCard` no longer lists `children` among its props: the card never rendered them. Use `media` for a cover.
- `ContextMenu` no longer draws a dashed frame and padding around its area: the area takes the size of `children` and accepts `className` and `style` on the web.
- AI kit: `Input` and `Textarea` pages list `maxLength` and `minLength`, and `Button` lists `form`; the `Sidebar` page explains `defaultCollapsed` and the default account menu, and the `PlanCard` page explains `highlighted` and `highlightLabel`. In the combined AI test, the sessions cut text by hand and swapped a submit for `onClick` because the pages did not list them.
- `Refy catalog` and `Refy search` print the matching families first and the collection list last, so a reader that cuts the output keeps the answer.
- `Callout` accepts a message without `title`: the `children` text stands alone, on web and mobile. Three of the 80 measured screens wrote it that way and did not compile.
- Right-to-left: component CSS now uses logical properties (start and end instead of left and right), so margins, borders, rounded corners, text alignment and positions mirror under `dir="rtl"`. `npm run check` fails on any new physical left or right in component CSS without a written reason in `scripts/logical-css-exceptions.json` (22 families keep one: chart axes, positions computed in JavaScript, and `side="left"`/`"right"` props).
- Right-to-left keyboard: in `Tabs`, `Segmented`, `Menubar`, `Calendar`, `Chip` groups, `ChoiceCard`, `Rating`, `TreeView`, `WizardStepper` and `DataGrid`, the left arrow moves forward and the right arrow moves back under `dir="rtl"`, as the WAI-ARIA Authoring Practices ask; in `TreeView` the left arrow opens a folder. `Switch` slides its thumb to the left when on.
- `Input`: a prefix such as `example.com/` keeps its character order under `dir="rtl"`.
- Component maturity: `Switch` and `ColorField` become Stable with their new interaction tests that run axe; the Docs badge now counts 65 stable families and 114 Beta.

### Deprecated

- `danger: true` on `Menu` entries, `SplitButton` options and `FabMenu` actions: use `tone: "danger"`. It keeps working.

### Fixed

- `refy check`, `Refy inspect` and `refy_validate` run with TypeScript 7, which `npm install typescript` installs since 2026. Before, they refused to run and asked for TypeScript 5.
- `ActivityTimeline` no longer breaks the screen when an event's `timestamp` is text that is not a date ("10 min ago"): it shows the text as written, after the dated events, on web and mobile.
- Docs: the `Badge` page named the tones "warning" and the `ProgressBar` page "warning" and "danger"; the types are `warn` and `critical`. The AI kit carries the right names.
- AI kit: the field pages list `required`, `name`, `autoComplete`, `inputMode`, `aria-describedby` and `aria-invalid`, which the form guide asks for, and `Callout` lists `role` and `tabIndex`, which its error example used.
- AI kit: `ai/instructions.md` sent Undo only to `Snackbar`, while the `Toast` page offered it in the toast. Now Undo goes in a `Toast`, or in a `Snackbar` when the screen decides where it stays and when it leaves.
- `SortableList` and `Resizable` work without dragging (WCAG 2.5.7). In `SortableList`, a tap on a handle picks the item up and a tap on another handle drops it in that place. In `Resizable`, a tap on the divider picks it up and the next tap, on either panel, moves it there; `Enter` collapses the first panel to `min` and brings back the size it had, as in the APG window splitter.
- Label in name (WCAG 2.5.3): `UserMenu`, `WorkspaceSwitcher`, `Coverflow` and the `Topbar` search take their name from text instead of `aria-label`, and the name contains the visible name or label; avatar initials and the `⌘K` shortcut stay out of it, read as a picture of the person and as a hint. `AvatarGroup` buttons say the full name, as before. Screen readers hear the same names as before. The `GeoAreaPicker` chips now start with the button word, as in "Include Vila Clóris in the search". Thanks to @iosbilario for the Accessibility Pack proposal (#21).
- `PropertyMedia` photo dots, also used by `PropertyCard` and `SwipeDeck`, have a 24 × 24 px touch area (WCAG 2.5.8). The dot is still drawn at 8 px; the dots now sit 24 px apart, and with more than seven photos the row shows seven dots that follow the current photo.
- `ButtonGroup` no longer sets `aria-orientation`, which is not valid on `role="group"`. `Matrix2x2` is a `group` instead of an `img`, because its points take focus.
- `Tabs` with the first tab disabled and no `defaultValue` now selects the first enabled tab, so Tab reaches the list; the Tab stop never lands on a disabled tab.
- `HoverCard` opened by the pointer now closes with Esc wherever the focus is (WCAG 1.4.13).
- `Rating`: `Delete` or `Backspace` clears the rating, as a click on the chosen star already did (WCAG 2.1.1), and the small interactive `Rating` (`size="sm"`) has 24 × 24 px stars to tap (WCAG 2.5.8); the star is still drawn at 14 px.
- `UsageMeter` in the warning state shows the number in `--weak-ink`: on white it went from 2.1:1 to more than 4.5:1. `Otp` cells use the theme field border (`--field-border`), like `Input`.
- Vidro theme, dark mode: `Segmented` labels (new `--segment-color` hook) and the danger `Button` text now pass 4.5:1, at rest, on hover and when pressed.

## [1.21.0] - 2026-12-22

Mobile: `@refy-design/mobile` does not follow and stays at 1.11.0, and `@refy-design/a2ui` stays at 0.4.0; web only: documentation and the agent catalog, with no change to the components.

### Added

- Docs: every component page shows a maturity badge in Portuguese, English and Spanish: Stable (63 families) or Beta (116), and for Beta what is missing to become stable.
- Docs: every component page gets a Component tokens section in Portuguese, English and Spanish, listing the theme tokens named after the component (53 families, Button with 43) and the default each one takes when the theme does not set it, like the component tokens tables of Carbon and Polaris.

### Changed

- Component maturity is now computed from evidence by `scripts/maturity-evidence.mjs`: a family is stable (`estavel`) when it has a tagged interaction test that runs axe and a page with how to use and alternatives; otherwise it is Beta (`experimental`) with `gaps` listing what is missing. `ai/catalog.json`, `refy_component` and `refy-agent` carry the new states; before, every family was `nao-avaliado`. `agent:check` fails when the registry no longer matches the evidence.

## [1.20.0] - 2026-12-21

Mobile: `@refy-design/mobile` follows at 1.11.0 with the same eight families and the `./motion` path. `@refy-design/a2ui` goes to 0.4.0.

### Added

- `WeekCalendar` (Organisms): week grid of hours with events side by side when they overlap, a line for the current time, and drag to move or to stretch an event in steps, as in Google Calendar. Every drag has a keyboard twin (arrows move, Shift and arrows stretch) and the new time is announced once.
- `DataGrid` (Organisms): table edited cell by cell with spreadsheet keys (arrows, Enter or F2 to edit, Tab, Esc, Delete, Shift and arrows to select), copy and paste of several cells as tab-separated text, and validation per column, as in Airtable and Google Sheets.
- `LogViewer` (Organisms): streaming log with line numbers, levels in text and color, search with matches counted, filter by level and a follow mode that stops when you scroll up, as in deploy and CI pages. It reuses `VirtualList` for thousands of lines and announces new errors, not every line.
- `KeyValueEditor` (Molecules): environment variables as key and value rows, with key validation, duplicates marked, values hidden with `MaskedValue` and a whole .env file pasted into rows.
- `GuestPicker` (Molecules): adults, children, infants and pets with a `NumberInput` each inside a `Popover`, limits per group and in total, and a summary with plurals in the page language, as in Airbnb.
- `PropertyPicker` (Molecules): status, priority, assignee, date and labels edited in place, each a compact button that opens a searchable list or a calendar, with keyboard shortcuts, as in Linear.
- `PresenceAvatars` (Molecules) with `PresenceCursors`: who is viewing now, with a steady color per person, away shown without relying on color and the rest behind a "+N" list, plus colored cursors with names that screen readers skip, as in Figma and Google Docs.
- `ImageCropper` (Organisms): profile photo crop with drag, zoom by slider, wheel or pinch, a full keyboard and a short live summary of zoom and position. `cropImage` and `cropImageToDataURL` are exported and draw the crop with a canvas.
- Docs: Patterns gets Data and charts in Portuguese, English and Spanish: which chart answers each question (Table, LineChart, BarChart, DonutChart, AreaChart, Sparkline, D3Chart), right-aligned numbers with `align="num"`, sorting and bulk selection, the eight series colors and what screen readers get, with a live table and bar chart of the same data.
- Docs: Patterns gets Loading and empty states and Notices in Portuguese, English and Spanish: which loading indicator to use for each wait (Skeleton, loading Button, ProgressBar, Spinner) and how screen readers hear it, the three kinds of empty, and which notice fits each case (field error, Callout, Toast, Snackbar, AlertDialog, Tooltip) with how long each stays. The same rules go into the AI kit.
- Docs: a Patterns section, starting with Forms and validation in Portuguese, English and Spanish: structure, required and optional fields, when to validate, the error summary that takes focus on submit and server errors, with a live form. The same rules go into the AI kit (`ai/instructions.md`).
- Docs: Foundations gets a Content page in Portuguese, English and Spanish: voice, button and link labels, error messages, empty states, confirmation, dates and numbers, and the components' built-in text, with an "instead of / write" table. The same rules go into the AI kit (`ai/instructions.md`), so agents write interface text the same way.
- Docs: Foundations gets a States page in Portuguese, English and Spanish: hover, keyboard focus, pressed, selected, disabled and dragging, with what each looks like, a live Button in each state and how pressed is measured.
- Docs: Foundations gets a Density page in Portuguese, English and Spanish: the compact, default and comfortable levels, the value of each token at each level and when to use each one.
- Docs: a Foundations section with four pages, Color, Space, Shape and Elevation and layers, in Portuguese, English and Spanish. Each page lists the tokens by role, says when to use each one and draws its samples with the theme in use; Color shows the measured WCAG contrast of every pair the components use, in light and dark mode.
- Docs: Foundations gets an Accessibility page in Portuguese, English and Spanish: visible focus, Windows high contrast, color contrast, keyboard, reduced motion and what stays with whoever builds the screen.
- Templates `week-01` (Week), `spreadsheet-01` (Spreadsheet), `deploy-01` (Deploy), `issue-01` (Issue) and `team-chat-01` (Team chat), and the Operations category in the template list.
- `@refy-design/a2ui` 0.4.0: the A2UI catalog goes from 36 to 43 pieces with WeekCalendar, GuestPicker, DataGrid, PropertyPicker, LogViewer, KeyValueEditor and PresenceAvatars, on the web and in React Native. ImageCropper stays out: the useful result is the cropped file, which only the app can make. It needs `@refy-design/web` 1.20 or later and `@refy-design/mobile` 1.11 or later.
- `@refy-design/mobile/motion` (optional path, no new dependency): the same Material 3 springs for React Native `Animated`, with `Reveal`, `Counter`, `PressScale`, `MotionArea` and `springConfig`, which turns the Compose damping ratio into the `Animated.spring` coefficient. Everything stops with the system reduced motion setting.
- Site: opening a template from the Templates gallery is a View Transition. The gallery leaves and the template comes in right after, without the two screens overlapping. With reduced motion, the change is instant.
- `@refy-design/web/motion` `curtain`: a panel opens in a circle that grows out of the button that called it and closes back into it. /docs/movimento shows a full-screen menu with links that rise in sequence and a loading cover that counts to 100 and lifts.
- `@refy-design/web/motion` gallery moves: `morph` grows a large photo out of its thumbnail and returns on close, `wipe` brings the next slide in through a clip-path curtain, and `reveal` gains the `clip-down`, `clip-right` and `circle` presets. /docs/movimento shows a grid that opens full screen and a slideshow.
- `@refy-design/web/motion` (optional path, no dependencies): the Material 3 springs from the Compose source as CSS `linear()` curves in `@refy-design/web/motion.css`, in the standard and expressive schemes, plus `Reveal`, `SplitText`, `Magnetic`, `Tilt`, `Counter`, `Marquee`, `useFlip` and `MotionArea` for React and the same moves as functions (`animate`, `reveal`, `splitText`, `inView`, `flip`, `viewTransition`). Everything stops with reduced motion, and the main entry point does not grow. Docs: /docs/movimento.

### Changed

- `refy_theme_generate` (MCP) and the theme editor: the eight chart series now get different hues from the brand color, each at 3:1 or more against the card and the page. Before, series 2 to 6 were lighter shades of the brand color, and series 6 was almost white (1.1:1) in light mode. `refy_theme_validate` now warns (`chart-contrast`) when a theme's series falls below 3:1, without failing the theme.
- Pressed state: 33 components (Tabs, Calendar, Table, Reactions, Breadcrumb, WizardStepper and others) now show a layer of the content color at 10% while pressed, like the Material 3 state layer (`--state-pressed-layer`). In the docs, 193 of 374 controls showed no change on press; 53 remain, 24 of them photo, video and avatar covers that respond by opening something.
- `refy_theme_generate` (MCP): `density` now also sets icon button, chip, selection chip, tree row, overflow list item and table cell sizes. Before, only buttons, fields and card padding changed, so a compact theme kept default-height chips, rows and icon buttons.
- Site: pages and examples that load on demand (component catalog, templates, Playground, charts, Foundations, blog, theme editor, A2UI Playground) now show a Skeleton in the shape of the content instead of a "Loading…" line or a blank area. The sentence stays for screen readers.

### Fixed

- `LogViewer`: the column is held to the component's width. On a 320 px phone the toolbar (search, counter and button) widened it past the box and the page scrolled sideways (seen in deploy-01 with Linux fonts).
- `PaymentCardInput`: the one-row or stacked layout is now measured by the component instead of a container query. Inside the fieldset, Chromium sometimes left the fields without layout after a focus change (height 0), and the field being typed in lost focus.
- `ActivityItem` compact: in a narrow container (420 px or less) the time goes under the title. Before, the time kept its full width beside the title and long names broke one letter per line; at any width the title is never narrower than its longest word.
- `bank-01` template on phones: the Transfer, Pay and Request shortcuts grow from their own labels and wrap to a second row instead of cutting the text.
- `Prose`: a Refy `Table` inside text written with `Prose` keeps its own cells. Prose aligned every cell to the start and won over `align="num"`, so numbers in the Docs tables sat on the left; the table styles of `Prose` now have zero specificity and still apply to tables written in the text.
- Chart series in the Cobalto, Fluido, Terracota and Vidro themes and in the site theme now reach 3:1 against the card and the page (WCAG 1.4.11). Pale series such as `--chart-senary` were at 1.2:1 to 1.6:1 and vanished from the background; the hue stays and only the lightness changes. `check-themes` now measures every series.
- `AppShell`: a "Skip to content" link is the first Tab stop and moves focus to the content; the `Topbar` now sits outside `<main>` as the page header, the `Sidebar` navigation has a name, and the page keeps the `Topbar` height clear when scrolling to a focused control, so it is not hidden under the bar (WCAG 2.4.1, 1.3.1 and 2.4.11). Thanks to @iosbilario for the Accessibility Pack proposal (#21).
- `Combobox`, `Multiselect` and `Otp`: the error text is now part of the field's accessible description, so screen readers read it with the field, as they already did in `Input`, `Textarea` and `Select` (WCAG 3.3.1).
- Keyboard focus in `Tabs`, `Chip`, `Slider`, `Range` and `Matrix2x2` now uses the theme focus outline (`--control-focus-outline`, 2 px in `--primary-ink` by default), like the other controls. Before, a translucent shadow with a fixed green or a 16 to 30% halo marked it, below 3:1 on the surface (WCAG 2.4.7 and 1.4.11).
- Touch area of at least 24 × 24 px (WCAG 2.2, 2.5.8) in the `Toast` close button (20 px), the `Combobox` clear button (22 px) and the `Switch` (20 px tall); the drawing does not change.
- Touch area of at least 24 × 24 px (WCAG 2.2, 2.5.8) in the `Table` sort button, the `Snackbar` action, the `BulkActionBar` link and the `ColorField` swatches, which measured 19 to 22 px. An invisible layer centered on each control takes the click; the drawing does not change.
- `Input` with a prefix (`ColorField`, `"example.com/"`): the prefix block now follows the field's own radius and inner padding. In themes that round the field more than `--radius-default`, such as Fluid, its square corner showed through the field border.
- Windows high contrast (`forced-colors`): keyboard focus no longer disappears. The browser removes shadows and flattens border colors in that mode, and 37 of 170 families drew focus that way (fields, Chip, Slider, Tabs, Otp, the Table search). Every control now draws focus with an outline in the system Highlight color, and a browser test tabs through the catalog in that mode.
- `Table` search: keyboard focus now marks the search strip; before, the field had no border and no focus mark.
- `delivery-01` template and `DeliveryTracker`: the button that opens the map's data table reads "See the route as text" instead of "See data for Delivery map". `D3Chart` gains `dataTableLabel` for that button.
- `roadmap-01` and `files-01` templates: names show whole on desktop (wider Gantt name column and sidebar).
- `spreadsheet-01` template on small phones: the totals go one per line below 360 px and an amount never breaks inside the number. The template test now also covers 320 px.

## [1.19.1] - 2026-12-21

Mobile: `@refy-design/mobile` does not follow and stays at 1.10.0, and `@refy-design/a2ui` stays at 0.3.0; web only: a fix in a site template, with no change to the components.

### Fixed

- `bank-01` template: the recent activity list takes the content width again. At desktop widths it shrank to its widest word and each name broke one letter per line; the eye button now lines up with the cards.

## [1.19.0] - 2026-12-20

Mobile: `@refy-design/mobile` follows at 1.10.0 with the same seven families. `@refy-design/a2ui` goes to 0.3.0.

### Added

- `RichTextEditor` (Organisms): text editor with bold, italic, lists, link and @mentions, with a toolbar on one Tab stop and Ctrl or Cmd+B, I and K, as in Notion and GitHub. Everything that goes in or out, pasted HTML included, goes through the same allow list, and `onChange` gives `{ html, markdown }`.
- `SlashMenu` (Molecules): "/" at the start of a line opens a list of blocks filtered as you type, with arrows, Enter and Esc and the number of results announced, as in Notion. It works with the `RichTextEditor` or on its own over a text field.
- `SetupChecklist` (Organisms): first steps of an account with progress in text and bar, steps that open with a description and an action, done steps marked for screen readers and one polite announcement per finished step, as in the setup guides of payment dashboards.
- `MaskedValue` (Molecules) with `MaskedValueGroup`: a sensitive value, such as a balance, with an eye button that hides and shows it. While hidden the digits leave the page, screen readers hear "value hidden" and the width does not jump; one eye on the group hides every value inside, as in banking apps.
- `InstallmentPicker` (Molecules): installment choice with each option's amount, interest and total formatted by the page language, on one Tab stop, and a compact mode with `Select`, as in online stores in Brazil. `computeInstallments` is exported and counts in cents: the total is exact without interest and follows the Price table with interest.
- `MiniPlayer` (Organisms): player fixed at the bottom with cover, title, play and pause, previous and next and a thin progress bar, which announces the new track once and stays above the `BottomNav`, as in music apps.
- `DeliveryTracker` (Organisms): delivery steps with times and the current one marked, the arrival window by the page language and an optional map with focusable markers and a text alternative, as in food and parcel apps. Each step change is announced once.
- Templates `document-01` (Document), `account-setup-01` (Account setup), `bank-01` (Bank) and `delivery-01` (Delivery tracking).
- `@refy-design/a2ui` 0.3.0: the A2UI catalog goes from 12 to 36 pieces with 24 curated families (NumberInput, TreeView, BulkActionBar, Masonry, Truncate, PasswordInput, TimePicker, TagsInput, QRCode, Reactions, Mentions, Calendar, FilterBar, CompareSlider, VariantPicker, Countdown, UptimeBar, Gantt, DiffView, SeatMap, InlineEdit, SortableList, EmojiPicker, OverflowList), on the web and in React Native. Values bind to the data model with `{"@path"}` and the optional `action` goes after the change. PaymentCardInput, StoryViewer, BottomNav, CommentThread and VirtualList stay out because they depend on app code. The A2UI playground gets the "Book a stay" scenario. It needs `@refy-design/web` 1.18 or later and `@refy-design/mobile` 1.9 or later.

### Fixed

- The template preview on the site and in the Playground no longer stays blank: it repeats its ready signal until the page sends the theme, instead of sending it once and waiting forever when the page was not listening yet.

## [1.18.0] - 2026-12-20

Mobile: `@refy-design/mobile` follows at 1.9.0 with the same seven families and the new stepper.

### Added

- `BottomNav` (Organisms): tab bar at the bottom of the phone for the main destinations, with icon and label always visible, the current one marked for screen readers, a dot or count badge read aloud, an optional center action and room for the safe area, as in banking, delivery and social apps.
- `InlineEdit` (Molecules): text that turns into a field on click, Enter or F2, as in Jira, Notion and Linear. Enter confirms, Esc brings the old value back, `validate` shows the error and `onConfirm` can return a Promise while it saves.
- `SortableList` (Molecules): reorder by dragging or by keyboard (Space picks up, arrows move, Space drops, Esc cancels), with each move announced with position and total, as in Trello and playlists.
- `CommentThread` (Organisms): comments with replies, editing marked as edited, deletion with confirmation, mentions and reactions, dates relative to the page language and focus moved to the new reply, as in GitHub issues and pull requests.
- `EmojiPicker` (Molecules): emoji grid with search, categories, recents and skin tone, with one Tab stop and arrows, Home and End, as in Slack and GitHub. `Reactions` opens it with `picker="full"`; without the prop it keeps the current grid.
- `OverflowList` (Molecules): a row of items where what does not fit becomes a "+N" button that opens a Menu with the hidden items, recounted on resize without flicker, as in the action bars of Gmail and GitHub.
- `VirtualList` (Organisms): lists with thousands of rows that draw only the visible ones, keep the focused row while scrolling, tell position and total, go to a row with `scrollToIndex` and call `onEndReached` near the end.
- `Calendar`: `isDateDisabled` turns off single days, which stay focusable, are read as unavailable and cannot be chosen. Without the prop nothing changes.
- `SeatMap`: `passengers` assigns one seat per traveler. With every traveler seated, a new seat replaces the active traveler's seat, and each assignment is announced ("Seat 12C assigned to Ana").
- Template `discussion-01` (Discussion): an issue page with an editable title, comments with replies, mentions and reactions from the EmojiPicker. Template `playlist-01` reorders tracks with `SortableList`.

### Changed

- `WizardStepper` has a new default look with a single progress mark per layout. When the step names fit, the steps are joined by one segment per gap and there is no progress bar. When they do not fit, it shows "Step 2 of 7", the step name, one segment per step, the next step and an "All steps" list to go back. It switches when each step would get less than 96 px, instead of at a fixed 620 px. The props do not change. The count now reads "Step 2 of 7" and there are four new messages (`next`, `last`, `allSteps`, `unavailable`): anyone passing a full messages object needs to add them.
- `Breadcrumb` folds the middle levels into a "…" menu when the path does not fit and shows the current level in full. When everything fits it looks the same as before.
- `Calendar` and `DatePicker`: the keyboard focus follows the active day when the arrows move it.

### Fixed

- `Gantt` shows the whole task name on phones, in up to two lines, and never shows a month label cut at the edge.
- In the template `stay-search-01`, the price markers on the map take keyboard focus, are read with the stay and the price, and highlight the matching card.
- `ImageGallery`: the thumbnail caption wraps instead of being cut.

## [1.17.0] - 2026-12-20

Mobile: `@refy-design/mobile` follows at 1.8.0 with the same eight families.

### Added

- `CompareSlider` (Molecules): before and after comparison with a divider moved by dragging, clicking or keyboard, horizontal or vertical, as in photo editors and renovation stores. The value text says the share of both sides.
- `VariantPicker` (Molecules): variant choice with color swatch, image or text, with the sold out option crossed out, focusable and read as sold out, as in Amazon, Nike and Shopify.
- `Countdown` (Molecules): countdown to a date with tabular digits that do not change width, the end announced once and `now` for the same first render on the server and in the browser, as in Amazon and Mercado Livre.
- `UptimeBar` (Molecules): availability bar with one cell per day, a distinct pattern per state besides color, keyboard navigation and a tooltip per day, as in the status pages of GitHub and Atlassian Statuspage. On narrow screens it shows 60 or 30 days.
- `StoryViewer` (Organisms) with `StoryRing`: row of people with a ring that tells seen from new and a viewer in a modal dialog with progress per item, auto advance that pauses with Space, while held and when the tab is hidden, as in Instagram and WhatsApp.
- `Gantt` (Organisms): roadmap in a tree grid with bars by date, progress, milestones, dependencies and the today line, week, month or quarter scale and `selectedId` for the open item, as in Linear, Jira and GitHub Projects.
- `SeatMap` (Organisms): seat map in a grid where the arrows skip the aisle, with occupied and blocked seats announced and not chosen, a limit and the chosen count announced politely, as in airlines and cinemas.
- `DiffView` (Organisms): text difference computed locally (lines and changed words) or from ready hunks, with both line numbers, + and − marks besides color, unified or side by side, and long context folded into a button, as in GitHub.
- Template `product-page-01` (Product page): gallery, variant choice, before and after comparison and an offer with countdown. Template `status-page-01` (Service status): availability per system for 90 days and a recent incident. Template `roadmap-01` (Roadmap): quarter in a Gantt with filters and the item detail in a drawer. Template `seat-select-01` (Choose a seat): seat map with the order summary and the total in the language of the page.

### Changed

- `npm run check` also runs the public tree scan (`scripts/public-tree.mjs --check`), so a forbidden term shows up in CI and not only when promoting a version.

### Fixed

- 1.16.0 never reached npm: the public CI runs Chromium on Linux, where the QRCode test's reader (BarcodeDetector) does not exist. The test now compares the drawn code with reference matrices, on every platform. Everything in 1.16.0 (web) and in mobile 1.7.0 is in 1.17.0 and mobile 1.8.0.

## [1.16.0] - 2026-12-20

Mobile: `@refy-design/mobile` follows at 1.7.0 with the same nine families and the content per day of `Calendar`.

### Added

- `Truncate` (Atoms): long text cut after a number of lines with "Show more" and "Show less", as in Airbnb and Amazon. The button only appears when the text really overflows, and a link hidden by the cut opens the text when it gets focus.
- `PasswordInput` (Molecules): password field with show and hide, Caps Lock warning, rules and strength meter, as in Stripe and Shopify. The strength is computed locally (`passwordStrength`) and announced politely when it changes.
- `TimePicker` (Molecules): time field in the format of the active language (24 h or AM/PM) that accepts "930" or "21h", with an optional time zone picker named and offset by `Intl` and the equivalent in the local time, as in Calendly and Linear.
- `FilterBar` (Organisms): row of filter pills with the chosen value in the label and "More filters" in a drawer with the result count, as in Airbnb, Amazon and Booking.
- `PaymentCardInput` (Molecules): card number with brand, expiry and CVV, as in Stripe. Grouping by brand, Luhn check, auto advance between fields, errors after leaving the field and no `name` on the fields; nothing is sent or stored.
- `TagsInput` (Molecules): typed text becomes a tag with Enter, comma or paste, with suggestions, validation, limit and removal by keyboard, as in GitHub and Linear.
- `Mentions` (Molecules): text field where `@` (or another trigger such as `#`) opens a list of people to mention, filtered without accents; a mention is highlighted and deleted as a whole, as in Slack and GitHub.
- `Reactions` (Molecules): emoji reactions with count, who reacted in a tooltip and a picker to add one, as in Slack and GitHub.
- `QRCode` (Atoms): QR Code in SVG for Pix, tickets and login, with its own encoder (levels L, M, Q and H, versions 1 to 25), quiet zone and optional icon in the center; dark modules on a light background in every theme.
- `Calendar` gets `dayInfo`: short content under each day, such as the price per night, which also goes into the accessible name of the day, as in Airbnb and Booking. Without the prop the calendar does not change.
- Template `stay-search-01` (Stay search): filter bar, calendar with the price per night, map and cards of stays. Template `checkout-01` (Checkout): order summary with quantities, card payment and Pix with a QR Code.

### Changed

- The site deploy (`promote.mjs publicar`) and the remote MCP workflow use the Refy Cloudflare login kept in `~/.refy-wrangler`, not the global login of the machine.

## [1.15.1] - 2026-12-19

Mobile: `@refy-design/mobile` does not follow and stays at 1.6.0; web only: the language of the template previews on the site.

### Fixed

- On the site, the preview of the `files-01`, `inspiration-01` and `store-01` templates follows the page language: the subtitle and the save labels of the inspiration wall, the notices and labels of the file list and the quantity labels of the cart were left in English in Portuguese and Spanish. Dates, sizes and prices are written by `Intl` in the page language ("12 de dez." and "4,2 MB" in Portuguese, "Dec 12" and "4.2 MB" in English).

## [1.15.0] - 2026-12-19

Mobile: `@refy-design/mobile` follows at 1.6.0 with the same four families.

### Added

- `TreeView` (Organisms): nested list with folders that open and close, for files, categories and menus with levels, as in GitHub and Drive. Keyboard of the WAI-ARIA tree pattern (arrows, Home, End, `*` and search by typing), one selected item, children loaded on demand with a busy state and an error when loading fails.
- `NumberInput` (Atoms): number field with − and + for quantities, guests and amounts, as in Airbnb, Uber Eats and store carts. Respects `min`, `max` and `step`, formats in the active language, accepts typed numbers, repeats while the button is held and uses arrows, PageUp, PageDown, Home and End.
- `BulkActionBar` (Molecules): bar that appears when rows are checked, with the count, select all, the actions and clear, as in Gmail, Drive and Shopify. Esc clears and the focus goes back to the list; extra actions go to a More actions menu.
- `Masonry` (Organisms): wall of cards of different heights in columns, as in Pinterest and Unsplash. Tab and screen readers follow the order of the items, the number of columns follows the width and load more puts the focus on the first new item.
- Template `files-01` (Files with folders, Productivity): folder tree, table with checkboxes and the bulk action bar. Template `inspiration-01` (Inspiration wall, Discovery): photo wall with a topic filter, save and load more.

### Changed

- The cart of the `store-01` template uses `NumberInput` for the quantity and a button to remove the line.
- The API of the component docs lists the props that come from the shared contracts; `Rating` and the other A2UI families were missing them.

## [1.14.1] - 2026-12-18

Mobile: `@refy-design/mobile` does not follow and stays at 1.5.0; web only: the Glama link in the README.

### Changed

- The README in English, Portuguese and Spanish has a "Try it on Glama" section with the link to Refy on Glama, where you can see the MCP server's tools and test it online with the MCP Inspector before installing.

## [1.14.0] - 2026-12-17

Mobile: `@refy-design/mobile` does not follow and stays at 1.5.0; web only: the `bento-01` template, `aria-current` on `Button` with `href` and the `Calendar` grid for screen readers.

### Added

- refy.design Docs gain four pages and a Guides group: When to use Refy (what it is for, when another library fits better, and a comparison with shadcn/ui, MUI and the basic A2UI catalog), How it works (one request from the theme file to the checked screen), task guides for a sign-in screen, a brand theme, Next.js and Expo, and Built with Refy, which lists only refy.design and explains how to add yours to ADOPTERS.md.
- Every page of refy.design has a Markdown version at the same address ending in `.md` (the home is `/index.md`), announced in the page head, and llms.txt groups the pages by intent: getting started, task guides, connecting your AI, reference, components and templates.
- refy.design and the READMEs link to Refy in the official stores: the Claude connector directory and the ChatGPT plugin list (also used by Codex). The links sit on For AI, on the Plugin page, in the MCP guide under "Claude, ChatGPT and Gemini on the web" and in the MCP doc.
- The A2UI playground on refy.design (For AI, A2UI playground): three recorded scenarios drawn with the `@refy-design/a2ui` catalog step by step, with the messages and the data model beside the screen; an editor that redraws the screen from A2UI JSON and shows the validator error; and an instruction, built from the catalog, to paste into any AI and paste its answer back.
- Template `bento-01` (Bento data home, Dashboards): the home page of a data site on a 12-column grid, with a floating pill menu, a hero over a photo, a big number with its period, three indicators with sparklines and a wide analysis tile; one column on a phone. In the Vidro theme the tiles and the menu use the glass material. Its numbers are example data and the screen says so. Thanks to @iosbilario for the suggestion (#18).

### Changed

- The MCP server describes its eight tools and its instructions in English, each with what it does, what it returns, when to use it, which sibling tool to use instead and what it changes; every parameter has a description. Tool names, inputs and results stay the same.
- refy.design: Quick start opens with a prompt to paste into Claude Code, Codex, Cursor or another coding agent, for Web and Mobile, Web only or Mobile only; the four manual steps stay below it.
- refy.design: the home hero shows the install command with a copy button, and Docs and For AI share one sidebar, with MCP, Plugin, CLI, A2UI and the A2UI playground in the For AI group.
- The product is called Refy everywhere: the For AI page, the MCP guide, the npm package description and the Storybook no longer say "Refy Design".
- refy.design: the home is shorter and shows the product. A whole live screen (Dashboard, Chat or Store) switches between the five themes; Claude, ChatGPT, MCP, plugin and A2UI each get one line and a link; six live templates; and a closing by kind of project (Vite, Next.js, Expo, HTML without a bundler). The hero keeps the title and puts the agent prompt beside the npm command. The stacked theme slides, the reel of cards and the closing manifesto are gone.
- refy.design: the header keeps only what leads somewhere. Menu on the left; on the right the search field, GitHub as an icon, one primary button (Playground) and the color mode as a small icon at the edge. Install and the language choice moved out: the home hero has Get started and the npm command, and the language comes from the browser and the address, with the switch in the footer and the mobile menu.

### Fixed

- refy.design: the home's first load is back under its JavaScript budget (232 kB gzip, limit 256 kB; it was 571 kB). The home no longer imports the template registry, and each live screen starts once the page is idle.
- `Calendar` reads as a grid to screen readers: each week is a row, the grid is named after the month, and a compact month label story joins the docs.
- `Button` with `href` passes `aria-current` to the link, so a menu built with it can mark the current page.

## [1.13.0] - 2026-12-10

Mobile: `@refy-design/mobile` follows at 1.5.0 with the same glass material; real glass needs the optional `@shopify/react-native-skia`.

### Added

- Glass material and the Vidro theme. A theme can declare `"material": "glass"`; `src/themes/vidro.json` does. `Button` (except ghost and field), `Card`, `Segmented`, `Switch`, `Checkbox`, `Slider`, `Input`, `Modal`, `Menu`, `Popover`, `Toast` and `Accordion` (plus the other floating surfaces) then draw liquid glass that bends the page behind them, swell under a press, carry the `Segmented` selection as a travelling lens and turn the `Switch` knob into a lens you can drag; the glass of the button that opens a `Menu` or a `Popover` grows into the panel and shrinks back into it. The engine is Liquid Glass UI (MIT, Bilal Abdullah Gürşen), loaded only when a glass theme mounts a component. Without WebGL2 the theme's CSS stays. `Segmented` reads `--segmented-background`, `--segmented-gap` and `--segmented-padding`. In React Native (`@refy-design/mobile`) the same theme draws frosted glass in those components; with `@shopify/react-native-skia` installed (optional) and the screen wrapped in `GlassBackdrop` from `@refy-design/mobile/glass`, the glass bends, frosts and tints a picture of the screen behind it with the web lens shader and the same springs; `Select` opens its list in a glass sheet.
- In the glass material, `Select`, `Multiselect`, `Combobox`, `PhoneInput`, `Textarea` and the filter `Chip` draw the same glass as `Input`; a selected chip tints its glass with its own fill. A `Menu` or `Popover` opened from a control that is not glass (a ghost button, the `ColorField` swatch) opens as a glass panel instead of growing from nothing.

### Fixed

- Cobalto, Terracota and Fluido no longer show Refy's green in code blocks: the accent and the tag colour follow each theme's brand. On refy.design the Playground panel wears the chosen theme too.
- With a pill field radius (Vidro), an open `Multiselect` or `Combobox` list, `Textarea` and the two-line title of a `KanbanCard` are no longer cut into an oval: their corners stop at the card radius. In Vidro the field shadow is shorter, so stacked fields no longer shade the label below; an invalid field keeps its red ring on the glass; the danger button is red words on a grey glass button; floating panels cover more of the page behind; the top menu marks the current page; and the focus ring of an `Item` row stays inside its corners.
- In Vidro a `Modal` covers the page behind it, and the fields inside it no longer show that page; floating menus have an outline, so they no longer blend into white cards; and a glass field or button at full width no longer makes the page scroll sideways on a phone. The label of a medium `ScoreGauge` fits inside its ring in every theme.

## [1.12.0] - 2026-12-03

Mobile: `@refy-design/mobile` follows at 1.4.0 with the same `VoiceRecorder` variant.

### Added

- `VoiceRecorder` gains `variant="compact"`. While recording it becomes a single row up to 56 px tall that takes the place of a chat composer: discard, a strip with a blinking dot, the time and a 16-bar wave that follows `level`, and send. Pause shows only when `onPause` is passed. Same props and callbacks; idle, error and fallback stay the same. Mobile follows with the same variant.

## [1.11.0] - 2026-11-22

Mobile: `@refy-design/mobile` follows at 1.3.0 with the same twelve families as the web.

### Added

- `Rating`. Star rating that reads fractions (4.5) with the number of reviews, or becomes a radio group to pick a score with arrows, `Home` and `End`. `showLabel` puts the label above the stars.
- `Quote`. Quotation with author and source, as a passage in the text (`block`) or a testimonial with photo or initials (`pull`).
- `KeyValueList`. Label and value pairs in rows or in a grid of columns, with a short note under each value and an optional `title` that names the list.
- `ComparisonTable`. Options side by side, one criterion per row, with yes and no marks read aloud, the recommended option highlighted and the criterion column fixed while the table scrolls.
- `Agenda`. Card with events grouped by day, with time range, place and color; `title` heads the card, `from` and `to` show the empty days as "Nothing scheduled", a date with no time is all day in any time zone, and `timezone` pins the times to a place.
- `EntityCard`. Card for a product, place, person or listing: photo, category, badge, title, rating, price, details and up to three actions, vertical or horizontal. Without a photo it becomes a compact card.
- `ImageGallery`. Grid of photos with captions, or `featured`: three columns of square photos, the first one two by two and captions on the photos. Each photo opens in a viewer with previous, next, counter and arrow keys.
- `Video`. Video file, YouTube or Vimeo behind a cover with a play button. Nothing from the platform loads before the click; YouTube uses the cookie-free domain and Vimeo do-not-track.
- `AudioPlayer`. Audio player with play, timeline, elapsed and total time and 15-second jumps; the file downloads only on play.
- `LinkCard`. Preview of a web address with site icon, domain, title, description and thumbnail. It never fetches the page, and without `favicon` it shows the first letter of the domain.
- `Citation`. Source marker [1] inside a sentence; pointing, focusing or tapping shows the title, the excerpt and the link.
- `FollowUp`. Suggested next questions after an answer; a tap hands the message to the app to send as the person's next message.

## [1.10.0] - 2026-11-19

Mobile: `@refy-design/mobile` follows at 1.2.0: BrandLogo gains `symbol` and `height`, and PlanCard gains `ctaPosition`, as on the web. Web only: `ColorField`, and `loop` and `autoplay` in Coverflow.

### Added

- `ColorField`. Color field: a swatch that opens a picker with hue, saturation and lightness, next to the editable hexadecimal value. `presets` offers the theme colors in one click, the value is always `#rrggbb` and the form receives only an accepted color. The Playground theme editor uses it for color tokens.
- Coverflow `loop` and `autoplay`. `loop` makes it circular: next on the last item goes back to the first. `autoplay` advances on its own every 5 s, or `{ interval }` from 2 s up, and offers a pause button. Autoplay pauses on hover, on focus inside, while pressed and with the tab hidden, and never runs with reduced motion.
- Template `route-01`, a day of visits: five visits of the day on the map of Belo Horizonte neighborhoods. Picking a stop on the map or in the list highlights it in both, and each visit done changes the neighborhood color.
- Template `inbox-01`, a support inbox: conversation list, open conversation and reply in one place. Replying, resolving and reopening work; on a phone, the list and the conversation become two screens.
- "No bundler" docs page (`/docs/sem-bundler`, en `/en/docs/no-bundler`, es `/es/docs/sin-bundler`): a standalone HTML page that loads Refy and React from jsDelivr, the same HTML that `scripts/check-cdn.mjs` opens after each release. The page now also loads `fonts.css` and `global.css`, and the check fails when no theme font loads.
- `refy-pagina-solta` shortcut in the `refy` and `refy-local` plugins: a standalone HTML page with Refy from the CDN and the Refy theme instead of hand-written colors and fonts, checked with `refy_validate` on the same tree written in JSX.

### Fixed

- BrandLogo with `markOnly` and `height`: the square of the monogram is `height` tall; it was 1.75 times taller.

## [1.9.5] - 2026-11-18

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- Docs page for `@refy-design/a2ui` at refy.design/docs/a2ui, in English, Portuguese and Spanish: install on the web and in React Native, the 12 pieces, validation on the server with `@refy-design/a2ui/definition`, and `onError` and `openUrl` in React Native. The Docs menu, the For AI pages, llms.txt and the sitemap link to it.
- refy.design/version.json declares the versions of `@refy-design/web`, `@refy-design/mobile` and `@refy-design/a2ui` that the site documents.

### Changed

- The MCP page tells you to search for Refy Design in Claude's connector directory, besides the manual setup with the address.
- The site says the license is Apache 2.0 from 1.9.4 and that versions up to 1.9.3 were released under MIT, in the FAQ and on the contributing page.
- The release workflow publishes `@refy-design/mobile` to npm through Trusted Publishing, with provenance, like `@refy-design/web` and `@refy-design/a2ui` ([RELEASES.md](RELEASES.md), step 3).
- A version is done only when npm, the documentation in English, Portuguese and Spanish, and refy.design show the same version ([RELEASES.md](RELEASES.md), step 5).

## [1.9.4] - 2026-11-18

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- Project documents in English, Portuguese and Spanish: governance, maintainers, security, code of conduct, support, trademarks, releases, roadmap and adopters. The README, CONTRIBUTING and this CHANGELOG also come in the three languages.
- Issue forms for bugs, feature requests and documentation. Security reports go through the private advisory of the repository.

### Changed

- The license changes from MIT to Apache 2.0 in `@refy-design/web` and `@refy-design/a2ui` 0.2.1. The [NOTICE](NOTICE) ships with the packages: whoever redistributes keeps the license and the NOTICE, and the Refy name is not covered by the license. Versions up to 1.9.3 stay under MIT.
- The CHANGELOG is written in English in the Keep a Changelog format, with dates in ISO format and links to compare each version.
- The site footer says "Maintained by Vinícius Coimbra and contributors", and the contributors link opens the list on GitHub. The maintainers page names the lead maintainer.

## [1.9.3] - 2026-11-18

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- `@refy-design/a2ui` 0.2.0 with React Native: `@refy-design/a2ui/native` draws the same agent JSON with the same 12 pieces on `@refy-design/mobile`, using the theme of the app's `RefyProvider`. The `openUrl` function opens through `Linking`, and surface errors (refused function, link the system cannot open, invalid expression) reach the `onError` of `A2uiNativeSurface`.

### Changed

- In `@refy-design/a2ui`, `@a2ui/react`, `react-dom`, `@refy-design/web`, `@refy-design/mobile` and `react-native` become optional peers: each app installs only its platform's. On the web, install `@a2ui/react@0.15.0` alongside.

## [1.9.2] - 2026-11-18

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Changed

- The site downloads only what each page uses: GSAP stays in the home page scroll scenes and arrives after the first paint, documentation text arrives per page and per family, and the source tokens JSON left the first load. The home page in Portuguese downloads 233 KB of gzipped JavaScript instead of 287 KB, and a component page 330 KB instead of 462 KB. The look and the published packages do not change.

## [1.9.1] - 2026-11-15

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Fixed

- 1.9.0 was not published to npm; everything in it is in 1.9.1.

## [1.9.0] - 2026-11-15

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- New package `@refy-design/a2ui` 0.1.0: Refy components as an [A2UI](https://a2ui.org) 1.0 catalog, with id `https://refy.design/a2ui/v1` and 12 components (Text, Image, Row, Column, List, Card, Divider, Button, TextField, CheckBox, ChoicePicker, Slider). An agent sends the messages; the React app draws them with Refy's components and theme. Web only in this version: there is no React Native bridge yet.
- `@refy-design/a2ui/definition` has the catalog without React or the DOM, so the app's server can validate the agent's response with the same rules as the renderer. A component outside the catalog is rejected with `A2uiValidationError`.
- The release attaches the `@refy-design/a2ui` package and publishes it to npm when its version is not there yet.
- `node scripts/docs-sync.mjs --check` checks the README, docs, plugins, AI catalog, server.json and the site in pt, en and es against numbers and versions computed from the code (families, MCP tools and resources, D3 types, snippets, templates, languages) and rejects promises about the future for what already exists. It runs in check, in CI and in the promotion; in the tree the promotion exports, which has no git, it checks only the facts and ignores `test-results*` and `playwright-report*`.

### Fixed

- README: 524 compiled snippets, not 523.
- `docs/MCP.md`: the `version` example is the previous version the remote server loads; it said 1.2.0.
- REFY_SITE.md, THEMING.md and DESIGN.md: 122 families; they said 117 and 113.
- For AI, in pt, en and es: the MCP resource list includes `refy://theme-probe`.
- PLAYGROUND_CATALOGS.md: Charts has 24 types, not 24 families.

## [1.8.0] - 2026-11-13

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- Each family in the AI catalog carries `mobile`: `igual`, `com-divergencia` or `so-web`, generated from `src/catalog/native-parity.json`. Today the counts are 12, 92 and 18. `refy-agent component` and the MCP `refy_component` return the field.
- `docs/INTERACTION_COVERAGE.md` lists the families with a click, keyboard or typing test: 21 of 122. The check refuses a drop in that number.
- After each release, a workflow renders Button, Input and Card straight from jsDelivr, without a bundler, and checks the theme and the console.

### Changed

- GOVERNANCE.md and CONTRIBUTING.md describe only the checks the promotion runs, and a test compares that list with the script.

## [1.7.0] - 2026-11-12

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- Each family in the AI catalog carries `maturity`, one of the four QUALITY.md states (`nao-avaliado`, `experimental`, `estavel`, `depreciado`), read from `src/catalog/maturity.json`. Today all 122 families are `nao-avaliado`. `refy-agent catalog`, `refy-agent component` and the MCP `refy_component` return the field (#16).
- The check refuses a promoted family without the evidence its state requires, with an unknown state, an extra field or a name outside the catalog.

## [1.6.2] - 2026-11-12

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Fixed

- The site catalog shows each component's description, and the menu search finds a component by its description (#14).
- `AvatarGroup` announces the group in the page language, and the "+N" without a button is read by screen readers (#15).
- **Behavior change:** a screen without `LocaleProvider` now reads the `AvatarGroup` group in English ("3 people"), like every other message. Anyone passing a full messages object gets the new `avatarGroup.people` key.

## [1.6.1] - 2026-11-12

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Fixed

- 1.6.0 never reached npm: a repository test failed in the public CI, which runs in a container where git refuses the checkout. The test now reads the folder when git does not answer. The package is the same as 1.6.0, with the fixes for issues #6 to #13.

## [1.6.0] - 2026-11-12

Fixes for issues #6 to #13, opened by @iosbilario. Thank you.

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; web only: `Command.search`.

### Added

- `Command` accepts `search(items, query)`: whoever uses the palette decides which items show and in what order. Without the prop, search works as before ([#7](https://github.com/viniciuscoimbra/refy-design/issues/7)).

### Fixed

- Search on the site, in the Playground and in `refy-agent catalog` finds Portuguese and Spanish terms: "tabela" brings Table, "botao" brings Button and "senha" brings Input ([#7](https://github.com/viniciuscoimbra/refy-design/issues/7)).
- The home page downloads 274 KB of compressed JavaScript instead of 436 KB. Component docs and examples download when a page needs them or when the browser is idle, and never with data saver on ([#6](https://github.com/viniciuscoimbra/refy-design/issues/6)).
- On mobile, the hero title, text and buttons show in the first frame instead of appearing after about 2 seconds ([#9](https://github.com/viniciuscoimbra/refy-design/issues/9)).
- The theme editor warns in the field itself when the main color loses contrast with the text, and offers black text ([#8](https://github.com/viniciuscoimbra/refy-design/issues/8)).
- The theme validator no longer rounds the contrast ratio before comparing it with the minimum, and shows the ratio rounded down ([#8](https://github.com/viniciuscoimbra/refy-design/issues/8)).
- The theme picked on the home page also applies in the Playground, and the other way around ([#10](https://github.com/viniciuscoimbra/refy-design/issues/10)).
- `AvatarGroup` announces each person's name to screen readers, with or without a photo ([#10](https://github.com/viniciuscoimbra/refy-design/issues/10)).
- The /contribuir page, the CLI, the skills and the issue template now say `npx -p @refy-design/web refy contribute`, which does not download a third-party `refy` package ([#11](https://github.com/viniciuscoimbra/refy-design/issues/11)).
- The `gap` label, used by the "Falta no Refy" template, now exists in the repository ([#12](https://github.com/viniciuscoimbra/refy-design/issues/12)).
- CONTRIBUTING.md opens with the path to propose a component: the questions to ask first, the "Falta no Refy" issue, the `refy-extensions/` folder and the safe command ([#13](https://github.com/viniciuscoimbra/refy-design/issues/13)).

## [1.5.2] - 2026-11-12

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- `refy-local` plugin in the same marketplace: runs `refy-mcp` on your machine with `npx` (`@refy-design/web@1.5.2`) and brings `refy-tela`, `refy-tema-de-site` and `refy-reproduzir-tela`, which uses `refy_compare`.

### Changed

- The `refy` plugin connects the remote server `https://refy.design/mcp` instead of running `refy-mcp` with `npx`. The Claude plugin directory only accepts servers that run on the user's machine from verified organizations. With nothing to install, the plugin brings `refy-tela` and `refy-tema-de-site`.

### Removed

- The `refy` plugin no longer brings `refy-reproduzir-tela`, checking by `files` or the project's Playwright in `refy_theme_extract`, which need the server on your machine. To keep them, install `refy-local@refy` instead of `refy@refy`.

## [1.5.1] - 2026-11-11

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- `PRIVACY.md`: what the package, the plugin and the local and remote MCP servers read, send and keep (nothing is kept).
- `server.json` describes the remote server for the official MCP server registry.

### Changed

- The plugin pins the exact package version (`@refy-design/web@1.5.1`) instead of `^1.5.0`. The Claude and OpenAI plugin directories refuse `npx` with a version range; each release bumps the plugin with the package.
- The plugin README says what it runs and what it sends, with privacy and support. The Codex manifest gets an icon, privacy, terms and support.

## [1.5.0] - 2026-11-11

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- `Refy search <need>`: the same search as `refy_search` on the command line, in Portuguese, English or Spanish.

### Changed

- `Refy catalog` answers the need as well as the name: `catalog tabela` and `catalog login` used to come back empty and now bring Table and GoogleButton first. An exact family name or API member still answers through the literal match.
- Search (`refy_search` and `Refy catalog`) no longer ranks a family that mentions the term only to rule it out ("no nested submenus", "instead of hiding the table"), gives weight to the family name and reads "data table" and "tabela de dados" as table.
- Each component ships only its own built-in text. Before, Tabs, Pagination, Callout, Table and 65 others shipped the English text of every component: the median gzip JS per family drops from 6.5 KB to 1.8 KB. `LocaleProvider` still brings all three languages.
- `tokens.css` declares once what is the same in the light, dark and editorial modes: from 98 KB to 54 KB (8.0 KB to 6.8 KB gzip), with the same computed values.

### Fixed

- `Modal`: footer actions wrap when they don't fit side by side, instead of being cut off in a phone-width dialog.
- The README said 118 families, six MCP tools and React Native "coming soon". There are 122 families, eight tools, and `@refy-design/mobile` is on npm.

## [1.4.0] - 2026-11-10

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; web only: `PlanCard.ctaPosition` and `PlanCard.description`.

### Changed

- **Behavior change:** a `ThemeProvider` inside another inherits what the outer scope computed and applies only its own theme. It paints no background and does not change font, size, line height or word breaking. With a `mode` different from its parent, it applies that mode's roles and text color, and reapplies the outer themes in the new mode. Before, every nested provider went back to the whole foundation: it became a box with `--bg`, reset text to the theme size and erased what the outer scope had overridden. A derived token (`--field-radius: var(--control-radius)`) resolves with the nested token; if the outer theme fixed the derived token with a value, that value still applies. To keep the old behavior in a showcase, a preview of another theme or a whole identity switch, pass `isolate`.
- **Behavior change:** the Refy scope uses `overflow-wrap: normal`; it used to be `anywhere`, which broke words between letters in a narrow bar. To go back, set `--scope-overflow-wrap: anywhere` in the theme.
- **Behavior change:** in `Hero`, the bottom value of `--hero-title-margin` now applies and `--hero-align` also applies below 720 px. A theme that declared the margin without meaning the bottom one uses `calc(var(--hero-title-descender, 0.12em) * -1)` as the third value, like the bundled themes.
- `--site-footer-columns` is now the whole grid template of `SiteFooter`; the column count the component used to write became `--site-footer-column-count`.
- `refy check` accepts a hook or theme token declared in the screen CSS with `var(--token)`, in any selector, media query or pseudo-class. With a literal value, it is still an error.
- `refy check` gives one `unverified-token` warning per token, with the number of uses, and treats what the project theme declares as verified (`--theme <file>` or `theme.json` at the root). `refy_validate` accepts `theme`.
- The Cobalto and Terracota themes declare the light primary color in `modes.light`, with no change in appearance.

### Added

- `isolate` in `ThemeProvider`.
- `refy check` warns `class-override` when a class passed to a Refy component changes color, background, border, radius, shadow or font, and suggests the family's hook. The catalog carries the hooks each family's CSS reads.
- `refy_theme_validate` warns `token-shadowed-by-mode` when the same token is in `tokens` and in a mode. `docs/THEMING.md` explains precedence, nested scopes and derived themes.
- Measure hooks: `--chip-padding-inline`, `--chip-gap`, `--chip-icon-size`, `--badge-height`, `--badge-padding-inline`, `--badge-radius`, `--bubble-padding`, `--bubble-max-width`, `--bubble-radius`, `--bubble-tail-radius`, `--bubble-end-border-width`, `--icon-button-icon-md`, `--icon-button-icon-lg`, `--switch-thumb-inset`, `--switch-track-off`, `--input-prefix-color`, `--field-font-family`, `--hero-lead-leading`.
- `Button`: border per variant (`--button-primary-border-width`, `--button-secondary-border-width`, `--button-ghost-border-width`, `--button-danger-border-width`) and `--button-white-space`.
- `PlanCard`: `description`, `ctaPosition` and `--plan-card-tag-inset-inline`. `SiteFooter`: `--site-footer-heading-weight` and `--site-footer-link-gap`.

### Fixed

- The `Switch` thumb travels what is left of the width, thumb and inset; it used to travel a fixed 16 px.

## [1.3.4] - 2026-11-10

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Fixed

- 1.3.3 stayed in the repository without a tag or release, because GitHub refused to create the tag through the API. The release now creates the annotated tag with git and, if that is refused, publishes with a lightweight tag, and 1.3.4 takes the content of 1.3.1 through 1.3.3 to npm.

## [1.3.3] - 2026-11-10

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Fixed

- 1.3.2 stayed in the repository without a tag or release: the tag the release creates is now annotated by the maintainer and checked by the commit it points to, and 1.3.3 takes the content of 1.3.1 and 1.3.2 to npm.

## [1.3.2] - 2026-11-10

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- Each component's doc says since which version the family and each property exist, and marks a deprecated property with its replacement. The history comes from the release tags (`src/catalog/versions.json`), and the check refuses to remove a family or property within the same major version.

### Fixed

- 1.3.1 stayed in the GitHub release only and did not reach npm. 1.3.2 brings its content to npm.

## [1.3.1] - 2026-11-10

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; web only: `ChipGroup`.

### Added

- `ChipGroup`: label, arrow keys, Home and End, and a single focus stop for single- or multi-choice Chips. A Chip with `selectionMode="radio"` outside the group warns in development.
- The MCP server reports the version npm installs today (`publishedVersion`) and warns when the docs it read belong to another one. Tools accept `version` to read the API of an earlier version and declare `annotations` (read-only).
- `refy check` flags deprecated props (`deprecated-prop`) with the replacement, and every literal color, font, radius or shadow finding carries a `suggestion` with the token or component to use.

### Changed

- `Range` and `Slider` labels use the theme's field label, same as `Input`.
- README and `docs/THEMING.md` explain that esbuild pulls the whole stylesheet through the package root and show the direct per-component import.

### Fixed

- The value suffix in `ContentCard` wraps as a whole when it doesn't fit, without breaking the number.

## [1.3.0] - 2026-11-09

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; web only: `BrandLogo.height` and `SiteFooter.externalIcon`.

### Added

- Refy plugin for Claude Code, the Claude app, Cowork and Codex, installed from the repository (`/plugin marketplace add viniciuscoimbra/refy-design`, `codex plugin marketplace add viniciuscoimbra/refy-design`), with the `refy-tela`, `refy-tema-de-site` and `refy-reproduzir-tela` shortcuts. `refy.mcpb` extension for Claude Desktop chat in the release.
- `refy_theme_extract`: light and dark theme from a site's colors, fonts and radii, with the reason for each choice and AA contrast checked. The `refy://theme-probe` probe reads sites built by JavaScript in the agent's browser. The look of buttons, cards, fields and badges becomes tokens, and what Refy doesn't take comes back as a gap with the extension route.
- `refy_compare`: compares the capture of the original with the Refy screen and shows where they differ.

### Security

- `refy_theme_extract` with `url` only talks to public addresses: it checks the IP the name points to, every redirect and every request the page makes in the browser, and connects to the checked IP.

## [1.2.0] - 2026-11-09

Mobile: `@refy-design/mobile` does not follow and stays at 1.1.0; no new family or property.

### Added

- MCP server in the `@refy-design/web` package (`npx --no-install refy-mcp`). The agent finds the family from a need written in Portuguese, English or Spanish, reads the API, checks the code against the component contract and generates a light and dark theme with AA contrast from one color. Setup in `docs/MCP.md`.

## [1.1.0] - 2026-11-07

Mobile: debuts in this version, with `@refy-design/mobile` 1.1.0.

### Added

- New package `@refy-design/mobile`: the Refy components in React Native, with the same props contract as the web (`npx expo install @refy-design/mobile react-native-svg`).

## [1.0.0] - 2026-11-07

First public version.

### Added

- 118 React and TypeScript component families in atoms, molecules and organisms, with API, examples and keyboard documented.
- Theme as a file: one JSON sets color, font, shape, spacing and motion. Refy, Fluido, Terracota and Cobalto themes included.
- Kit for coding agents (`refy-agent catalog`, `component`, `inspect`, `check`) installed with the package.
- Package `@refy-design/web` on npm (`npm install @refy-design/web`), with the `.tgz` also attached to the `v1.0.0` release.
- [refy.design](https://refy.design) site with static pages per route, sitemap, `llms.txt` and `llms-full.txt`.
- Browser tests on Chromium, Firefox and WebKit in the public CI, and publishing runs a secret scan over the code and the package.
- Code of conduct, governance and maintainers published.

### Deprecated

- `ContentCard` (and its old name `PropertyCard`): `address`, `price` and `priceSuffix` still work and may be removed from 2.0.0 on. Use `subtitle`, `value` and `valueSuffix`.

[Unreleased]: https://github.com/viniciuscoimbra/refy-design/compare/v1.17.0...HEAD
[1.17.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.16.0...v1.17.0
[1.16.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.15.1...v1.16.0
[1.15.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.15.0...v1.15.1
[1.15.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.14.1...v1.15.0
[1.14.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.14.0...v1.14.1
[1.14.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.13.0...v1.14.0
[1.13.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.12.0...v1.13.0
[1.12.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.11.0...v1.12.0
[1.11.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.10.0...v1.11.0
[1.10.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.5...v1.10.0
[1.9.5]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.4...v1.9.5
[1.9.4]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.3...v1.9.4
[1.9.3]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.2...v1.9.3
[1.9.2]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.1...v1.9.2
[1.9.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.0...v1.9.1
[1.9.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.6.2...v1.7.0
[1.6.2]: https://github.com/viniciuscoimbra/refy-design/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.5.2...v1.6.0
[1.5.2]: https://github.com/viniciuscoimbra/refy-design/compare/v1.5.1...v1.5.2
[1.5.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.3.4...v1.4.0
[1.3.4]: https://github.com/viniciuscoimbra/refy-design/compare/v1.3.1...v1.3.4
[1.3.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/viniciuscoimbra/refy-design/releases/tag/v1.0.0
