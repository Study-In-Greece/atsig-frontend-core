import { computed } from 'vue'
import {
  type LocationQuery,
  type LocationQueryRaw,
  type RouteLocationRaw,
  useRoute,
  useRouter,
} from 'vue-router'
import type { PaginationParams, PaginationUpdate } from '../pagination'
import { parseApiQuery, type QueryParser } from './parsers'

// Kept on a page with base filters (a landing page): any other change leaves it
const PAGE_KEYS = ['page', 'limit']

export interface ApiQueryOptions {
  /**
   * Filters the page itself sets (a landing page of the search), merged under the
   * query of the URL. Changing any of them, or any other filter, opens `leaveTo` with
   * all the filters in its query; only the page and its size stay on this URL.
   */
  base?: () => LocationQuery | undefined
  leaveTo?: () => RouteLocationRaw
}

function isEmpty(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  )
}

/**
 * The filters and the pagination of a list live in the URL: `params` reads them (with
 * the parsers and the defaults of the page), the setters write them. A change of a
 * filter goes back to the first page; empty values leave the URL.
 */
export function useApiQuery<TFilters>(
  parsers: QueryParser<TFilters>,
  paginationDefaults?: Partial<PaginationParams>,
  options: ApiQueryOptions = {}
) {
  const router = useRouter()
  const route = useRoute()

  const query = computed<LocationQuery>(() => ({ ...options.base?.(), ...route.query }))

  const params = computed(() => parseApiQuery<TFilters>(query.value, parsers, paginationDefaults))

  const updateUrl = async (newParams: Record<string, unknown>, patch = true) => {
    const nextQuery: Record<string, unknown> = patch
      ? { ...query.value, ...newParams }
      : { ...newParams }

    const cleanQuery: LocationQueryRaw = {}
    Object.entries(nextQuery).forEach(([key, val]) => {
      if (!isEmpty(val)) {
        cleanQuery[key] = Array.isArray(val) ? val.map(String) : String(val)
      }
    })

    const base = options.base?.()
    if (!base) return router.push({ query: cleanQuery })

    // A landing page: the page and its size stay here (without the base filters in
    // the URL); a filter change opens the normal search with every filter
    const leaves = !patch || Object.keys(newParams).some((key) => !PAGE_KEYS.includes(key))
    if (leaves && options.leaveTo) {
      const target = options.leaveTo()
      return router.push(
        typeof target === 'string'
          ? { path: target, query: cleanQuery }
          : { ...target, query: cleanQuery }
      )
    }
    const ownQuery: LocationQueryRaw = {}
    Object.entries(cleanQuery).forEach(([key, val]) => {
      if (!(key in base)) ownQuery[key] = val
    })
    return router.push({ query: ownQuery })
  }

  const setFilter = (key: keyof TFilters & string, val: unknown) =>
    updateUrl({ [key]: val, page: 1 })

  const setFilters = (filters: Partial<TFilters>) =>
    updateUrl({ ...(filters as Record<string, unknown>), page: 1 })

  const setPagination = (pagination: PaginationUpdate) => updateUrl({ ...pagination })

  const setPage = (page: number) => updateUrl({ page })

  const setLimit = (limit: number) => updateUrl({ limit, page: 1 })

  const clearAllFilters = () => updateUrl({}, false)

  /** Removes one value of an array filter (the filter leaves the URL when it empties) */
  const removeArrayItem = async <K extends keyof TFilters & string>(key: K, value: unknown) => {
    const current = params.value.filters[key]
    if (!Array.isArray(current)) return
    const remaining = current.filter((item) => String(item) !== String(value))
    await setFilter(key, remaining.length > 0 ? remaining : undefined)
  }

  const hasActiveFilters = computed(() => Object.keys(params.value.filters as object).length > 0)

  return {
    params,
    setFilter,
    setFilters,
    setPage,
    setLimit,
    clearAllFilters,
    removeArrayItem,
    hasActiveFilters,
    setPagination,
  }
}
