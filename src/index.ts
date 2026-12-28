// @refy-design/web — ponto de entrada do design system.
// Importe os estilos base uma vez no app: import "@refy-design/web/tokens.css"; import "@refy-design/web/global.css";

export { Button } from "./components/Button";
export type { ButtonProps, ButtonVariant, ButtonSize, ButtonStatus, ButtonProgressEffect } from "./components/Button";

export { GoogleButton } from "./components/GoogleButton";
export type { GoogleButtonProps } from "./components/GoogleButton";

export { ButtonGroup } from "./components/ButtonGroup";
export type { ButtonGroupProps } from "./components/ButtonGroup";

export { BrandLogo } from "./components/BrandLogo";
export type { BrandLogoProps, BrandLogoBrand, BrandLogoSize } from "./components/BrandLogo";

export { IconButton } from "./components/IconButton";
export type { IconButtonProps, IconButtonVariant, IconButtonSize } from "./components/IconButton";

export { Badge } from "./components/Badge";
export type { BadgeProps, BadgeTone } from "./components/Badge";

export { Switch } from "./components/Switch";
export type { SwitchProps } from "./components/Switch";

export { Avatar } from "./components/Avatar";
export type { AvatarProps, AvatarSize, AvatarShape, AvatarTone } from "./components/Avatar";

export { AvatarGroup } from "./components/AvatarGroup";
export type { AvatarGroupProps, AvatarGroupItem } from "./components/AvatarGroup";

export { Card, CardHeader } from "./components/Card";
export type { CardProps, CardHeaderProps, CardTone } from "./components/Card";

export { ProgressBar } from "./components/ProgressBar";
export type { ProgressBarProps, ProgressTone } from "./components/ProgressBar";

export { WizardStepper } from "./components/WizardStepper";
export type { WizardStepperProps, WizardStep } from "./components/WizardStepper";

export { VoiceRecorder } from "./components/VoiceRecorder";
export type { VoiceRecorderProps, VoiceRecorderState, VoiceRecorderVariant } from "./components/VoiceRecorder";

export { IntentComposer } from "./components/IntentComposer";
export type { IntentComposerProps, IntentComposerState, IntentFilterGroup, IntentFilterOption } from "./components/IntentComposer";

export { GuidedTour, GuidedTourAnchor } from "./components/GuidedTour";
export type { GuidedTourProps, GuidedTourAnchorProps, GuidedTourStep, GuidedTourAction } from "./components/GuidedTour";

export { GeoAreaPicker } from "./components/GeoAreaPicker";
export type { GeoAreaPickerProps, GeoNeighborhood } from "./components/GeoAreaPicker";

export { PropertyMedia } from "./components/PropertyMedia";
export type { PropertyMediaProps, PropertyMediaItem } from "./components/PropertyMedia";

export { PropertyActionGroup } from "./components/PropertyActionGroup";
export type { PropertyActionGroupProps, PropertyActionGroupState, PropertyAction } from "./components/PropertyActionGroup";

export { PropertyCard } from "./components/PropertyCard";
export type { PropertyCardProps, PropertyCardLayout, PropertyCardBadge, PropertyCardFact } from "./components/PropertyCard";

export { SwipeDeck } from "./components/SwipeDeck";
export type { SwipeDeckProps, SwipeDeckItem } from "./components/SwipeDeck";

export { VisitSchedulePicker, groupVisitTimes } from "./components/VisitSchedulePicker";
export type { VisitSchedulePickerProps, VisitAvailability } from "./components/VisitSchedulePicker";

export { EventTimeline } from "./components/EventTimeline";
export type { EventTimelineProps, TimelineEvent, TimelineActor } from "./components/EventTimeline";

