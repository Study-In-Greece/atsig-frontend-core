# atsig-frontend-core

The shared infrastructure of the AtSiG Vue frontends (applicant, secretary, evaluator),
and, through `/shared`, of the admin (React):
the API client and its errors, roles, safe redirects, the TanStack Query defaults, the
enums of the APIs, the URL query of the lists, a few composables, the generator of
the API types, and the Vue components and the design of the apps (`/ui`). Only what is
needed by more than one frontend and already proven in one of them.

## Install

```json
"@atsig/frontend-core": "github:Study-In-Greece/atsig-frontend-core#0.4.0"
```

npm builds the package on install (`prepare`). A Vue app lists in its own dependencies
`axios ^1.13`, `vue ^3.5`, `@tanstack/vue-query ^5`, and `vue-router ^4.4 || ^5` for
`/router` (optional peers; `@tanstack/vue-query` is not declared as one, see the changelog
of 0.4.0). An app without Vue (the admin) imports only
`/shared` and uses `atsig-gen-types`. Tags have no `v` prefix; an upgrade is a new tag in
the dependency of each frontend (one release, one bump per repo).

## What's inside

### `@atsig/frontend-core/shared`

What needs no framework and no other package: roles, redirects, the enums and their keys,
`ApiRead`, programme types, academic years, pagination, upload limits, links and the
profile of an applicant. The main entry exports all of it too.

### `@atsig/frontend-core`

- **Errors** — `ApiError` (`kind`, `status`, `detail`, `issues`, `retryable`),
  `toApiError`, `isApiError`, `RequestOptions` / `requestConfig` (`silent` → no
  `onError`, `signal`), `toErrorState` / `fromErrorState` (an error as plain data),
  `apiErrorMessage(error, t)` (the API `detail` for request errors, otherwise the app's
  `common.errors.<kind>` text).
- **API client** — `createApiClient({ baseURL, getToken, refreshToken, onUnauthorized,
onError })`: timeouts (30 s, 5 min for uploads and downloads), every error an
  `ApiError`, one place for errors (`onUnauthorized` on 401, `onError` otherwise unless
  `skipErrorHandling`, nothing for a cancelled request). With `refreshToken`, a 401
  renews the session and sends the request once more before `onUnauthorized`.
- **Roles** — `GROUPS` (the Keycloak group paths of `GroupEnum`, atsig-common),
  `hasGroup` (the group or a child, never a substring), `hasAnyGroup` (roles add up).
- **Redirects** — `toSafeInternalPath(raw, fallback)`: for every `next` or
  `redirect_after_login` before it reaches the router.
- **TanStack Query** — `createQueryClient({ server })` (retry twice only on network or
  server errors, never on a server render; no refetch on focus by default), `STALE`,
  `USER_LIST` (the lists of the user), `keepWithinScope`, and `defaultError: ApiError`
  for every query and mutation.
- **Enums of the APIs** — one list of values (`as const`, the options of a select) and
  its type per backend enum, with the values and order of the backend:
  `SECRETARY_STATUSES` / `SecretaryStatus`, `APPLICANT_STATUSES`, `ATTENDANCE_MODES`,
  `GENDERS`, `PROGRAMME_API_TYPES`, `LANGUAGES`, `TOPICS`, ... (`src/enums.ts`).
  `isOneOf(values, raw)` checks a raw value (e.g. of the URL). The labels are the
  app's (i18n).
- **Programme types** — `PROGRAMME_ROUTE_TYPES` (`msc`, `bsc`, `short`), `toApiType`,
  `toRouteType`, `isProgrammeRouteType`.
- **Academic years** — an academic year starts in September (local time of the
  browser). `currentAcademicYear(now?)` (November 2026: `2026-2027`, May 2026:
  `2025-2026`), `academicYears({ before, after, now })` around it, oldest first
  (November 2026: `2025-2026`, `2026-2027`, `2027-2028`), `isAcademicYear`.
- **Pagination** — `PaginationParams`, `PaginatedResponse<T>`, `SortOrder`,
  `toTablePagination` / `fromTablePagination` (the `pagination` of a QTable, without
  importing Quasar).
- **Links** — `webUrl(value)`: a value typed by someone else as a web address (only
  http/https with a host, so `javascript:` never becomes a link).
- **Profile of an applicant** — `ApplicantProfileData` (what `ApplicantProfileView`
  shows; the `ApplicantCompleteRead` of the applications-api fits), `applicantProfileLinks`
  (LinkedIn, Google Scholar, Scopus that are web addresses), `phoneDigits`.

#### Enums and the generated types

The lists are written by hand from the backend; each app checks them against its
generated types, so a change of an enum in the backend fails `vue-tsc` after
`npm run gen:types`:

```ts
import { SECRETARY_STATUSES, type SameValues, type SecretaryStatus } from '@atsig/frontend-core'
import type { components } from 'src/types/api/applications-api'

type Api = components['schemas']
export const enumChecks: [SameValues<SecretaryStatus, Api['SecretaryStatus']>] = [true]
```

A mismatch is a release of the core with the new values (and a `CHANGELOG.md` entry).

