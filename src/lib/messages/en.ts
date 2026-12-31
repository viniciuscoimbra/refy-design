// Textos prontos dos componentes. Toda chave existe nas três línguas; o tipo sai de en.ts.
// Cada componente é um export próprio: quem importa um componente leva só o texto dele, e não o
// dicionário de todos (eram 16 KB em cada tela que usava qualquer texto pronto).
export const activityTimeline = {
  title: "Activity",
  emptyTitle: "No activity yet",
  emptyMessage: "Activity will show up here as it happens.",
  loadError: "Could not load the history",
  retry: "Try again",
  label: "Activity history",
};
export const alertDialog = {
  confirm: "Confirm",
  cancel: "Cancel",
};
export const appShell = {
  openNavigation: "Open navigation",
  navigation: "Navigation",
  skipToContent: "Skip to content",
};
export const approvalWorkbench = {
  label: "Review items",
  notStarted: "Not started",
  inProgress: "In review",
  complete: "Done",
  approved: "Approved",
  rejected: "Rejected",
  summary: (done: number, total: number) => `${done} of ${total} done`,
  progress: (done: number, total: number) => `Review progress: ${done} of ${total} items done`,
};
export const avatarGroup = {
  more: (n: number) => `${n} more ${n === 1 ? "person" : "people"}`,
  people: (n: number) => `${n} people`,
};
export const billingCard = {
  nextCharge: "Next charge",
};
export const breadcrumb = {
  label: "Breadcrumb",
  home: "Home",
  showHidden: "Show hidden path",
  hiddenLevels: (n: number) => `Show ${n} hidden ${n === 1 ? "level" : "levels"}`,
  hiddenMenu: "Hidden trail levels",
};
export const calendar = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
};
export const callout = {
  dismiss: "Dismiss notice",
};
export const carousel = {
  label: "Featured content",
  slide: (n: number, total: number, label: string) => `${n} of ${total}: ${label}`,
  empty: "No content available.",
  previous: "Previous item",
  next: "Next item",
  position: (n: number, total: number) => `${n} of ${total}`,
};
export const charts = {
  keyboardHelp: "Use the arrows to explore points, Home and End for start and end. The data is also available as a table.",
  noData: "No data for this period.",
  selectSeries: "Select a series in the legend.",
  reference: "Reference",
  values: "Values",
  legend: (title: string) => `Legend for ${title}`,
  series: (n: number) => `Series ${n}`,
  viewData: (title: string) => `View data for ${title}`,
  dataOf: (title: string) => `Data for ${title}`,
};
export const codeBlock = {
  copy: "Copy code",
  copied: "Copied",
  reveal: "Reveal value",
  hide: "Hide value",
};
export const combobox = {
  empty: "No results",
  placeholder: "Search…",
  clear: "Clear",
};
export const command = {
  placeholder: "Search commands…",
  empty: "No results",
  label: "Command palette",
  results: "Results",
};
export const common = {
  close: "Close",
  panel: "Panel",
};
export const drawer = {
  height: "Sheet height",
  peek: "small",
  medium: "medium",
  large: "large",
  /** Altura em fração da tela; {percent} vira o número. */
  percent: "{percent}% of the screen",
};
export const contextMenu = {
  label: "Context menu",
};
export const colorField = {
  hex: "in hexadecimal",
  invalid: "Use a hexadecimal color such as #2163AD.",
  hue: "Hue",
  saturation: "Saturation",
  lightness: "Lightness",
  presets: "Theme colors",
  picker: (label: string) => `${label}: color picker`,
  open: (label: string, hex: string) => `${label}: ${hex}. Open the color picker`,
};
export const coverflow = {
  label: "Browse content",
  empty: "No content available.",
  pause: "Pause automatic advance",
};
export const d3Chart = {
  cyclicSankey: "Sankey does not accept cycles in links.",
  cannotRender: "These data cannot be drawn.",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  previous: "Previous",
  next: "Next",
  resetView: "Reset view",
  brushHint: "Drag to select a range",
  visibleRange: "Visible range",
  clearRange: "Clear range",
  keyboardHelp: "Use arrows, Home and End to explore. Enter or Space select; Escape clears. Data is available in the table.",
  reactivate: "Turn a series back on in the legend to see its data.",
  nothingToDraw: "No data to draw.",
  navigate: (title: string) => `Navigate ${title}`,
  rangeOf: (title: string) => `Range of ${title}`,
  frequency: "Frequency",
  region: (n: number) => `Region ${n}`,
  value: "Value",
  series: "Series",
  size: "Size",
  level: "Level",
  minimum: "Minimum",
  median: "Median",
  maximum: "Maximum",
  outliers: "Outliers",
  none: "None",
  open: "Open",
  close: "Close",
  low: "Low",
  high: "High",
  percent: "Percent",
  flow: "Flow",
  connections: "Connections",
  item: "Item",
  data: "Data",
};
export const datePicker = {
  calendar: (label: string) => `Calendar: ${label}`,
  clear: "Clear date",
  choose: "Choose date",
};
export const deviceFrame = {
  page: "Page",
};
export const fabMenu = {
  open: "Open actions",
  close: "Close actions",
};
export const fileUpload = {
  label: "Add files",
  hint: "Drag files here or choose them from your device.",
  notAdded: "File not added",
  sent: "Uploaded",
  done: "Upload complete.",
  tooLarge: (name: string, limit: string) => `${name} is over the ${limit} MB limit.`,
  tooMany: (limit: number) => `You can add up to ${limit} ${limit === 1 ? "file" : "files"}.`,
  uploadOf: (name: string) => `Upload of ${name}`,
  remove: (name: string) => `Remove ${name}`,
  sending: (n: number) => `Uploading ${n} ${n === 1 ? "file" : "files"}.`,
  sendingProgress: (n: number, percent: number) => `Uploading ${n} ${n === 1 ? "file" : "files"}: ${percent}%.`,
  selected: (n: number) => `${n} ${n === 1 ? "file" : "files"} selected.`,
  fileType: "FILE",
  choose: (multiple: boolean): string => (multiple ? "Choose files" : "Choose file"),
  selectedList: "Selected files",
};
export const geoAreaPicker = {
  mapLabel: "Search area map",
  label: "Search area selection",
  mapError: "Could not update the map",
  mapUnavailable: "Map unavailable",
  mapFallback: "You can finish the whole selection with the lists beside it.",
  mainArea: "main area",
  nearbyIncluded: "Nearby neighborhoods included",
  addReached: "Add a neighborhood in range…",
  explanation: "The radius only suggests neighbors. Only the neighborhoods in “In your search” count for the ranking.",
  inSearch: "In your search",
  inSearchHint: "The search only considers the selected areas.",
  includedLabel: "Included neighborhoods",
  mainNeighborhood: "Main neighborhood",
  main: "Main",
  included: "Included",
  outside: "Outside the search",
  outsideHint: "In range, but not used for the ranking.",
  excludedLabel: "Excluded neighborhoods",
  allIncluded: "Every neighborhood in range is in the search.",
  none: "no neighborhood",
  surroundings: (area: string) => `Around ${area}`,
  inRadius: (n: number) => `${n} ${n === 1 ? "neighborhood" : "neighborhoods"} in the current radius`,
  distance: (km: string) => `${km} km from the main neighborhood`,
  isMain: (name: string) => `${name} is the main neighborhood`,
  removeFrom: (name: string) => `Included: ${name}. Remove from the search`,
  addTo: (name: string) => `Include ${name} in the search`,
  summary: (areas: string, left: number) => `Searching in ${areas}; ${left} left out.`,
  include: "Include",
};
export const guidedTour = {
  close: "Close tour",
  back: "Back",
  finish: "Finish",
  next: "Next",
  position: (n: number, total: number) => `${n} of ${total}`,
  step: (n: number, total: number) => `Step ${n} of ${total}`,
};
export const helpField = {
  help: (label: string) => `Help: ${label}`,
  learnMore: "Learn more",
};
export const helpMenu = {
  label: "Help",
  docs: "Documentation",
  shortcuts: "Keyboard shortcuts",
  support: "Contact support",
};
export const intentComposer = {
  label: "Tell us what you are looking for",
  placeholder: "E.g. organize a collection of references and documents to share with my team…",
  submit: "Continue",
  error: "We could not understand part of the request. Adjust the text and try again.",
  composer: "Request composer",
  needContext: "We need a bit more context",
  examples: "Request examples",
  examplesShort: "Examples",
  tryThis: "Common requests:",
  voice: "Describe by voice",
  organizing: "Organizing what you told us",
  organizingHint: "We are turning the text into criteria you can review.",
  selectGroup: (group: string) => `Select ${group}…`,
  initialFilters: "Initial filters",
  understood: "Here is what I understood",
  reviewDetails: "Review details",
  understanding: "Understanding…",
  editRequest: "Edit request",
  processing: "Processing the request",
};
export const kanbanBoard = {
  label: "Kanban board",
  unavailable: "Stage unavailable.",
  notAllowed: "Move not allowed from this stage.",
  staleCancel: "Move cancelled: the card changed outside this gesture.",
  cancelled: "Move cancelled.",
  picked: "Card picked. Use the arrows to choose the stage, Enter to drop and Escape to cancel.",
  instructions: "Drag by the handle. With the keyboard, press Enter to pick up, ← → to choose the stage and Enter to drop. Escape cancels.",
  stageActions: "Stage actions",
  addCard: "Add card",
  dragTitle: "Drag card; Enter lets you move it with the keyboard",
  cardActions: "Card actions",
  openDetails: "Open details",
  moveFirst: "Move to the start of this stage",
  moveLast: "Move to the end of this stage",
  emptyFilter: "No card for this filter.",
  emptyStage: "No card in this stage.",
  noDescription: "No description.",
  card: "Card",
  chosenStage: "the chosen stage",
  thisStage: "this stage",
  stage: "stage",
  wipReached: (limit: number) => `WIP limit of ${limit} reached.`,
  moved: (card: string, stage: string) => `${card} moved to ${stage}.`,
  dropTo: (stage: string) => `Drop to move to ${stage}.`,
  target: (stage: string) => `Target: ${stage}. Press Enter to confirm.`,
  count: (n: number, limit?: number) => `${n} cards${limit === undefined ? "" : `, WIP limit ${limit}`}`,
  stageActionsOf: (stage: string) => `Actions for stage ${stage}`,
  addCardTo: (stage: string) => `Add card to ${stage}`,
  drag: (card: string) => `Drag ${card}`,
  moveTo: "Move to",
  actionsOf: (card: string) => `Actions for ${card}`,
};
export const matrix2x2 = {
  xLabel: "Effort →",
  yLabel: "Impact →",
  high: "High priority",
  low: "Low priority",
  aria: (y: string, x: string, n: number) => `Matrix of ${y} by ${x}: ${n} items`,
};
export const menu = {
  label: "Actions",
};
export const menubar = {
  label: "Menu bar",
};
export const message = {
  from: (author: string) => `Message from ${author}`,
};
export const messageScroller = {
  label: "Message history",
  latest: "Jump to recent messages",
};
export const modal = {
  label: "Modal window",
};
export const multiselect = {
  empty: "No options",
  placeholder: "Add…",
  close: "Close options",
  open: "Open options",
  remove: (label: string) => `Remove ${label}`,
  hidden: (n: number) => `${n} more options selected. Open options`,
};
export const navigationMenu = {
  label: "Main navigation",
};
export const notificationBell = {
  title: "Notifications",
  empty: "No notifications",
  markAll: "Mark all as read",
  unread: (n: number) => `Notifications: ${n} unread`,
};
export const oauthButton = {
  continueWith: (provider: string) => `Continue with ${provider}`,
};
export const otp = {
  label: "Verification code",
  digit: (i: number, n: number) => `Digit ${i} of ${n}`,
};
export const pagination = {
  label: "Pagination",
  prev: "Previous page",
  next: "Next page",
  page: (p: number) => `Page ${p}`,
};
export const phoneInput = {
  country: "Country and calling code",
};
export const planCard = {
  current: "Current plan",
  recommended: "Recommended",
};
export const postalCodeInput = {
  invalid: "Enter a postal code with 8 digits.",
  searching: "Looking up the address.",
  notFound: "Postal code not found. Check the digits and try again.",
  failed: "Could not look up the postal code. Try again.",
  loading: "Searching",
  search: "Look up",
  found: (city: string, state: string) => `Address found in ${city}, ${state}.`,
};
export const propertyActionGroup = {
  reject: "Discard",
  save: "Save",
  visit: "Select",
  unavailable: "Actions for this item are unavailable.",
  idle: "Choose what to do with this item.",
  group: "Decisions about the item",
  processing: (action: string) => `${action}: processing…`,
  completed: (action: string) => `${action}: done.`,
};
export const propertyCard = {
  badges: "Content highlights",
  compatShort: "match",
  compatibility: "match",
  compatAria: (n: number) => `Match score: ${n}%`,
};
export const propertyMedia = {
  label: "Media gallery",
  carousel: "carousel",
  loading: "Loading photo",
  unavailable: "Photo unavailable",
  error: "This image could not be loaded.",
  prev: "Previous photo",
  next: "Next photo",
  choose: "Choose photo",
  retry: "Try again",
  show: (i: number, n: number) => `Show photo ${i} of ${n}`,
  position: (i: number, n: number) => `Photo ${i} of ${n}`,
};
export const questionnaire = {
  empty: "No question available.",
  sent: "Answers sent.",
  review: "Review answers",
  required: "Answer to continue.",
  progress: "Questionnaire progress",
  back: "Back",
  submit: "Send answers",
  next: "Continue",
  step: (i: number, n: number) => `Question ${i} of ${n}`,
};
export const range = {
  value: "value",
  min: "minimum",
  max: "maximum",
};
export const resizable = {
  label: "Size of the first panel",
  place: "Tap where the divider should go.",
};
export const settingsSubnav = {
  label: "Settings",
};
export const sidebar = {
  expand: "Expand menu",
  collapse: "Collapse menu",
  switchWorkspace: "Switch workspace",
  currentWorkspace: "Current workspace",
  navigation: "Main",
  account: (name: string) => `${name}'s account`,
};
export const spinner = {
  loading: "Loading",
};
export const splitButton = {
  loading: "Processing…",
  more: "More options",
};
export const stat = {
  up: " (trending up)",
  down: " (trending down)",
};
export const swipeDeck = {
  title: "Review content",
  doneTitle: "All items reviewed",
  doneMessage: "You reached the end of the queue. Start over to try the decisions again.",
  restart: "Restart queue",
  queue: "Review queue",
  photosHint: "Photos: use the arrows on the image.",
  gestureHint: "Decisions: drag the card left (discard) or right (select), or use the buttons below.",
  buttonsHint: "Decisions: use the buttons below.",
  recording: "Recording decision…",
  keyboardHint: "With the card focused: ← discards, → selects. To save, use the Save button.",
  keyboardHintNoSave: "With the card focused: ← discards, → selects.",
  rejected: "Discarded",
  saved: "Saved",
  selected: "Selected",
  remaining: (n: number) => `${n} after this one`,
  item: (i: number, n: number) => `Item ${i} of ${n}`,
  decision: (action: string, i: number, n: number) => `${action}: item ${i} of ${n}.`,
};
export const table = {
  search: "Search…",
  of: "of",
  filters: "Filters",
  clear: "Clear",
  clearFilters: "Clear filters",
  noMatch: "Nothing matches the current filters.",
  empty: "Nothing here yet.",
  perPage: "Per page",
  perPageLabel: "Rows per page",
  filterBy: (label: string) => `Filter by ${label}`,
  selectAll: "Select all rows",
  scrollRegion: "Table, scrolls sideways",
  selectRow: (label: string) => `Select ${label}`,
};
export const tableOfContents = {
  label: "On this page",
};
export const tabs = {
  completeAria: "Status: complete",
  attentionAria: "Status: needs attention",
  complete: "Complete",
  attention: "Needs attention",
};
export const timeline = {
  empty: "Add the key milestones of this journey.",
  emptyTitle: "No milestones yet",
  label: "Journey milestones",
  scroll: "Milestones, scroll to see the sequence",
  completed: "Done",
  current: "In progress",
  planned: "Planned",
};
export const topbar = {
  search: "Search projects, people, files…",
  viewMode: "View mode",
};
export const trace = {
  label: "Run steps",
  pending: "Waiting",
  running: "Running",
  complete: "Done",
  error: "Error",
};
export const usageMeter = {
  of: "of",
};
export const userMenu = {
  profile: "Profile",
  settings: "Settings",
  logout: "Sign out",
  account: (name: string) => `${name}'s account`,
};
export const visitSchedulePicker = {
  label: "Choose availability for a visit",
  chooseDays: "Choose the days",
  chooseDaysHint: "Click more than one date to build your options.",
  selectedDays: "Selected days",
  selectedDaysHint: "Switch the day to set different times.",
  editingDay: "Day being edited",
  times: "Available times",
  timesHint: "From 8 a.m. to 7 p.m., in 30-minute slots.",
  summary: "Your availability",
  summaryHint: "Select the time ranges available for booking.",
  pickTimes: "Choose the times",
  days: (n: number) => `${n} day${n === 1 ? "" : "s"}`,
  slots: (n: number) => `${n} time${n === 1 ? "" : "s"}`,
  timezone: (tz: string) => tz,
  timesOf: (date: string) => `Times on ${date}`,
  withTime: (n: number) => `${n} with times`,
  shownIn: (tz: string) => `Times shown in ${tz}.`,
  removeDay: "Remove this day",
};
export const voiceRecorder = {
  error: "Check the browser permission or continue with the keyboard.",
  errorTitle: "We could not access the microphone",
  retry: "Try again",
  useDictation: "Use dictation",
  fallbackTitle: "Use your phone's dictation",
  gotIt: "Got it",
  fallbackHint: "Tap the microphone on the keyboard. The text shows up in the field and stays editable before you send it.",
  start: "Start voice recording",
  prefer: "Rather speak?",
  preferHint: "Say it your way. You review the text before continuing.",
  panel: "Voice recording",
  listening: "Listening to you",
  paused: "Recording paused",
  listeningHint: "Speak normally. The text appears as you talk.",
  pausedHint: "Resume when you are ready.",
  micPaused: "Microphone paused",
  cancel: "Cancel",
  pause: "Pause recording",
  resume: "Resume recording",
  finish: "Done",
  recording: "Recording audio",
  discard: "Discard recording",
  send: "Send recording",
  level: (n: number) => `Microphone level: ${n}%`,
};
export const wizardStepper = {
  label: "Progress",
  back: "Back to previous step",
  step: "Step",
  complete: "done",
  current: "current step",
  notStarted: "not started",
  position: (label: string, i: number, n: number) => `${label}: step ${i} of ${n}`,
  count: (i: number, n: number): string => `Step ${i} of ${n}`,
  unavailable: "unavailable",
  next: (label: string): string => `Next: ${label}`,
  last: "Last step",
  allSteps: "All steps",
};
export const workspaceSwitcher = {
  search: "Search workspace",
  searchPlaceholder: "Search workspace…",
  list: "Workspaces",
  empty: "No workspace",
  current: (name: string) => `Current workspace: ${name}. Switch workspace`,
};