export { FileUpload } from "./components/FileUpload";
export type { FileUploadProps, FileUploadState } from "./components/FileUpload";
export { PhoneInput, phoneCountries } from "./components/PhoneInput";
export type { PhoneCountry, PhoneInputProps } from "./components/PhoneInput";
export { ColorField } from "./components/ColorField";
export type { ColorFieldProps } from "./components/ColorField";
export { PostalCodeInput } from "./components/PostalCodeInput";
export type { PostalCodeAddress, PostalCodeInputProps } from "./components/PostalCodeInput";
export { KanbanBoard } from "./components/KanbanBoard";
export type { KanbanBoardProps, KanbanCardItem, KanbanColumnItem } from "./components/KanbanBoard";

export { SplitButton } from "./components/SplitButton";
export type { SplitButtonProps, SplitButtonOption, SplitButtonVariant } from "./components/SplitButton";

export { Sidebar } from "./components/Sidebar";
export type { SidebarProps, SidebarMode, SidebarNavItem, SidebarNavGroup } from "./components/Sidebar";

export { Topbar } from "./components/Topbar";
export type { TopbarProps, TopbarComposition, Crumb } from "./components/Topbar";

export { AppShell } from "./components/AppShell";
export type { AppShellProps } from "./components/AppShell";

// Formulário
export { Input } from "./components/Input";
export type { InputProps } from "./components/Input";

export { Textarea } from "./components/Textarea";
export type { TextareaProps } from "./components/Textarea";

export { Select } from "./components/Select";
export type { SelectProps } from "./components/Select";

export { Checkbox } from "./components/Checkbox";
export type { CheckboxProps } from "./components/Checkbox";

export { RadioGroup } from "./components/RadioGroup";
export type { RadioGroupProps, RadioOption } from "./components/RadioGroup";

export { Chip, ChipGroup } from "./components/Chip";
export type {
  ChipProps,
  ChipTone,
  ChipSelectionMode,
  ChipGroupProps,
  ChipGroupMode,
} from "./components/Chip";

// Navegação / overlay / dados
export { Tabs } from "./components/Tabs";
export type { TabsProps, TabItem } from "./components/Tabs";

export { Modal } from "./components/Modal";
export type { ModalProps } from "./components/Modal";

export { Tooltip } from "./components/Tooltip";
export type { TooltipProps } from "./components/Tooltip";

export { Table } from "./components/Table";
export type { TableProps, Column } from "./components/Table";
export type { TableRowTone } from "./contracts/table";

// Interativos promovidos do UI Explorer (funcionais, isolados)
export { Calendar } from "./components/Calendar";
export type { CalendarProps, CalendarMode, DateRange, CalendarDayInfo, CalendarDayTone } from "./components/Calendar";

export { Combobox } from "./components/Combobox";
export type { ComboboxProps, ComboboxOption, ComboboxOptionAvatar } from "./components/Combobox";

export { HelpField } from "./components/HelpField";
export type { HelpFieldProps } from "./components/HelpField";

export { Multiselect } from "./components/Multiselect";
export type { MultiselectProps, MultiselectOption } from "./components/Multiselect";

export { Slider } from "./components/Slider";
export type { SliderProps } from "./components/Slider";

export { Range } from "./components/Range";
export type { RangeProps, RangeValue } from "./components/Range";

export { Otp } from "./components/Otp";
export type { OtpProps } from "./components/Otp";

export { Command } from "./components/Command";
export type { CommandProps, CommandItem } from "./components/Command";

export { Popover } from "./components/Popover";
export type { PopoverProps, PopoverSide, PopoverAlign } from "./components/Popover";

export { HoverCard } from "./components/HoverCard";
export type { HoverCardProps, HoverCardSide } from "./components/HoverCard";

export { Drawer } from "./components/Drawer";
export type { DrawerDetent, DrawerProps, DrawerSide } from "./components/Drawer";

export { Toast, ToastRegion } from "./components/Toast";
export type { ToastProps, ToastRegionProps, ToastData, ToastTone } from "./components/Toast";

export { Snackbar } from "./components/Snackbar";
export type { SnackbarProps } from "./components/Snackbar";

