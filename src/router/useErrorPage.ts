import { toValue, watch, type MaybeRefOrGetter } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import type { ApiError } from '../errors'

/** What the page of an error shows: its status and which message */
export type ErrorPageKind = 'nothingHere' | 'forbidden' | 'notFound' | 'server' | 'unknown'

type QueryValue = string | null | undefined | (string | null)[]
const first = (value: QueryValue) => (Array.isArray(value) ? value[0] : value)

/**
 * The status and the message of the page of an error, from the query of its address:
 * `?status=<n>` (a page that could not load its data, see `useErrorPage`), or
 * `?reason=forbidden` (a page of a role the user does not have, a router guard); neither:
 * an address that does not exist.
 */
export function resolveErrorPage(query: { status?: QueryValue; reason?: QueryValue }): {
  status: number
  kind: ErrorPageKind
} {
  const status = Number(first(query.status)) || 0
  if (!status) {
    return first(query.reason) === 'forbidden'
      ? { status: 403, kind: 'forbidden' }
      : { status: 404, kind: 'nothingHere' }
  }
  if (status === 403) return { status, kind: 'forbidden' }
  if (status === 404) return { status, kind: 'notFound' }
  return { status, kind: status >= 500 ? 'server' : 'unknown' }
}

/**
 * The page could not load its main data (a call, an application, a profile): the page of
 * the error takes its place, at the same address, with the status in its query. Any
 * other failure of a page (a photo, a file, a change) is a toast of the API client.
 *
 * The app has a route named `Error` that takes `params.catchAll` (the path split in
 * parts) and shows `ErrorPage` of `@atsig/frontend-core/ui`.
 */
export function useErrorPage(error: MaybeRefOrGetter<ApiError | null | undefined>) {
  const router = useRouter()
  const route = useRoute()

  watch(
    () => toValue(error),
    (failure) => {
      if (!failure) return
      void router.replace({
        name: 'Error',
        params: { catchAll: route.path.substring(1).split('/') },
        query: { status: failure.status ?? 0 },
      })
    },
    { immediate: true }
  )
}