export const rating = {
  value: (value: string, max: number) => `${value} out of ${max}`,
  star: (n: number, max: number) => `${n} out of ${max} ${max === 1 ? "star" : "stars"}`,
  reviews: (n: number, formatted: string) => `${formatted} ${n === 1 ? "review" : "reviews"}`,
};
export const comparisonTable = {
  recommended: "Recommended",
  feature: "Feature",
  yes: "Yes",
  no: "No",
};
export const agenda = {
  label: "Agenda",
  empty: "Nothing scheduled.",
  allDay: "All day",
  nothing: "Nothing scheduled",
  range: (start: string, end: string) => `${start} to ${end}`,
};
export const entityCard = {
  rating: "Rating",
};
export const imageGallery = {
  open: (alt: string, n: number, total: number) => `Open photo ${n} of ${total}: ${alt}`,
  viewer: (label: string) => `${label}, enlarged photo`,
  counter: (n: number, total: number) => `${n} of ${total}`,
  previous: "Previous photo",
  next: "Next photo",
};
export const video = {
  play: (title: string) => `Play video: ${title}`,
};
export const audioPlayer = {
  speed: (rate: string) => `Speed ${rate}`,
  play: (title: string) => `Play ${title}`,
  pause: (title: string) => `Pause ${title}`,
  back: (s: number) => `Back ${s} seconds`,
  forward: (s: number) => `Forward ${s} seconds`,
  position: "Position",
  positionText: (time: string, total: string) => `${time} of ${total}`,
};
export const linkCard = {
  newTab: "(opens in a new tab)",
};
export const citation = {
  source: (n: number, title: string) => `Source ${n}: ${title}`,
  open: "Open source",
};
export const followUp = {
  label: "Suggestions",
};
export const numberInput = {
  decrement: (label: string) => `Decrease ${label}`,
  increment: (label: string) => `Increase ${label}`,
};
/** Plural forms of a word for Intl.PluralRules: "one" and "other" in English, "many" too in Portuguese and Spanish. */
type PluralForms = { zero?: string; one?: string; two?: string; few?: string; many?: string; other: string };
export const guestPicker = {
  label: "Guests",
  empty: "Add guests",
  done: "Done",
  panel: "Who's coming",
  categories: {
    adults: { label: "Adults", description: "Ages 13 or above" },
    children: { label: "Children", description: "Ages 2 to 12" },
    infants: { label: "Infants", description: "Under 2" },
    pets: { label: "Pets", description: "Dogs, cats and other small animals" },
  } as Record<"adults" | "children" | "infants" | "pets", { label: string; description: string }>,
  units: {
    adults: { one: "adult", other: "adults" },
    children: { one: "child", other: "children" },
    infants: { one: "infant", other: "infants" },
    pets: { one: "pet", other: "pets" },
    guests: { one: "guest", other: "guests" },
  } as Record<"adults" | "children" | "infants" | "pets" | "guests", PluralForms>,
  maxTotal: (guests: string) => `Up to ${guests}.`,
  adultAdded: "An adult was added: children, infants and pets come with an adult.",
};
export const weekCalendar = {
  label: "Week calendar",
  slots: "Time slots",
  today: "Today",
  now: (time: string) => `Now, ${time}`,
  event: (title: string, day: string, range: string) => `${title}, ${day}, ${range}`,
  locked: "locked",
  help: "Arrow keys move it, Shift and arrow keys change its end, Enter confirms, Escape cancels.",
  preview: (day: string, range: string) => `${day}, ${range}. Enter confirms, Escape cancels.`,
  moved: (title: string, day: string, range: string) => `${title} moved to ${day}, ${range}.`,
  cancelled: (title: string) => `Change to ${title} cancelled.`,
};
export const treeView = {
  loading: "Loading…",
  loadError: "Could not load",
};
export const floatingPanel = {
  arrange: (title: string) => `Move and resize ${title}`,
  move: "Move with the arrow keys",
  resize: "Resize with the arrow keys",
  topLeft: "Top left",
  topRight: "Top right",
  bottomLeft: "Bottom left",
  bottomRight: "Bottom right",
  center: "Center",
  larger: "Larger",
  smaller: "Smaller",
  minimize: (title: string) => `Minimize ${title}`,
  restore: (title: string) => `Restore ${title}`,
  close: (title: string) => `Close ${title}`,
  moveHint: "Arrow keys move the panel, with Shift farther. Enter finishes, Escape goes back.",
  resizeHint: "Arrow keys change the size, with Shift faster. Enter finishes, Escape goes back.",
  done: "Done",
  cancelled: "Back where it was",
};
export const jsonTreeView = {
  path: "Path",
  none: "Choose an item to see its path",
  root: "(root)",
  copy: "Copy path",
  copied: "Copied",
  copiedPath: (path: string) => `Path ${path} copied`,
  keys: (n: number) => (n === 1 ? "{1 key}" : `{${n} keys}`),
  items: (n: number) => (n === 1 ? "[1 item]" : `[${n} items]`),
};
export const ticket = {
  label: "Ticket",
  route: (from: string, to: string) => `From ${from} to ${to}`,
  status: { onTime: "On time", delayed: "Delayed", gateChanged: "Gate changed", boarding: "Boarding", cancelled: "Cancelled" } as Record<string, string>,
  changed: (was: string, now: string) => `was ${was}, now ${now}`,
  code: "Ticket code",
};