export { Skeleton } from "./components/Skeleton";
export type { SkeletonProps } from "./components/Skeleton";

export { Breadcrumb } from "./components/Breadcrumb";
export type { BreadcrumbProps, BreadcrumbItem } from "./components/Breadcrumb";

export { Pagination } from "./components/Pagination";
export type { PaginationProps } from "./components/Pagination";

export { Menu } from "./components/Menu";
export type { MenuProps, MenuEntry } from "./components/Menu";

export { WorkspaceSwitcher } from "./components/WorkspaceSwitcher";
export type { WorkspaceSwitcherProps, Workspace } from "./components/WorkspaceSwitcher";

export { UserMenu } from "./components/UserMenu";
export type { UserMenuProps, UserMenuUser } from "./components/UserMenu";

export { NotificationBell } from "./components/NotificationBell";
export type { NotificationBellProps, NotificationItem } from "./components/NotificationBell";

export { HelpMenu } from "./components/HelpMenu";
export type { HelpMenuProps } from "./components/HelpMenu";

export { Kbd } from "./components/Kbd";
export type { KbdProps } from "./components/Kbd";

export { EmptyState } from "./components/EmptyState";
export type { EmptyStateProps } from "./components/EmptyState";

export { Segmented } from "./components/Segmented";
export type { SegmentedProps, SegmentedOption } from "./components/Segmented";

export { ToggleGroup } from "./components/ToggleGroup";
export type { ToggleGroupProps, ToggleOption } from "./components/ToggleGroup";

export { Matrix2x2 } from "./components/Matrix2x2";
export type { Matrix2x2Props, MatrixPoint } from "./components/Matrix2x2";

export { AreaChart, LineChart, BarChart, DonutChart, Sparkline } from "./components/Charts";
export type {
  LineChartProps,
  BarChartProps,
  BarChartItem,
  DonutChartProps,
  SparklineProps,
} from "./components/Charts";

export { Accordion } from "./components/Accordion";
export type { AccordionProps, AccordionItem } from "./components/Accordion";

export { Fab } from "./components/Fab";
export type { FabProps, FabSize, FabVariant } from "./components/Fab";

export { FabMenu } from "./components/FabMenu";
export type { FabMenuProps, FabMenuAction } from "./components/FabMenu";

// Navegação secundária (batch A — 8.1/8.2/8.3/8.9)
export { NavCard } from "./components/NavCard";
export type { NavCardProps } from "./components/NavCard";

export { TableOfContents } from "./components/TableOfContents";
export type { TableOfContentsProps, TocItem } from "./components/TableOfContents";

export { SettingsSubnav } from "./components/SettingsSubnav";
export type {
  SettingsSubnavProps,
  SettingsSubnavItem,
  SettingsSubnavGroup,
  SettingsSubnavLinkProps,
} from "./components/SettingsSubnav";

export { StickyFooter } from "./components/StickyFooter";
export type { StickyFooterProps } from "./components/StickyFooter";

export { StickyBar } from "./components/StickyBar";
export type { StickyBarProps } from "./components/StickyBar";

export { ApprovalWorkbench } from "./components/ApprovalWorkbench";
export type {
  ApprovalWorkbenchProps,
  ApprovalWorkbenchItem,
  ApprovalWorkbenchItemState,
} from "./components/ApprovalWorkbench";

// Cobrança / uso / API (batch C — 8.6, 8.7, 8.8)
export { BillingCard } from "./components/BillingCard";
export type { BillingCardProps } from "./components/BillingCard";

export { PlanCard } from "./components/PlanCard";
export type { PlanCardProps } from "./components/PlanCard";

export { UsageMeter, UsageMeterGroup, usageTone } from "./components/UsageMeter";
export type { UsageMeterProps, UsageMeterGroupProps } from "./components/UsageMeter";

export { CodeBlock } from "./components/CodeBlock";
export type { CodeBlockProps } from "./components/CodeBlock";

