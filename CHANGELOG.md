# Changelog

Tags have no `v` prefix. The frontends pin a tag in their `package.json`
(`github:Study-In-Greece/atsig-frontend-core#<tag>`).

## 0.6.0

The record pages: long names and emails stay inside their cards.

### Added

- `/ui`: `EmailLink` (an email as a `mailto:` link that wraps before its "@") and
  `splitEmail`.

### Changed

- `RecordLayout`: from 1440px the left column is 320px (280px below); long words wrap
  inside the side columns.
- `.sig-record-title` is 20px (was 24px).
- The values of `.sig-facts` (`dd`) are semibold, to stand out from their labels.
- `ApplicantProfileView` shows the email with `EmailLink`.

### Upgrade notes

- The changes of the styles apply with no change in an app.
- An app uses `EmailLink` where it showed an email as its own `mailto:` link in a narrow
  card.
- Apps that do not use `/ui` have nothing to change.

## 0.5.0

The profile of the signed-in user, which the secretary and evaluator apps had each their
own copy of.

### Added

- `/ui`: `ProfileHeader` (band, initials, name, email, roles) and `ProfileNamesCard` (the
  personal details, with the change of the names through `save`), with their styles in
  `ui.css`; `profileInitials`, `trimNames` and the type `ProfileNames`.
- `UiLabels` has the optional group `profile`, which `createUiLabels` reads from
  `common.profile.*`.

### Upgrade notes

- An app that uses `ProfileNamesCard` needs the messages `common.profile.*` (see the
  README) and the Notify plugin of Quasar.
- An app that had its own `.sig-profile-hero*` styles drops them.
- Apps that do not use these components have nothing to change.

## 0.4.1

The sizes of the fields and of the empty tables (`ui.css`). Only styles.

### Changed

- The label of a field that has a value and the hint, error and counter under a field are
  13px (Quasar showed them at about 11px).
- Dense outlined fields are 46px high (40px before). The search of a list (`.sig-search`)
  and of the top bar keep their heights.
- The chips of a multiple select have more room inside and between them.
- The "no records" message under a table is 15px.

### Upgrade notes

- What an app lines up with a dense field must follow its new height (a button beside it,
  `height: 40px` becomes `46px`), and a dense field that stays next to something lower
  needs its own height.
- An app that overrides the label of a filled field can drop that rule.

## 0.4.0

For the admin (React), which can now use the core.

### Added

- **`@atsig/frontend-core/shared`:** what needs no framework and no other package: roles,
  safe redirects, the enums of the APIs and their keys, `ApiRead`, programme types,
  academic years, pagination types, upload limits, links and the profile of an applicant.

### Changed

- `vue` and `axios` are **optional** peer dependencies, and `@tanstack/vue-query` is **no
  longer declared** as one: even as an optional peer, npm resolved it through its own
  optional peers (`vue` 2) and failed to install the core in an app without Vue. The main
  entry, `/vue`, `/router`, `/quasar` and `/ui` need all three as before.

### Upgrade notes

- The main entry exports exactly what it did: nothing to change in an import.
- A Vue app must list `vue`, `axios` and `@tanstack/vue-query` (`^5`) in its own
  `dependencies` (the three frontends already do): npm does not install them for it.

## 0.3.1

### Fixed

- **`FilePreviewDialog` was 560px wide** (Quasar limits a dialog to that, and the rule of the core
  on the class alone did not win over it; the copies of the apps had a more specific, scoped
  rule). A document (a PDF) is now `min(1200px, 92vw)` wide and almost the whole screen tall.
- **An image** is shown as an image, not in an iframe: as large as it is, up to the screen,
  centred, never stretched or cut (`object-fit: contain`). A file is an image when its URL
  ends in an image extension (the storage keys do; the `blob:` URL of a file made in the
  browser has none and stays a document).

### Upgrade notes

- Nothing to change in an app: the bump is enough (no new API).

## 0.3.0

What the secretary and the evaluator both had, a copy in each app. A release for the apps
to replace their copies; an app that does not adopt a piece is not affected.

### Added

- **`/ui` components:** `GlobalSearch` (the search of the bar: slot `search` of `AppShell`;
  `SearchGroup`, `defineSearchGroup`), `ApplicantProfileView` (the whole profile of an
  applicant, only shows: events `openFile(key)` and `downloadFolder`), `ErrorPage`,
  `FilePreviewDialog` (a file in a dialog, with `useFilePreview`) and `FileButton`.