export const referenceRange = {
  status: {
    criticalLow: "Critical low",
    low: "Low",
    normal: "Normal",
    high: "High",
    criticalHigh: "Critical high",
  },
  range: (low: string, high: string, unit?: string) => `Normal: ${low} to ${high}${unit ? ` ${unit}` : ""}`,
  below: "below the start of the scale",
  above: "above the end of the scale",
  summary: (value: string, status: string, range: string) => `${value}, ${status}. ${range}`,
};
export const bulkActionBar = {
  label: "Bulk actions",
  selected: (n: number) => `${n} selected`,
  selectAll: (total: number) => `Select all ${total}`,
  clear: "Clear selection",
  more: "More actions",
};
export const timePicker = {
  timeZone: "Time zone",
  localTime: (time: string, place: string, local: string) => `${time} in ${place} = ${local} here`,
  nextDay: "(next day)",
  previousDay: "(previous day)",
};
export const masonry = {
  loadMore: "Load more",
  loading: "Loading…",
  added: (n: number) => `${n} ${n === 1 ? "item" : "items"} added`,
};
export const truncate = {
  more: "Show more",
  less: "Show less",
};
export const passwordInput = {
  show: "Show password",
  strength: (level: string) => `Password strength: ${level}`,
  weak: "weak",
  medium: "medium",
  strong: "strong",
  requirements: "Password requirements",
  met: "met",
  unmet: "not met",
  noted: "not checked here",
  rulesMet: (met: number, total: number) => `${met} of ${total} requirements met`,
  capsLock: "Caps Lock is on",
};
export const tagsInput = {
  list: "Added tags",
  remove: (tag: string) => `Remove ${tag}`,
  added: (tag: string) => `${tag} added`,
  removed: (tag: string) => `${tag} removed`,
  duplicate: (tag: string) => `${tag} is already in the list`,
  limit: (max: number) => `Limit of ${max} ${max === 1 ? "tag" : "tags"} reached`,
  suggestions: "Suggestions",
};
export const filterBar = {
  withValue: (label: string, value: string) => `${label}: ${value}`,
  moreFilters: "More filters",
  active: (n: number) => `${n} active`,
  clear: "Clear",
  clearAll: "Clear all",
  title: "Filters",
  showResults: (n: number, count: string) => `Show ${count} ${n === 1 ? "result" : "results"}`,
  showAll: "Show results",
};
export const reactions = {
  label: "Reactions",
  reaction: (name: string, n: number, count: string, reacted: boolean) => `${name} ${count} ${n === 1 ? "reaction" : "reactions"}${reacted ? ", you reacted" : ""}`,
  users: (names: string[], more: number) =>
    more > 0 ? `${names.join(", ")} and ${more} more` : names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] ?? ""),
  add: "Add reaction",
  picker: "Pick a reaction",
  more: (n: number) => `Show ${n} more ${n === 1 ? "reaction" : "reactions"}`,
};
export const emojiPicker = {
  label: "Emoji picker",
  search: "Search emoji",
  categories: "Emoji categories",
  category: {
    recent: "Recent",
    smileys: "Smileys",
    people: "People",
    animals: "Animals and nature",
    food: "Food and drink",
    activities: "Activities",
    travel: "Travel and places",
    objects: "Objects",
    symbols: "Symbols",
  } as Record<string, string>,
  results: (n: number) => (n === 0 ? "No emoji found" : `${n} emoji found`),
  resultsLabel: "Search results",
  skinTone: "Skin tone",
  tones: ["Default", "Light", "Medium-light", "Medium", "Medium-dark", "Dark"],
};
export const commentThread = {
  resolve: "Resolve",
  reopen: "Reopen",
  resolved: "Resolved",
  label: "Comments",
  reply: "Reply",
  edit: "Edit",
  delete: "Delete",
  save: "Save",
  cancel: "Cancel",
  send: "Comment",
  sendReply: "Reply",
  newComment: "Add a comment",
  replyTo: (name: string) => `Reply to ${name}`,
  editField: "Edit comment",
  edited: "edited",
  empty: "No comments yet",
  loading: "Loading comments",
  confirmTitle: "Delete this comment?",
  confirmText: "The comment will be removed for everyone. This cannot be undone.",
  deleted: "Comment deleted",
  justNow: "just now",
};
export const storyViewer = {
  list: "Stories",
  ring: (name: string, unseen: number) => (unseen > 0 ? `View stories by ${name}, ${unseen} new` : `View stories by ${name}`),
  viewer: (name: string) => `Stories by ${name}`,
  position: (name: string, index: number, total: number) => `${name}, story ${index} of ${total}`,
  pause: "Pause",
  previous: "Previous story",
  next: "Next story",
  close: "Close stories",
  paused: "Paused",
};
export const diffView = {
  label: "Changes",
  added: "added",
  removed: "removed",
  stats: (additions: number, deletions: number) => `${additions} ${additions === 1 ? "addition" : "additions"}, ${deletions} ${deletions === 1 ? "deletion" : "deletions"}`,
  oldLine: "Old line",
  newLine: "New line",
  code: "Code",
  oldCode: "Old code",
  newCode: "New code",
  showLines: (n: number) => `Show ${n} ${n === 1 ? "line" : "lines"}`,
  noChanges: "No changes",
};
export const gantt = {
  label: "Roadmap",
  items: "Items",
  today: "Today",
  quarter: (quarter: number, year: number) => `Q${quarter} ${year}`,
  range: (start: string, end: string) => `${start} to ${end}`,
  progress: (n: number) => `${n}% complete`,
  milestone: "milestone",
  owner: (name: string) => `owner ${name}`,
  after: (names: string[]) => `after ${names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0]}`,
  group: (name: string, n: number) => `${name}, ${n} ${n === 1 ? "item" : "items"}`,
  status: { planned: "planned", "on-track": "on track", "at-risk": "at risk", late: "late", done: "done" },
  legend: "Status",
  empty: "No items to show",
};
export const seatMap = {
  label: "Seat map",
  seat: (label: string) => `Seat ${label}`,
  aisle: "aisle",
  window: "window",
  status: { available: "available", occupied: "occupied", blocked: "blocked", selected: "selected" },
  count: (n: number, max: number | undefined, labels: string[]) =>
    n === 0 ? "No seats selected" : `${max ? `${n} of ${max}` : n} ${(max ?? n) === 1 ? "seat" : "seats"} selected: ${labels.join(", ")}`,
  limit: (max: number) => `You can pick up to ${max} ${max === 1 ? "seat" : "seats"}`,
  notAdjacent: (seat: string) => `Seats must be side by side. Started again from ${seat}`,
  screen: "Screen",
  front: "Front",
  legend: "Legend",
  passengers: "Travelers",
  noSeat: "No seat yet",
  assignedTo: (name: string, n: number) => `assigned to ${name}, traveler ${n}`,
  assigned: (seat: string, name: string) => `Seat ${seat} assigned to ${name}`,
  released: (seat: string, name: string) => `Seat ${seat} released, ${name} has no seat`,
  choosing: (name: string) => `Choosing a seat for ${name}`,
};
export const paymentCardInput = {
  label: "Card details",
  number: "Card number",
  expiry: "Expiry date",
  cvc: "Security code",
  name: "Name on card",
  numberPlaceholder: "1234 1234 1234 1234",
  expiryPlaceholder: "MM/YY",
  cvcPlaceholder: "CVC",
  brand: (name: string) => `Card brand: ${name}`,
  numberIncomplete: "The card number is incomplete.",
  numberInvalid: "The card number is invalid.",
  expiryIncomplete: "The expiry date is incomplete.",
  expiryInvalid: "The expiry date is invalid.",
  expiryExpired: "The card has expired.",
  cvcIncomplete: "The security code is incomplete.",
  nameIncomplete: "Enter the name as printed on the card.",
};
export const qrCode = {
  tooLong: "This content is too long for a QR code.",
};
export const compareSlider = {
  label: "Before and after",
  before: "Before",
  after: "After",
  value: (before: string, beforeShare: number, after: string, afterShare: number) => `${before} ${beforeShare}%, ${after} ${afterShare}%`,
};
export const modifierGroup = {
  required: "Required",
  optional: "Optional",
  choose: (min: number, max: number) =>
    min > 0 && max === min ? `choose ${min}` : min > 0 && Number.isFinite(max) ? `choose ${min} to ${max}` : min > 0 ? `choose at least ${min}` : `Choose up to ${max}`,
  free: (n: number) => `${n} free`,
  included: "included",
  soldOut: "sold out",
  limitReached: "Limit reached",
  option: (label: string, price: string, soldOut: boolean) => [label, price, soldOut ? "sold out" : ""].filter(Boolean).join(", "),
  missing: (label: string, min: number) => (min === 1 ? `Choose an option in "${label}".` : `Choose ${min} options in "${label}".`),
  tooMany: (label: string, max: number) => `Choose up to ${max} in "${label}".`,
};
export const variantPicker = {
  soldOut: "sold out",
  option: (label: string, soldOut: boolean, hint?: string) => [label, soldOut ? "sold out" : "", hint ?? ""].filter(Boolean).join(", "),
};
export const inlineEdit = {
  edit: (label: string, value: string) => `Edit ${label}: ${value}`,
  empty: (label: string) => `Add ${label}`,
  hint: "Enter saves, Escape cancels.",
  hintMultiline: "Ctrl or Cmd + Enter saves, Escape cancels.",
  save: "Save",
  cancel: "Cancel",
  saving: "Saving…",
  saved: "Saved",
  saveFailed: "Could not save. Try again.",
};
export const sortableList = {
  handle: (item: string) => `Reorder ${item}`,
  instructions: "Press Space or Enter to pick up. Use the arrow keys to move, Space or Enter to drop, Escape to cancel. With a pointer, tap the handle to pick up and tap another handle to drop there.",
  picked: (item: string, position: number, total: number) => `${item} picked up, position ${position} of ${total}.`,
  moved: (item: string, position: number, total: number) => `${item} moved to position ${position} of ${total}.`,
  dropped: (item: string, position: number, total: number) => `${item} dropped at position ${position} of ${total}.`,
  cancelled: (item: string, position: number, total: number) => `Reorder cancelled. ${item} is back at position ${position} of ${total}.`,
  moveUp: (item: string) => `Move ${item} up`,
  moveDown: (item: string) => `Move ${item} down`,
};
export const mentions = {
  suggestions: "Suggestions",
  loading: "Loading…",
  empty: "No one found",
  count: (n: number) => `${n} ${n === 1 ? "suggestion" : "suggestions"}`,
  counter: (used: number, max: number) => `${used} of ${max}`,
};
export const richTextEditor = {
  toolbar: "Formatting",
  bold: "Bold",
  italic: "Italic",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  link: "Link",
  linkLabel: "Link address",
  linkApply: "Apply",
  linkRemove: "Remove link",
  linkCancel: "Cancel",
  linkInvalid: "Use a web address or an email, such as https://example.com.",
};
export const slashMenu = {
  label: "Blocks",
  empty: "No blocks found",
  count: (n: number) => `${n} ${n === 1 ? "block" : "blocks"}`,
};
export const countdown = {
  remaining: (duration: string) => `Ends in ${duration}`,
  lessThanMinute: "less than a minute",
  completed: "Ended",
  units: {
    day: { one: "day", other: "days" },
    hour: { one: "hour", other: "hours" },
    minute: { one: "minute", other: "minutes" },
    second: { one: "second", other: "seconds" },
  },
};
export const timer = {
  start: "Start",
  pause: "Pause",
  resume: "Resume",
  resetButton: "Reset",
  lap: "Lap",
  lapsLabel: "Laps",
  lapName: (n: number) => `Lap ${n}`,
  lapTaken: (n: number, time: string) => `Lap ${n}: ${time}`,
  started: (label: string) => `${label} started`,
  resumed: (label: string) => `${label} resumed`,
  paused: (label: string, status: string) => `${label} paused, ${status}`,
  reset: (label: string) => `${label} reset`,
  finished: (label: string) => `${label}: time is up`,
  left: (duration: string) => `${duration} left`,
  elapsed: (duration: string) => `${duration} elapsed`,
};
export const dateInput = {
  day: "Day",
  month: "Month",
  year: "Year",
  placeholder: { day: "DD", month: "MM", year: "YYYY" },
  incomplete: "Complete the date",
  invalid: "This date does not exist",
  required: "Enter the date",
  min: (date: string) => `Enter a date on or after ${date}`,
  max: (date: string) => `Enter a date on or before ${date}`,
};
export const signaturePad = {
  how: "How to sign",
  draw: "Draw",
  type: "Type the name",
  placeholder: "Sign here",
  roleDescription: "signature pad",
  emptyState: "Empty",
  drawnState: "Signed",
  typedState: (name: string) => `Signed as ${name}`,
  typeLabel: "Full name as signature",
  typePlaceholder: "Your full name",
  undo: "Undo",
  clear: "Clear",
  signed: "Signature drawn",
  undone: "Last stroke removed",
  cleared: "Signature cleared",
  required: "Sign to continue",
};
export const siteHeader = {
  menu: "Menu",
  navigation: "Main navigation",
  skipToContent: "Skip to content",
};
export const uptimeBar = {
  label: "Uptime",
  grid: (name: string, n: number) => `${name}, last ${n} days`,
  ago: (n: number) => `${n} days ago`,
  today: "Today",
  uptime: (percent: string) => `${percent} uptime`,
  status: {
    operational: "Operational",
    degraded: "Degraded performance",
    partial: "Partial outage",
    major: "Major outage",
    maintenance: "Maintenance",
    nodata: "No data",
  },
};
export const virtualList = {
  empty: "Nothing here yet",
  loading: "Loading more…",
  added: (n: number) => `${n} more ${n === 1 ? "item" : "items"} loaded`,
};
export const installmentPicker = {
  label: "Installments",
  installment: (count: number, amount: string) => `${count}x of ${amount}`,
  interestFree: "interest-free",
  withInterest: "with interest",
  rate: (rate: string) => `${rate} a month`,
  total: (total: string) => `Total ${total}`,
  first: (amount: string) => `first installment ${amount}`,
  empty: "No installment options for this amount.",
};
export const miniPlayer = {
  label: "Player",
  previous: "Previous track",
  next: "Next track",
  expand: (title: string) => `Open player: ${title}`,
  progress: "Playback position",
  nowPlaying: (title: string, artist?: string) => (artist ? `Now playing: ${title}, ${artist}` : `Now playing: ${title}`),
};
export const bottomNav = {
  label: "Main",
  dot: "new",
  count: (n: number) => `${n} new`,
};
export const overflowList = {
  more: (n: number) => `${n} more ${n === 1 ? "item" : "items"}`,
};
export const deliveryTracker = {
  label: "Delivery tracking",
  stages: "Delivery stages",
  stage: {
    placed: "Order placed",
    preparing: "Preparing",
    "out-for-delivery": "Out for delivery",
    arriving: "Arriving",
    delivered: "Delivered",
  } as Record<string, string>,
  done: "done",
  current: "current stage",
  upcoming: "not started",
  notReached: "not reached",
  status: { active: "On the way", delayed: "Delayed", cancelled: "Cancelled", delivered: "Delivered" },
  eta: (from: string, to: string) => `Arrives between ${from} and ${to}`,
  etaDelayed: (from: string, to: string) => `Now arrives between ${from} and ${to}`,
  deliveredAt: (time: string) => `Delivered at ${time}`,
  cancelled: "This order was cancelled",
  map: "Delivery map",
  route: "Route",
  routeText: "See the route as text",
  courier: "Courier",
  destination: "Destination",
  courierMarker: (name: string, distance: string) => `${name}, ${distance} from the destination`,
  destinationMarker: (name: string) => `${name}, destination`,
  mapText: (name: string, distance: string, destination: string) => `${name} is ${distance} from ${destination}.`,
  mapTextNoCourier: (destination: string) => `Delivery to ${destination}.`,
};
export const setupChecklist = {
  progress: (done: number, total: number) => `${done} of ${total} completed`,
  remaining: (left: number, total: number) => `${left} of ${total} left`,
  completed: "completed",
  itemDone: (title: string) => `Step completed: ${title}.`,
  allDone: "All steps completed.",
  steps: "Steps",
  dismiss: "Dismiss guide",
};
export const input = {
  copy: (label?: string) => (label ? `Copy ${label}` : "Copy"),
  copied: "Copied",
};
export const maskedValue = {
  show: (label: string) => `Show ${label}`,
  copy: (label: string) => `Copy ${label}`,
  copied: "Copied",
  hidden: "Value hidden",
};
export const accessibilityPanel = {
  title: "Accessibility",
  profiles: "Profiles",
  lowVision: "Low vision",
  colorBlindness: "Color blindness",
  adhd: "Focus (ADHD)",
  reading: "Comfortable reading",
  textScale: "Text size",
  spacing: "Text spacing",
  readableFont: "Readable font",
  alignStart: "Align text to the left",
  highContrast: "High contrast",
  grayscale: "Grayscale",
  saturation: "Saturation",
  saturationNormal: "Normal",
  saturationLow: "Low",
  saturationHigh: "High",
  invert: "Invert colors",
  readingMode: "Reading mode",
  reduceMotion: "Stop animations",
  readAloud: "Read aloud",
  stopReading: "Stop reading",
  reset: "Reset",
  saved: "Saved in this browser.",
  libras: "Sign language (Libras)",
  librasError: "Libras could not load. Try again later.",
};
export const presenceAvatars = {
  label: (count: number) => (count === 1 ? "1 person viewing" : `${count} people viewing`),
  active: "active",
  away: "away",
  person: (name: string, status: string) => `${name}, ${status}`,
  more: (count: number) => `Show ${count} more ${count === 1 ? "person" : "people"}`,
  list: "Also viewing",
};
export const imageCropper = {
  label: "Crop photo",
  roleDescription: "crop area",
  instructions: "Drag the photo or use the arrow keys to move it. Plus and minus, or Page Up and Page Down, zoom. Home starts over.",
  zoom: "Zoom",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  reset: "Start over",
  preview: "Preview",
  status: (zoom: string, x: string, y: string) => `Zoom ${zoom}. Center at ${x} across and ${y} down.`,
};
export const dataGrid = {
  yes: "Yes",
  no: "No",
  editor: (column: string, row: number) => `${column}, row ${row}`,
  options: (column: string) => `${column} options`,
  noOptions: "No matching options",
  invalidNumber: "Enter a number.",
  invalidDate: "Enter a date.",
  invalidOption: "Choose one of the options.",
  required: "This cell can't be empty.",
  error: (column: string, message: string) => `${column}: ${message}`,
  readOnly: "This cell is read-only.",
  selected: (rows: number, columns: number) => `${rows * columns} cells selected, ${rows} ${rows === 1 ? "row" : "rows"} by ${columns} ${columns === 1 ? "column" : "columns"}`,
  copied: (n: number) => `${n} ${n === 1 ? "cell" : "cells"} copied`,
  pasted: (n: number, skipped: number) => `${n} ${n === 1 ? "cell" : "cells"} pasted${skipped ? `, ${skipped} skipped (read-only or not valid)` : ""}`,
  cleared: (n: number) => `${n} ${n === 1 ? "cell" : "cells"} cleared`,
  sorted: (column: string, direction: "ascending" | "descending") => `Sorted by ${column}, ${direction}`,
  unsorted: "Original order",
  selectAll: "Select all rows",
  selectRow: (row: number) => `Select row ${row}`,
  rowsSelected: (n: number) => `${n} ${n === 1 ? "row" : "rows"} selected`,
  resize: (column: string) => `Resize ${column}`,
};
export const propertyPicker = {
  label: "Properties",
  change: (label: string) => `Change ${label}`,
  search: "Search…",
  searchLabel: (label: string) => `Search ${label}`,
  empty: "No results",
  none: "None",
  noPriority: "No priority",
  unassigned: "Unassigned",
  noDate: "No date",
  noLabels: "No labels",
  labels: (n: number) => `${n} ${n === 1 ? "label" : "labels"}`,
  clear: "Clear",
  priority: { 0: "No priority", 1: "Low", 2: "Medium", 3: "High", 4: "Urgent" } as Record<number, string>,
  changed: (label: string, value: string) => `${label}: ${value}`,
};
export const logViewer = {
  search: "Search logs",
  previous: "Previous match",
  next: "Next match",
  matches: (current: number, total: number) => `${current} of ${total}`,
  noMatches: "No matches",
  levels: "Levels",
  level: { debug: "Debug", info: "Info", warn: "Warnings", error: "Errors" },
  tag: { debug: "DEBUG", info: "INFO", warn: "WARN", error: "ERROR" },
  wrap: "Wrap lines",
  follow: "Follow output",
  jumpToEnd: "Jump to end",
  live: "Live",
  selectLine: (line: number) => `Select line ${line}`,
  copyLine: (line: number) => `Copy line ${line}`,
  copyLink: (line: number) => `Copy link to line ${line}`,
  copiedLine: (line: number) => `Line ${line} copied`,
  copiedLink: (line: number) => `Link to line ${line} copied`,
  groupLines: (count: number) => (count === 1 ? "1 line" : `${count} lines`),
  newErrors: (count: number) => (count === 1 ? "1 new error" : `${count} new errors`),
  finished: (lines: string) => `Log finished, ${lines} lines`,
  empty: "No log lines yet.",
  filtered: "No lines match the level filter.",
};
export const keyValueEditor = {
  key: "Key",
  value: "Value",
  keyOf: (row: number) => `Key, row ${row}`,
  valueOf: (key: string, row: number) => (key ? `Value of ${key}` : `Value, row ${row}`),
  keyPlaceholder: "KEY_NAME",
  valuePlaceholder: "value",
  add: "Add variable",
  remove: (key: string, row: number) => (key ? `Remove ${key}` : `Remove row ${row}`),
  removed: (key: string) => (key ? `${key} removed` : "Row removed"),
  show: (key: string) => `Show ${key || "value"}`,
  pasteEnv: "Paste .env",
  pasteField: "Contents of a .env file",
  pasteHint: "One KEY=value per line. Comments, quotes and export are accepted.",
  pasteApply: "Add variables",
  cancel: "Cancel",
  pasted: (count: number) => (count === 1 ? "1 variable added from .env" : `${count} variables added from .env`),
  pastedNone: "No KEY=value lines found",
  copyEnv: "Copy as .env",
  copied: (count: number) => (count === 1 ? "1 variable copied as .env" : `${count} variables copied as .env`),
  invalid: "Use letters, digits and _, not starting with a digit.",
  duplicate: "This key is already in the list.",
  empty: "Add a key for this value.",
  none: "No variables yet.",
  count: (count: number) => (count === 1 ? "1 variable" : `${count} variables`),
};
export const videoCall = {
  label: "Video call",
  controls: "Call controls",
  microphone: "Microphone",
  camera: "Camera",
  switchCamera: "Switch camera",
  settings: "Settings",
  leave: "Leave",
  leaveCall: "Leave call",
  you: (name: string) => `${name} (you)`,
  micOff: "Microphone off",
  cameraOff: "Camera off",
  waiting: "The other person has not joined yet",
  reconnecting: "Connection lost. Reconnecting…",
  ended: "Call ended",
};
// O dicionário inteiro mora em all.ts: um módulo só para ele, para o bundler não levar o texto de todos os
// componentes para o pedaço comum quando alguém (LocaleProvider) precisa do objeto completo.
export type { RefyMessages } from "./all";
export const lessonPath = {
  label: "Course path",
  resume: "Back to where I left off",
  here: "Continue",
  kinds: { lesson: "Lesson", practice: "Practice", story: "Story", test: "Test" },
  statuses: { done: "completed", current: "current", available: "available", locked: "locked" },
  step: (kind: string, n: number, total: number, status: string, label: string) => `${kind} ${n} of ${total}, ${status}: ${label}`,
};