// Estrutura de página (leva 8.13+ — L1/L2/L3 da auditoria 2026-07-17)
export { PageHeader } from "./components/PageHeader";
export type { PageHeaderProps } from "./components/PageHeader";

export { Hero } from "./components/Hero";
export type { HeroProps } from "./components/Hero";
export { Section } from "./components/Section";
export type { SectionProps, SectionLayout, SectionWidth } from "./components/Section";
export { DeviceFrame } from "./components/DeviceFrame";
export type { DeviceFrameProps, DeviceFrameVariant } from "./components/DeviceFrame";
export { SiteFooter } from "./components/SiteFooter";
export type { SiteFooterProps, SiteFooterColumn, SiteFooterLink } from "./components/SiteFooter";
export { SectionHeader } from "./components/SectionHeader";
export type { SectionHeaderProps } from "./components/SectionHeader";

export { SettingRow, SettingRowGroup } from "./components/SettingRow";
export type { SettingRowProps, SettingRowGroupProps } from "./components/SettingRow";

// Cards/estado da leva 8.13+ (auditoria §8.12 — L7/L8/L9/L11/L14)
export { StatusDot } from "./components/StatusDot";
export type { StatusDotProps, StatusDotTone } from "./components/StatusDot";

export { PersonCell } from "./components/PersonCell";
export type { PersonCellProps } from "./components/PersonCell";

export { ChoiceCard, ChoiceCardGroup } from "./components/ChoiceCard";
export type {
  ChoiceCardProps,
  ChoiceCardGroupProps,
  ChoiceCardMode,
} from "./components/ChoiceCard";

export { DangerZone, DangerZoneRow } from "./components/DangerZone";
export type { DangerZoneProps, DangerZoneRowProps } from "./components/DangerZone";

export { ConnectorCard } from "./components/ConnectorCard";
export type { ConnectorCardProps } from "./components/ConnectorCard";

// Leva 8.13+ (batch F — L5 Stat, L4 Callout, L10 Divider, L6 ScoreGauge)
export { Stat, StatGroup } from "./components/Stat";
export type {
  StatProps,
  StatGroupProps,
  StatSize,
  StatTrend,
  StatDelta,
  StatDeltaSentiment,
} from "./components/Stat";

export { Callout } from "./components/Callout";
export type { CalloutProps, CalloutTone } from "./components/Callout";

export { Divider } from "./components/Divider";
export type { DividerProps, DividerOrientation, DividerSpacing } from "./components/Divider";

export { ScoreGauge, scoreBand } from "./components/ScoreGauge";
export type { ScoreGaugeProps, ScoreGaugeSize, ScoreBand } from "./components/ScoreGauge";

export { cn } from "./lib/cn";
export { useLocale, useMessages } from "./lib/locale";
export { currencyOf } from "./lib/currencyOf";
export { useCurrency } from "./lib/currency";
export { LocaleProvider, builtInMessages } from "./lib/localeProvider";
export type { RefyMessages } from "./lib/locale";
export type { LocaleProviderProps } from "./lib/localeProvider";
export { ThemeProvider } from "./lib/ThemeProvider";
export type { ThemeProviderProps, RefyTheme, ThemeTokens, ThemeMode } from "./lib/ThemeProvider";
export { ContentCard } from "./components/PropertyCard";
export type { ContentCardProps } from "./components/PropertyCard";
export { DecisionActions } from "./components/PropertyActionGroup";
export type { DecisionActionsProps, DecisionAction } from "./components/PropertyActionGroup";
export { DecisionDeck } from "./components/SwipeDeck";
export type { DecisionDeckProps, DecisionDeckItem } from "./components/SwipeDeck";
export { MediaGallery } from "./components/PropertyMedia";
export type { MediaGalleryProps } from "./components/PropertyMedia";
export { SchedulePicker } from "./components/VisitSchedulePicker";
export type { SchedulePickerProps } from "./components/VisitSchedulePicker";