- **Texts of the components:** `createUiLabels(i18n)` builds the whole `UiLabels` from the
  messages of the app (the keys are in the README), so a boot file is one line. `UiLabels`
  has new optional groups: `filePreview`, `search`, `errorPage`, `applicantProfile`
  (`ApplicantProfileLabels`) and `enumLabel`; `useUiLabelGroup(group)` reads one (a
  component without its group fails with a message that says so).
- **Design** (`ui.css`): `.sig-global-search` (the pill of the search on the bar),
  `.sig-item-row`, `.sig-document` (with `--highlight`), `.sig-file-preview`,
  `.sig-error-status` / `.sig-error-message`.
- **`/vue`:** `useGlobalSearch(groups, { minLength })` (only the answer of the latest term is
  kept, what one group found shows when another failed, `failed` only when all did),
  `useApplicationStatus(i18n)` and `useCallStatus(i18n, { prefix })` (the label of the app,
  the colour of the palette), and `createKeycloakSession(keycloak, { silentCheckSsoRedirectUri })`:
  the session of a single-page app (check-sso without a login page, the login with the whole
  URL, the renewal of the token, one logout for several 401) with `apiHooks` for
  `createApiClient`. The `keycloak-js` of the app is passed in: the core does not depend on it.
- **`/router`:** `useErrorPage(error)` (the page that could not load its data becomes the
  `Error` route, with the status in its query) and `resolveErrorPage(query)`.
- **`/quasar`:** `notifyApiError(t)`, the `onError` of `createApiClient` as a toast.
- **Main entry:** `webUrl(value)` (only http/https with a host), `ApplicantProfileData`,
  `applicantProfileLinks(profile)`, `phoneDigits(phone)`.

### Changed

- The components of `/ui` import the core by its name and the build leaves it out of the bundle
  (`@atsig/frontend-core`, `/vue`, `/router`), so there is one copy of `ApiError` in the page.
- Tests: the core is resolved from the source (`vitest.config.ts`).

### Upgrade notes

- Nothing changes for an app that does not use these pieces. `UiLabels` only gained optional
  groups, so an existing `app.use(AtsigUi, { labels })` still type-checks.
- **Replacing the copies (secretary, evaluator):** `FileButton`, `FilePreviewDialog`,
  `GlobalSearch` (with its CSS), `ApplicantProfile` (a page of `ApplicantProfileView`),
  `ErrorPage`, `useApplicationStatus`, `useCallStatus`, `utils/links.ts`, `utils/keycloak.ts` and
  the glue of `utils/api.ts`, and the `.sig-item-row` / `.sig-document` / `.sig-global-search`
  rules of `app.scss`. `boot/ui.ts` becomes `app.use(AtsigUi, { labels: createUiLabels(i18n.global) })`.
- **Keys of the messages that `createUiLabels` reads** (the README has the list): the ones that
  differed between the apps are `common.error_page.nothing_here` / `common.error_page.home`
  (the evaluator had `error_page.*`), `common.file_preview` and `common.search.*`. The
  `applicant.*` messages of the profile are read by the core, so the app's eslint
  `no-unused-keys` needs `'/^applicant\\./'` among its dynamic keys.
- `ErrorPage` and `useErrorPage` need a route named `Error` that takes `params.catchAll`; the
  guard of a role the user does not have sends to it with `?reason=forbidden`.
- `ApplicationDocumentsList` and the shared eslint/prettier config are NOT in this release.

## 0.2.0

### Added

- **`@atsig/frontend-core/ui`**, the Vue components of the apps (from the secretary), built
  with Vite (`npm run build:ui`): `AppShell` (the navy bar with logo, a search slot and the
  user menu, the menu of pages, the panel the page stands on, the footer), `PageLoadState`,
  `ListPage`, `DataTable`, `PreviewPanel`, `ListSearch`, `FilterChip`, `ViewTabs`,
  `ActionMenu`, `RecordLayout`, `RecordCard`, with the types `DataColumn`, `ActionItem`,
  `ListView`, `NavItem`, `NavGroup`, `FooterLink`, `ShellUser`.
- `DataTable` has a **local mode** (`local`, `filter`): for a list the app has whole, the
  table pages, sorts and filters it itself (`v-model:pagination` is then optional).
