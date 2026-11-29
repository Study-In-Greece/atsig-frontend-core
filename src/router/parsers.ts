import type { LocationQuery, LocationQueryValue } from 'vue-router'
import type { PaginationParams, SortOrder } from '../pagination'

/** One parser per filter: the raw value of the URL to the value of the filter */
export type QueryParser<T> = {
  [K in keyof T]: (value: string | string[] | undefined) => T[K]
}

function normalizeQueryValue(
  value: LocationQueryValue | LocationQueryValue[] | undefined
): string | string[] | undefined {
  if (value == null) return undefined

  if (Array.isArray(value)) {
    const cleaned = value.filter((v): v is string => typeof v === 'string')
    return cleaned.length ? cleaned : undefined
  }

  return value
}

/** The parsers of the usual filters (a repeated key gives an array) */
export const parseQueryParam = {
  string: (v: string | string[] | undefined): string | undefined => {
    if (Array.isArray(v)) v = v[0]
    return v ?? undefined
  },

  number: (v: string | string[] | undefined): number | undefined => {
    if (Array.isArray(v)) v = v[0]
    if (!v) return undefined
    const n = Number(v)
    return isNaN(n) ? undefined : n
  },

  boolean: (v: string | string[] | undefined): boolean => {
    if (Array.isArray(v)) v = v[0]
    return v === 'true'
  },

  array: (v: string | string[] | undefined): string[] => {
    if (!v) return []
    return Array.isArray(v) ? v : [v]
  },

  numberArray: (v: string | string[] | undefined): number[] => {
    const arr = !v ? [] : Array.isArray(v) ? v : [v]
    return arr.map(Number).filter((n) => !isNaN(n))
  },
}

/**
 * The filters of the URL: only the keys of the parsers, and only those with a value (a
 * key missing from the URL is missing here too: the keys of `TFilters` are optional)
 */
export function parseFiltersFromRouterQuery<TFilters>(
  routerQuery: LocationQuery,
  parsers: QueryParser<TFilters>
): TFilters {
  const filters = {} as TFilters
  for (const key in parsers) {
    const value = normalizeQueryValue(routerQuery[key])
    if (value !== undefined && value !== '') {
      filters[key] = parsers[key](value)
    }
  }
  return filters
}

/** `page`, `limit`, `sort`, `order` of the URL, with the defaults of the page */
export function parsePaginationFromRouterQuery(
  routerQuery: LocationQuery,
  defaults: Partial<PaginationParams> = {}
): PaginationParams {
  const page = parseQueryParam.number(normalizeQueryValue(routerQuery.page))
  const limit = parseQueryParam.number(normalizeQueryValue(routerQuery.limit))
  const sort = parseQueryParam.string(normalizeQueryValue(routerQuery.sort))
  const order = parseQueryParam.string(normalizeQueryValue(routerQuery.order))

  return {
    page: page ?? defaults.page ?? 1,
    limit: limit ?? defaults.limit ?? 10,
    sort: sort ?? defaults.sort ?? 'id',
    order: (order as SortOrder | undefined) ?? defaults.order ?? 'desc',
  }
}

/** The filters and the pagination of the URL */
export function parseApiQuery<TFilters>(
  routerQuery: LocationQuery,
  parsers: QueryParser<TFilters>,
  paginationDefaults?: Partial<PaginationParams>
) {
  return {
    pagination: parsePaginationFromRouterQuery(routerQuery, paginationDefaults),
    filters: parseFiltersFromRouterQuery<TFilters>(routerQuery, parsers),
  }
}