export { fontSets } from './lib/fontSets';
export type { FontSet } from './lib/fontSets';

export * from "./components/AspectRatio";
export * from "./components/Stack";
export * from "./components/Money";
export * from "./components/LevelMeter";
export * from "./components/LessonPath";
export * from "./components/MediaRail";

export * from "./components/Direction";

export * from "./components/Label";

export * from "./components/Marker";

export * from "./components/ScrollArea";

export * from "./components/Spinner";

export * from "./components/Collapsible";

export * from "./components/Bubble";

export * from "./components/Message";

export * from "./components/MessageScroller";

export * from "./components/Item";

export * from "./components/Prose";
export { Figure } from "./components/Figure";
export type { FigureProps, FigureSpan, FigureNarrow } from "./components/Figure";

export * from "./components/Carousel";

export * from "./components/DatePicker";

export * from "./components/AlertDialog";

export * from "./components/ContextMenu";

export * from "./components/Menubar";

export * from "./components/NavigationMenu";

export * from "./components/Resizable";

export * from "./components/Questionnaire";

export * from "./components/Trace";

export type { AreaChartProps } from "./components/Charts";

export { ChartExplorer } from "./blocks/ChartExplorer";
export { LibraryBlock } from "./blocks/LibraryBlock";
export { SettingsBlock } from "./blocks/SettingsBlock";

export { BlogBlock } from "./blocks/BlogBlock";
export { DashboardBlock } from "./blocks/DashboardBlock";
export { AccessBlock } from "./blocks/AccessBlock";
export type { AccessIdentity, AccessScreen } from "./blocks/AccessBlock";
export { SetupBlock } from "./blocks/SetupBlock";
export type { SetupConfiguration } from "./blocks/SetupBlock";

export type { PropertyMediaItem as MediaGalleryItem } from "./components/PropertyMedia";

export { ActivityItem } from "./components/ActivityItem";
export type { ActivityItemProps, ActivityActor } from "./components/ActivityItem";
export { ActivityTimeline } from "./components/EventTimeline";
export type { ActivityTimelineProps, ActivityEvent } from "./components/EventTimeline";
export { Timeline } from "./components/Timeline";
export type { TimelineProps, TimelineMilestone } from "./components/Timeline";

export { KanbanCard } from "./components/KanbanCard";
export type { KanbanCardProps } from "./components/KanbanCard";

export { D3Chart } from './components/Charts';
export type { D3ChartProps, ChartOptions, ChartAxis, ChartCurve, ChartDatum, ChartSeries, ChartPoint, ChartSlice, ChartNode, ChartNetwork, ChartX, ChartScene, ChartMark, ChartLayout } from './components/Charts';

export type { ChartViewport, ChartBrushSelection, ChartStreamBatch, ChartStreamOptions } from './components/Charts/d3/types';

export { OAuthButton, oauthProviders } from "./components/OAuthButton";
export { refySiteTheme } from "./themes/refySite";
export type { OAuthButtonProps, OAuthProvider } from "./components/OAuthButton";

