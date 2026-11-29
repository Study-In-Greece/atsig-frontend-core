import { ref, shallowRef } from 'vue'
import { toApiError, type ApiError } from '../errors'

/**
 * Loading state of a page: the page shows <PageLoadState> while it loads, and the
 * load error in the same place if it fails (no toast, no Error page).
 *
 * The API calls of `load` should not show their own toast (`skipErrorHandling`,
 * passed as `{ silent: true }` to the services). Only the latest run updates the
 * state, so overlapping runs (a route change during a load) cannot clear it early.
 */
export function usePageLoad(load: () => Promise<unknown>) {
  const isLoading = ref(true)
  const error = shallowRef<ApiError | null>(null)
  let lastRun = 0

  async function reload() {
    const run = ++lastRun
    isLoading.value = true
    error.value = null
    try {
      await load()
    } catch (e) {
      if (run !== lastRun) return
      const apiError = await toApiError(e)
      if (apiError.kind === 'cancelled') return
      if (apiError.kind === 'unknown') console.error(e)
      error.value = apiError
    } finally {
      if (run === lastRun) isLoading.value = false
    }
  }

  return { isLoading, error, reload }
}
