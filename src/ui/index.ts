// The Vue components of the AtSiG frontends: the frame of an app, the pages of lists and
// of records. Built by `npm run build:ui`, with their styles (the design system) in
// `@atsig/frontend-core/ui.css`. The colours of the apps: `@atsig/frontend-core/scss/variables`.
// Texts: see `UiLabels`. Use them after `app.use(AtsigUi, { labels })`.
import './styles/main.scss'

export {
  AtsigUi,
  useUiLabelGroup,
  useUiLabels,
  type ApplicantProfileLabels,
  type UiLabels,
} from './labels'
export { createUiLabels, type UiLabelsI18n } from './createUiLabels'

export { default as ActionMenu, type ActionItem } from './ActionMenu.vue'
export {
  default as AppShell,
  type FooterLink,
  type NavGroup,
  type NavItem,
  type ShellUser,
} from './AppShell.vue'
export { default as DataTable, type DataColumn } from './DataTable.vue'
export { default as ApplicantProfileView } from './ApplicantProfileView.vue'
export { splitEmail } from './email'
export { default as EmailLink } from './EmailLink.vue'
export { default as ErrorPage } from './ErrorPage.vue'
export { default as FileButton } from './FileButton.vue'
export { default as FilePreviewDialog } from './FilePreviewDialog.vue'
export { default as FilterChip } from './FilterChip.vue'
export { default as GlobalSearch } from './GlobalSearch.vue'
export { defineSearchGroup, type SearchGroup } from './searchGroup'
export { default as ListPage } from './ListPage.vue'
export { default as ListSearch } from './ListSearch.vue'
export { default as PageLoadState } from './PageLoadState.vue'
export { default as PreviewPanel } from './PreviewPanel.vue'
export { default as ProfileHeader } from './ProfileHeader.vue'
export { default as ProfileNamesCard } from './ProfileNamesCard.vue'
export { profileInitials, trimNames, type ProfileNames } from './profile'
export { default as RecordCard } from './RecordCard.vue'
export { default as RecordLayout } from './RecordLayout.vue'
export { default as ViewTabs, type ListView } from './ViewTabs.vue'