- **The texts of the components** are the app's: `app.use(AtsigUi, { labels })` once, with
  a `UiLabels` object (the core knows no language or i18n key).
- **The design system**: `@atsig/frontend-core/ui.css` (colours as CSS variables, the look
  of Quasar's components, the shell, lists, records) and `@atsig/frontend-core/scss/variables`
  (the palette: `$primary`, `$secondary`, the statuses, ...), which an app forwards from its
  `src/css/quasar.variables.scss`.
- In `/router`: `usePreview(param?)`, the row of a list open in its preview, kept in the
  URL (`?preview=<id>`).
- ESLint of the core reads `.vue` files; the build needs `vite`, `@vitejs/plugin-vue`,
  `@quasar/vite-plugin` and `sass` (dev dependencies).

### Upgrade notes

- Nothing changes for an app that does not use `/ui`. The existing entries are untouched.
- An app that adopts it: gives the labels in a boot file, imports `ui.css` (after the CSS of
  Quasar, before its own), forwards the palette, brings Manrope (the font of the design) and
  lists `@atsig/frontend-core/ui` in `optimizeDeps.include` of its Vite config.
- The secretary replaces its own copies of these components and of `base`, `layout`,
  `lists`, `records` and `quasar-overrides` (same behaviour).

## 0.1.6

### Added

- The limits of an upload: `MAX_UPLOAD_MB` (5, the limit of the APIs),
  `MAX_UPLOAD_BYTES`, `isFileTooLarge(file, maxBytes?)`, `hasAllowedExtension(file,
extensions)`.
- The save of a record with a file that may fail on its own (from the applicant):
  `PartialSaveError`, `isPartialSaveError`, `withPartialSave`, `saveOrRetry`. The record
  that was saved keeps its `id`, so a retry updates it instead of creating a second one.
- In `/quasar`: `useFileUpload({ maxSizeMB?, allowedExtensions?, messages })`, the
  limits of a `q-file` (`maxSizeBytes`, `acceptString`, `handleRejected`,
  `validateFile`), with the texts of the app.

### Upgrade notes

- Nothing changes for an app that does not use them. An app with its own copies (the
  applicant: `utils/partialSave.ts`, `composables/useFileUpload.ts`) imports these
  instead (same behaviour).

## 0.1.5

### Added

- `CONTACT_TYPES` / `ContactType` (`Primary`, `Secondary`: the address of an applicant).
- Labels of the enums: `ENUM_VALUES`, `EnumName`, `EnumValue`, `messageKey(value)`, and
  in `/vue` `useEnumLabels(i18n, { prefix })` (`label`, `labels`, `options` with
  `exclude`). The labels stay in the i18n of the app (`enums.<name>.<key>`).
- `ApiRead<T>`: the type of a response of the API, every field present at every depth.
- `@atsig/frontend-core/quasar` (new entry, `quasar` an optional peer dependency):
  `useFilePreview`. A URL opened in a new tab (on a phone) gets `noopener`.
- `atsig-gen-types`: `"defaultNonNullable"` in `atsig-types.config.json` (default `true`,
  as before).

### Upgrade notes

- Nothing changes for an app that does not use the new exports.
- An app with its own `useEnumLabels` / `messageKey` / `useFilePreview` / `ApiRead`
  removes them and imports these (same behaviour; the file preview adds `noopener`).
- `"defaultNonNullable": false` makes every field with a default optional in the
  generated types, also in responses: only with `ApiRead` around the response types.

## 0.1.4

### Added

- `currentAcademicYear(now?)`: the current academic year (`2026-2027`). An academic
  year starts in September, in the local time of the browser.

### Changed

- `academicYears()` is around the current academic year of `currentAcademicYear`, no
  longer around the calendar year: from January to August every list is one year back
  (in May 2026: `2024-2025`, `2025-2026`, `2026-2027`; before: `2025-2026`,
  `2026-2027`, `2027-2028`). From September to December nothing changes.

### Upgrade notes

- An app that moved `now` itself to get the September rule (e.g. the secretary's
  `statsAcademicYears`) drops that: the rule is in the core now, and both would move
  the year twice.
- The current year of a form is `currentAcademicYear()`, not an index into
  `academicYears()`.

## 0.1.3

### Changed

- Tooling: eslint 10 with the type-aware rules of the apps (`recommendedTypeChecked`,
  `no-misused-promises`), tsup 9, vitest 5, prettier 3.10. Scripts as in the apps:
  `lint`, `lint:fix`, `format`, `format:check`, `check`.
- The tests run with axios 1.21. Node 22.12 or newer (tsup 9, vitest 5).
- TypeScript stays 5.9: `openapi-typescript` (of `atsig-gen-types`) declares
  `typescript ^5`, and an install of the package from git must work without
  `--legacy-peer-deps`.
- The declarations (`.d.ts`) export the types with `export type` and `/router`, `/vue`
  read the shared types from the main entry. Same types, same code.

### Upgrade notes

- None: the API did not change. An app installs it with Node 22.12 or newer.

## 0.1.2

### Changed

- `vue-router` 5 is accepted as a peer (`^4.4.0 || ^5.0.0`), for the frontends on
  `@quasar/app-vite` 3. The tests run with vue-router 5.

### Upgrade notes

- None: vue-router 4 is still accepted and the API did not change.

## 0.1.1

### Fixed

- `createApiClient` with `refreshToken`: a request that got a 401 again after the
  session was renewed was renewed and sent again for ever (axios 1.15 copies only the
  string keys of a config when it sends a request again, and the mark of the retry was
  a Symbol). The mark is a string key now: one retry, then `onUnauthorized`.
- The tests run with axios 1.15, the version of the frontends (was 1.21).

### Upgrade notes

- Every frontend that passes `refreshToken` must move to 0.1.1. No change in the API.

## 0.1.0

First release: the infrastructure of the applicant-frontend, unchanged, so the secretary
and evaluator frontends can share it.

### Added

- Errors: `ApiError`, `toApiError`, `isApiError`, `requestConfig`, `toErrorState`,
  `fromErrorState`, `apiErrorMessage`.
- `createApiClient` with hooks for the token, the toast and the login. New and optional:
  `refreshToken`, one retry of a request after a 401.
- Roles: `GROUPS` (all the paths of `GroupEnum`), `hasGroup`, `hasAnyGroup`.
  `toSafeInternalPath`.
- TanStack Query: `createQueryClient`, `shouldRetry`, `STALE`, `USER_LIST`,
  `keepWithinScope`, `defaultError: ApiError`.
- `@atsig/frontend-core/vue`: `useFormSnapshot`, `useLoadState`, `usePageLoad`,
  `useDateFormat(locale)`, file helpers (`blobToFile` takes an optional name).
- Enums of applications-api and programmes-api as lists of values and types (the
  values of the backend), `isOneOf`, `SameValues` (the check against the generated
  types).
- Programme types (`PROGRAMME_ROUTE_TYPES`, `toApiType`, `toRouteType`,
  `isProgrammeRouteType`), `academicYears`, `isAcademicYear`.
- Pagination types and `toTablePagination` / `fromTablePagination`.
- `@atsig/frontend-core/router`: `parseQueryParam`, `parseApiQuery`, `useApiQuery`,
  `useTablePagination`.
- `atsig-gen-types`: the API types from the OpenAPI documents.

### Upgrade notes

- applicant-frontend: the modules it moves to the core keep their behaviour; its
  per-request SSR parts (`getQueryClient`, `ssrContextOf`, `setSsrStatus`, the cookie
  token) stay in the app and are passed as hooks. `useDateFormat` takes the locale
  (the store's locale ref) instead of reading the store.
- The app needs the i18n keys `common.errors.<kind>` for `apiErrorMessage`.
- The enums differ from some lists of the apps, as the backend has them: `GENDERS`
  has `Not given`, `ATTENDANCE_MODES` has `undetermined` (missing in the applicant),
  `AgentType`, `DocumentSource` and `DocumentUploadContext` are string unions (the
  secretary and evaluator have TypeScript `enum`s). A select built from a list shows
  every value: hide one in the app if it is not offered.
- `useApiQuery` (applicant): same behaviour; `setFilter` takes only a key of the
  filters (was any string) and `setPagination` takes a `PaginationUpdate` (an
  `undefined` key removes it from the URL).
- secretary and evaluator: `useTableFilterSync` is replaced by `useApiQuery` with
  `useTablePagination` (the fetch callback by a query), and the parsing in the route
  `props` by `parseApiQuery`.
