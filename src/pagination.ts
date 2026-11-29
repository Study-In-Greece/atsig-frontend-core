export type SortOrder = 'asc' | 'desc'

/** The page of a list request (`page`, `limit`, `sort`, `order` of the APIs) */
export interface PaginationParams {
  page: number
  limit: number
  sort?: string
  order?: SortOrder
}

/** A page of a list (`PaginatedResponse` of atsig-common) */
export interface PaginatedResponse<T> {
  total: number
  page: number
  limit: number
  items: T[]
  has_next: boolean
  has_previous: boolean
}

/** The pagination of a QTable (`v-model:pagination`), without importing Quasar */
export interface TablePagination {
  page?: number
  rowsPerPage?: number
  sortBy?: string | null
  descending?: boolean
  rowsNumber?: number
}

/** The pagination of the request, as the QTable shows it (`total`: all the rows) */
export function toTablePagination(params: PaginationParams, total: number): TablePagination {
  return {
    page: params.page,
    rowsPerPage: params.limit,
    sortBy: params.sort ?? null,
    descending: params.order === 'desc',
    rowsNumber: total,
  }
}

/** A change of the pagination: an `undefined` key is removed (its default applies) */
export interface PaginationUpdate {
  page?: number
  limit?: number
  sort?: string | undefined
  order?: SortOrder | undefined
}

/**
 * What the QTable asks (a page, its size, a column sort) as a change of the pagination.
 * A sort removed in the table (no `sortBy`) sets `sort` and `order` to undefined: the
 * default sort of the page applies again.
 */
export function fromTablePagination(value: TablePagination): PaginationUpdate {
  const update: PaginationUpdate = {}
  if (value.page) update.page = value.page
  if (value.rowsPerPage !== undefined) update.limit = value.rowsPerPage
  update.sort = value.sortBy || undefined
  update.order = value.sortBy ? (value.descending ? 'desc' : 'asc') : undefined
  return update
}
