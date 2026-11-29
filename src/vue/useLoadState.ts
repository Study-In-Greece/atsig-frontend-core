import { computed, type Ref } from 'vue'
import type { ApiError } from '../errors'

type LoadingQuery = {
  isPending: Ref<boolean>
  error: Ref<ApiError | null>
  refetch: () => unknown
}

/**
 * The state of a page that waits for several queries (an entry and the lists of its
 * form): loading until each has data, the first error, and a retry of the failed ones.
 */
export function useLoadState(...queries: LoadingQuery[]) {
  const loading = computed(() => queries.some((query) => query.isPending.value))
  const error = computed(() => queries.find((query) => query.error.value)?.error.value ?? null)
  const retry = () => {
    for (const query of queries) if (query.error.value) void query.refetch()
  }
  return { loading, error, retry }
}
