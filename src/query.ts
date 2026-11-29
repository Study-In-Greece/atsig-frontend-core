import { QueryClient } from '@tanstack/vue-query'
import { ApiError, type ApiErrorKind } from './errors'

// Every error of a query or a mutation is an ApiError: the interceptor of
// createApiClient rejects with one. Typed once here for every app.
declare module '@tanstack/vue-query' {
  interface Register {
    defaultError: ApiError
  }
}

/** How long data stays fresh (no request when a page shows it again) */
export const STALE = {
  /** The default */
  default: 30_000,
  /** The public catalogue: programmes, universities, calls */
  catalogue: 5 * 60_000,
  /** Lists of options (countries, cities, languages, settings): once per visit */
  options: Infinity,
  /**
   * The data of the user (profile, applications): checked again almost at once, but
   * not right after a server sent it with the page (no second request on hydrate)
   */
  user: 5_000,
} as const

/**
 * A list of the signed-in user (a private page): checked again almost at once, and
 * fresh when they come back to the tab. Spread into the options of the query; its
 * `enabled` stays with each list.
 */
export const USER_LIST = { staleTime: STALE.user, refetchOnWindowFocus: true } as const

// Errors worth a second try: the network or the server, never an answer of the API
// about the request itself (4xx)
const RETRIED_KINDS: ReadonlySet<ApiErrorKind> = new Set([
  'network',
  'timeout',
  'server',
  'unavailable',
])

/** At most two more tries, only for a network or server error */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  return failureCount < 2 && error instanceof ApiError && RETRIED_KINDS.has(error.kind)
}

/**
 * The QueryClient of an app. `server`: a client of a server rendering (one per
 * request), which never retries: the page answers fast, with the status of the error.
 */
export function createQueryClient(options: { server?: boolean } = {}): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE.default,
        // Only the lists of the user ask for it (USER_LIST): a form is never reloaded
        // under the hands of someone typing
        refetchOnWindowFocus: false,
        retry: options.server ? false : shouldRetry,
      },
      mutations: { retry: false },
    },
  })
}

/**
 * placeholderData of a list: another page or filter of the same list keeps the
 * current results (dimmed) while the new ones load; the list of another scope (another
 * page that shows such a list) never shows: its skeleton does. `index`: where the
 * scope is in the key (`['programmes', 'list', scope, params]`: 2).
 */
export const keepWithinScope =
  (scope: string, index = 2) =>
  <T>(previous: T | undefined, previousQuery?: { queryKey: readonly unknown[] }) =>
    previousQuery?.queryKey[index] === scope ? previous : undefined