#### Labels of the enums

The labels live in the i18n of each app, under `enums.<name>.<key>`: `ENUM_VALUES` (the
name of each enum and its values), `messageKey(value)` (the key of a value: "Short
Term" -> `short_term`, "Runner up" -> `runner_up`) and, in `/vue`, `useEnumLabels`.

#### Uploads

The limit of the APIs: `MAX_UPLOAD_MB` (5) / `MAX_UPLOAD_BYTES`, `isFileTooLarge(file,
maxBytes?)`, `hasAllowedExtension(file, ['.pdf', ...])`. A record with a file that may
fail on its own: `withPartialSave(saved, upload)` throws a `PartialSaveError` that
carries the saved record when only the upload fails, and `saveOrRetry(data, create,
update)` keeps its `id` in `data` (returns `null`), so the next save updates the same
record instead of creating a second one.

#### Types of a response

`ApiRead<T>` (a type): a schema of the generated types as the API sends it. FastAPI
writes every field of a response, also those the OpenAPI marks optional (a default):
`ApiRead` makes every field present, at every depth (a `null` stays). Only for the types
of a response.

### `@atsig/frontend-core/vue`

`useFormSnapshot` (a form copies its data once), `useLoadState` (one state for several
queries), `usePageLoad`, `useDateFormat(locale)`, `blobToFile`,
`downloadFileFromBlob`, `getIframeUrlFromBlob`, and
`useEnumLabels(i18n, { prefix })`: `label(name, value)`, `labels(name, values)` and
`options(name, { exclude })` (the options of a select, in the order of the API). `i18n`
is the app's `useI18n()` (the core does not depend on vue-i18n); a value without a
label is shown as it is.

Also: `useApplicationStatus(i18n)` (`applicationStatus`, `secretaryStatus`,
`applicantStatus`: `{ label, color }` of a badge, the label from the `enums` messages),
`useCallStatus(i18n, { prefix })` (`callStatus(call)`: archived, hidden, open or closed, from
`<prefix>.status_*`), `useGlobalSearch(groups, { minLength })` (the logic of the search of
the bar) and `createKeycloakSession(keycloak, { silentCheckSsoRedirectUri })`:

```ts
const keycloak = new Keycloak({ url, realm, clientId }) // keycloak-js, the app's
export const session = createKeycloakSession(keycloak, { silentCheckSsoRedirectUri })
await session.init() // in a boot file: a session, or the login of Keycloak
export const api = createApiClient({ baseURL, ...session.apiHooks, onError })
session.kc.tokenParsed // the user of the token (reactive)
```

`apiHooks` gives the token of a request (renewed when it expires soon), the renewal and
retry of a 401, and one logout for several 401 together.

```ts
const { label, options } = useEnumLabels(useI18n())
label('programme_type', 'Short Term') // the message enums.programme_type.short_term
options('language', { exclude: ['Russian'] })
```

### `@atsig/frontend-core/ui`

The components of the apps and their design. Needs Quasar and (for the links of the lists
and the menu) vue-router. The components are built (`dist/ui`), not compiled by the app.

- **Components** — `AppShell` (bar, menu, panel and footer; slots `search` and the page),
  `PageLoadState`, `ListPage` (title, count, views, toolbar, table, preview),
  `DataTable` (`DataColumn`: `link`, `required`; paged by the server through
  `v-model:pagination`, or `local` with `filter` for a list the app has whole),
  `PreviewPanel`, `ListSearch`, `FilterChip`, `ViewTabs`, `ActionMenu`, `RecordLayout`,
  `RecordCard`, `ProfileHeader` and `ProfileNamesCard` (the profile of the signed-in user:
  who they are, and the change of their names with `save`), `GlobalSearch` (the search of the bar: `groups` of `defineSearchGroup`),
  `ApplicantProfileView` (the profile of an applicant; events `openFile(key)` and
  `downloadFolder`), `ErrorPage` (the `Error` route), `FilePreviewDialog` (a document fills almost the whole screen, an image keeps its
  proportions), `FileButton` and `EmailLink` (an email that wraps before its "@").
- **Texts** — once, in a boot file: `app.use(AtsigUi, { labels: createUiLabels(i18n.global) })`.
  `createUiLabels` builds the `UiLabels` (`errorText`, `retry`, `pageLoad`, `list`, `shell`
  and the groups `filePreview`, `search`, `errorPage`, `applicantProfile`, `profile`, `enumLabel`) from
  the messages of the app, with the keys below; or give a `UiLabels` by hand. A component
  without its texts fails with a message that says so.

  | Group                    | Keys of the app                                                                                                                                                                                                                                         |
  | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `errorText`, `errorPage` | `common.errors.*` (`bad_request` … `unknown`), `common.error_page.nothing_here`, `common.error_page.home`                                                                                                                                               |
  | `retry`, `pageLoad`      | `common.retry`, `common.page_load.*`, `common.menu.dashboard` (the link home)                                                                                                                                                                           |
  | `list`                   | `common.list.*` (`results` with the plural: `"{count} a                                                                                                                                                                                                 | {count} b"`) |
  | `shell`                  | `common.menu.open`, `.expand`, `.collapse`, `.login`                                                                                                                                                                                                    |
  | `search`                 | `common.search.placeholder`, `.loading`, `.failed`, `common.list.empty`                                                                                                                                                                                 |
  | `filePreview`            | `common.file_preview`, `common.list.close_preview`                                                                                                                                                                                                      |
  | `applicantProfile`       | `applicant.*` (`photo`, `cv`, `folder`, `details`, `email`, `phone`, `birth`, `gender`, `nationalities`, `id_number`, `sections.*`, `none`, `grade`, `dissertation`, `dissertation_file`, `file`, `score`, `now`, `expires`, `no_expiry`, `credential`) |
  | `profile`                | `common.profile.*` (`personal`, `first_name`, `last_name`, `email`, `email_readonly`, `name_required`, `updated`, `edit`, `cancel`, `save`)                                                                                                             |
  | `enumLabel`              | `enums.<name>.<key>` (see `useEnumLabels`)                                                                                                                                                                                                              |

- **Design** — `import '@atsig/frontend-core/ui.css'` (in the `css` of `quasar.config`,
  after Quasar's, before the app's own) and, in `src/css/quasar.variables.scss`,
  `@forward '@atsig/frontend-core/scss/variables';` (the palette: Quasar builds its
  colours from it). The app brings the font (Manrope) and lists
  `@atsig/frontend-core/ui` in `optimizeDeps.include`. The CSS also has what the components
  use: `.sig-global-search`, `.sig-item-row`, `.sig-document`, `.sig-file-preview`,
  `.sig-error-status`. It sets the sizes of Quasar's fields too: 13px for the label of a
  filled field and for hints and errors, 46px for a dense outlined field.

### `@atsig/frontend-core/quasar`

What needs Quasar (an optional peer dependency): `useFilePreview()` — `openFile(url)`
shows a file in a dialog (`iframeUrl`, `previewDialog`), or in a new tab on a phone
(with `noopener`: a signed URL gets no access to the page); `openBlob(blob)`,
`closePreview()`. `notifyApiError(t)` — the `onError` of `createApiClient` as a toast. `useFileUpload({ maxSizeMB?, allowedExtensions?, messages })` — the
limits of a `q-file` (`maxSizeBytes`, `acceptString`), `handleRejected` for its
`@rejected` and `validateFile(file)`, each with a message of the app
(`messages.tooLarge(name, size)`, `messages.wrongType(name)`).

### `@atsig/frontend-core/router`

The filters and the pagination of a list live in the URL (needs `vue-router`, an
optional peer dependency):

- `parseQueryParam` (`string`, `number`, `boolean`, `array`, `numberArray`),
  `QueryParser<T>`, `parseApiQuery(query, parsers, defaults)` (also for the `props` of
  a route).
- `useApiQuery(parsers, defaults, { base, leaveTo })` — `params` (filters and
  pagination), `setFilter` / `setFilters` (back to page 1), `setPage`, `setLimit`,
  `setPagination`, `removeArrayItem`, `clearAllFilters`, `hasActiveFilters`. Empty
  values leave the URL. With `base` (a landing page) a filter change opens `leaveTo`.
- `useTablePagination(params, total, setPagination)` — the `v-model:pagination` of a
  QTable over the URL. The data come from a query keyed by `params`.
- `usePreview(param?)` — the row of a list open in its preview, kept in the URL
  (`?preview=<id>`): `id`, `open(id, extra?)` (the same row again closes it), `close()`.
- `useErrorPage(error)` — a page that could not load its main data is replaced by the
  `Error` route (a route named `Error` with `params.catchAll`, showing `ErrorPage`), at the
  same address, with `?status=` in the query; `resolveErrorPage(query)` is what the page
  reads (`?status=<n>`, or `?reason=forbidden` from a guard).

### `atsig-gen-types`

Writes the TypeScript types of the APIs from their OpenAPI documents. The app has
`atsig-types.config.json`:

```json
{ "out": "src/types/api", "baseUrl": "http://localhost:8000", "apis": ["programmes-api"] }
```

and a script `"gen:types": "atsig-gen-types"`, run with the dev stack up. The files are
committed with the app; run it again after a change of an API schema. They are written
in the app's prettier style; generated code is not linted, so the app's
`eslint.config.js` ignores the folder (`ignores: ['src/types/api/']`).

`"defaultNonNullable"` (default `true`, as openapi-typescript): a field with a default is
required, also in a request body, where the API fills it. With `false` it stays
optional everywhere; wrap the types of a response in `ApiRead`.

## Develop

```bash
npm install          # also builds dist/
npm test             # vitest: pure logic, no browser or network
npm run check && npm run typecheck && npm run build   # check = eslint (also .vue) + prettier; build = tsup + the components (vite)
```

Every change comes with its test and a `CHANGELOG.md` entry (Added / Fixed / Upgrade
notes). Semver as atsig-common: patch = fixes, minor = new public API (backward
compatible); a change of behaviour of an existing API is written in the changelog.