export { Coverflow } from "./components/Coverflow";
export type { CoverflowItem, CoverflowProps } from "./components/Coverflow";
export { ConversationBlock } from "./blocks/ConversationBlock";
export type { ConversationBlockProps, ConversationMessage } from "./blocks/ConversationBlock";
export { Rating } from "./components/Rating";
export type { RatingProps, RatingSize } from "./components/Rating";
export { NumberInput } from "./components/NumberInput";
export type { NumberInputProps, NumberInputSize } from "./components/NumberInput";
export { TimePicker } from "./components/TimePicker";
export type { TimePickerProps, TimePickerSize, TimeZoneOption } from "./components/TimePicker";
export { TreeView } from "./components/TreeView";
export type { TreeViewProps, TreeNode } from "./components/TreeView";
export { JsonTreeView, jsonPath } from "./components/JsonTreeView";
export type { JsonTreeViewProps, JsonValue, JsonPathFormat } from "./components/JsonTreeView";
export { FloatingPanel } from "./components/FloatingPanel";
export type { FloatingPanelProps, FloatingPanelPlacement, FloatingPanelPosition, FloatingPanelSize } from "./components/FloatingPanel";
export { VideoCall, videoCallInitials } from "./components/VideoCall";
export type { VideoCallProps, VideoCallParticipant, VideoCallParticipantBase, VideoCallState } from "./components/VideoCall";
export { Ticket } from "./components/Ticket";
export type { TicketProps, TicketAction, TicketBadge, TicketCode, TicketCodeType, TicketField, TicketHeader, TicketPlace, TicketStatus, TicketTime, TicketVariant } from "./components/Ticket";
export { ReferenceRange, referenceStatus, referenceScale } from "./components/ReferenceRange";
export type { ReferenceRangeProps, ReferenceRangeStatus, ReferenceScale } from "./components/ReferenceRange";
export { BulkActionBar } from "./components/BulkActionBar";
export type { BulkActionBarProps, BulkAction, BulkActionBarPlacement } from "./components/BulkActionBar";
export { Masonry } from "./components/Masonry";
export type { MasonryProps, MasonryGap } from "./components/Masonry";
export { PaymentCardInput, detectBrand, luhn, formatCardNumber } from "./components/PaymentCardInput";
export type { PaymentCardInputProps, PaymentCardBrand, PaymentCardError, PaymentCardField, PaymentCardLayout, PaymentCardValue } from "./components/PaymentCardInput";
export { QRCode } from "./components/QRCode";
export type { QRCodeProps, QRCodeLevel } from "./components/QRCode";
export { encodeQR, qrPath } from "./lib/qr";
export type { QRMatrix, QRLevel } from "./lib/qr";
export { CompareSlider } from "./components/CompareSlider";
export type { CompareSliderProps, CompareSliderOrientation } from "./components/CompareSlider";
export { ModifierGroup, useModifierRule, modifierMode, modifiersPrice, groupPrice, validateModifiers, requiredFirst, setModifier } from "./components/ModifierGroup";
export type { ModifierGroupProps, ModifierGroupData, ModifierGroupMode, ModifierOption, ModifierValue, ModifierIssue } from "./components/ModifierGroup";
export { VariantPicker } from "./components/VariantPicker";
export type { VariantPickerProps, VariantOption, VariantPickerSize, VariantPickerType } from "./components/VariantPicker";
export { InlineEdit } from "./components/InlineEdit";
export type { InlineEditProps, InlineEditSize } from "./components/InlineEdit";
export { SetupChecklist } from "./components/SetupChecklist";
export type { SetupChecklistProps, SetupChecklistItem, SetupChecklistAction } from "./components/SetupChecklist";
export { MaskedValue, MaskedValueGroup, useMaskedValueGroup, formatMaskedValue } from "./components/MaskedValue";
export type { MaskedValueProps, MaskedValueGroupProps, MaskedValueGroupState, MaskedValueSize } from "./components/MaskedValue";
export { LogViewer, parseAnsi, stripAnsi, detectLevel } from "./components/LogViewer";
export type { LogViewerProps, LogEntry, LogGroup, LogLevel } from "./components/LogViewer";
export { KeyValueEditor, parseEnv, toEnv, envKeyProblems, ENV_KEY_PATTERN } from "./components/KeyValueEditor";
export type { KeyValueEditorProps, KeyValuePair } from "./components/KeyValueEditor";
export { SortableList } from "./components/SortableList";
export type { SortableListProps, SortableItem, SortableMove, SortableListOrientation } from "./components/SortableList";
export { Truncate } from "./components/Truncate";
export type { TruncateProps } from "./components/Truncate";
export { PasswordInput, passwordStrength } from "./components/PasswordInput";
export type { PasswordInputProps, PasswordRule, PasswordStrengthLevel, PasswordStrengthResult } from "./components/PasswordInput";
export { TagsInput } from "./components/TagsInput";
export type { TagsInputProps } from "./components/TagsInput";
export { Mentions } from "./components/Mentions";
export type { MentionsProps, MentionOption, MentionRef } from "./components/Mentions";
export { FilterBar } from "./components/FilterBar";
export type { FilterBarProps, FilterBarItem } from "./components/FilterBar";
export { Reactions } from "./components/Reactions";
export type { ReactionsProps, Reaction, ReactionsPicker, ReactionsSize } from "./components/Reactions";
export { EmojiPicker } from "./components/EmojiPicker";
export type { EmojiPickerProps, EmojiItem, EmojiCategory, EmojiSkinTone } from "./components/EmojiPicker";
export { CommentThread } from "./components/CommentThread";
export type { CommentThreadProps, CommentAuthor, ThreadComment } from "./components/CommentThread";
export { RichTextEditor } from "./components/RichTextEditor";
export type { RichTextEditorProps, RichTextFormat, RichTextValue } from "./components/RichTextEditor";
export { SlashMenu } from "./components/SlashMenu";
export type { SlashMenuProps, SlashMenuItem, SlashBlock } from "./components/SlashMenu";
export { Countdown } from "./components/Countdown";
export type { CountdownProps, CountdownFormat, CountdownSize, CountdownTone, CountdownVariant } from "./components/Countdown";
export { Timer } from "./components/Timer";
export type { TimerProps, TimerLap, TimerMode, TimerSize } from "./components/Timer";
export { DateInput } from "./components/DateInput";
export type { DateInputProps, DateInputProblem } from "./components/DateInput";
export { SignaturePad, signatureToSvg } from "./components/SignaturePad";
export type { SignaturePadProps, SignaturePoint, SignatureValue } from "./components/SignaturePad";
export { SiteHeader } from "./components/SiteHeader";
export type { SiteHeaderProps, SiteHeaderAction, SiteHeaderLink, SiteHeaderTone } from "./components/SiteHeader";
export { UptimeBar } from "./components/UptimeBar";
export type { UptimeBarProps, UptimeDay, UptimeStatus } from "./components/UptimeBar";
export { BottomNav } from "./components/BottomNav";
export type { BottomNavProps, BottomNavItem, BottomNavAction, BottomNavPosition } from "./components/BottomNav";
export { OverflowList } from "./components/OverflowList";
export type { OverflowListProps, OverflowListItem, OverflowListCollapse } from "./components/OverflowList";
export { InstallmentPicker, computeInstallments, quoteInstallment } from "./components/InstallmentPicker";
export type { InstallmentPickerProps, InstallmentOption, InstallmentPickerVariant, InstallmentQuote, InstallmentPlanInput } from "./components/InstallmentPicker";
export { MiniPlayer } from "./components/MiniPlayer";
export type { MiniPlayerProps, MiniPlayerTrack, MiniPlayerPosition } from "./components/MiniPlayer";
export { PresenceAvatars, PresenceCursors, presenceColor } from "./components/PresenceAvatars";
export type { PresenceAvatarsProps, PresenceCursorsProps, PresencePerson, PresenceCursor, PresenceStatus } from "./components/PresenceAvatars";
export { ImageCropper, cropImage, cropImageToDataURL, getCropArea } from "./components/ImageCropper";
export type { ImageCropperProps, ImageCropperShape, CropArea, CropImageOptions } from "./components/ImageCropper";
export { DataGrid } from "./components/DataGrid";
export type { DataGridProps, DataGridColumn, DataGridColumnType, DataGridCellValue, DataGridCellChange, DataGridOption } from "./components/DataGrid";
export { PropertyPicker } from "./components/PropertyPicker";
export type { PropertyPickerProps, PropertyPickerOption, PropertyPickerProperty, PropertyPickerTone, PropertyPickerType, PropertyPickerValue } from "./components/PropertyPicker";
export { DeliveryTracker } from "./components/DeliveryTracker";
export type { DeliveryTrackerProps, DeliveryStage, DeliveryStageId, DeliveryTrackerStatus, DeliveryEta, DeliveryCoordinate, DeliveryMapData, DeliveryArea, DeliveryAreaKind, DeliveryMarker } from "./components/DeliveryTracker";
export { WeekCalendar } from "./components/WeekCalendar";
export type { WeekCalendarProps, WeekCalendarEvent, WeekCalendarChange, WeekCalendarSlot, WeekCalendarTone, WeekCalendarDate } from "./components/WeekCalendar";
export { GuestPicker } from "./components/GuestPicker";
export type { GuestPickerProps, GuestCategory, GuestCategoryId, GuestCounts } from "./components/GuestPicker";
export { StoryViewer, StoryRing } from "./components/StoryViewer";
export type { StoryViewerProps, StoryRingProps, StoryItem, StoryItemType, StoryUser, StoryRingSize } from "./components/StoryViewer";
export { DiffView } from "./components/DiffView";
export type { DiffViewProps, DiffHunk, DiffLine, DiffLineType, DiffViewMode } from "./components/DiffView";
export { Gantt } from "./components/Gantt";
export type { GanttProps, GanttItem, GanttRange, GanttScale, GanttStatus } from "./components/Gantt";
export { VirtualList } from "./components/VirtualList";
export type { VirtualListProps, VirtualListAlign, VirtualListHandle, VirtualListKey, VirtualListScrollOptions } from "./components/VirtualList";
export { SeatMap } from "./components/SeatMap";
export type { SeatMapProps, Seat, SeatRow, SeatCategory, SeatCategoryTone, SeatMapVariant, SeatStatus, SeatPassenger, SeatAssignments } from "./components/SeatMap";
export { Quote } from "./components/Quote";
export type { QuoteProps, QuoteVariant } from "./components/Quote";
export { KeyValueList } from "./components/KeyValueList";
export type { KeyValueListProps, KeyValueItem, KeyValueListLayout } from "./components/KeyValueList";
export { ComparisonTable } from "./components/ComparisonTable";
export type { ComparisonTableProps, ComparisonRow, ComparisonValue } from "./components/ComparisonTable";
export { Agenda } from "./components/Agenda";
export type { AgendaProps, AgendaEvent, AgendaTone } from "./components/Agenda";
export { EntityCard } from "./components/EntityCard";
export type { EntityCardProps, EntityCardAction, EntityCardBadgeTone, EntityCardLayout } from "./components/EntityCard";
export { ImageGallery } from "./components/ImageGallery";
export type { ImageGalleryProps, GalleryImage, ImageGalleryLayout } from "./components/ImageGallery";
export { Video } from "./components/Video";
export type { VideoProps } from "./components/Video";
export { AudioPlayer } from "./components/AudioPlayer";
export type { AudioPlayerProps } from "./components/AudioPlayer";
export { LinkCard } from "./components/LinkCard";
export type { LinkCardProps, LinkCardLayout } from "./components/LinkCard";
export { Citation } from "./components/Citation";
export type { CitationProps, CitationSource } from "./components/Citation";
export { FollowUp } from "./components/FollowUp";
export type { FollowUpProps, FollowUpLayout, FollowUpSuggestion } from "./components/FollowUp";
export { AccessibilityPanel } from "./components/AccessibilityPanel";
export type { AccessibilityPanelProps, AccessibilityPanelSwitch, ComfortProfile, ComfortSaturation, ComfortSettings, ComfortTextScale } from "./components/AccessibilityPanel";
export { COMFORT_DEFAULTS, COMFORT_PROFILES, COMFORT_STORAGE_KEY, applyComfort, comfortBootScript, normalizeComfort, readComfort, saveComfort } from "./lib/comfort";
