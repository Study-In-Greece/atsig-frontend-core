import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import {
  fromTablePagination,
  toTablePagination,
  type PaginationParams,
  type PaginationUpdate,
  type TablePagination,
} from '../pagination'

/**
 * The `v-model:pagination` of a QTable over the pagination of the URL: the table
 * shows `params` and `total`, and a page, size or sort it asks for goes to
 * `setPagination` (`useApiQuery`). A new page size goes back to the first page.
 */
export function useTablePagination(
  params: MaybeRefOrGetter<PaginationParams>,
  total: MaybeRefOrGetter<number | undefined>,
  setPagination: (update: PaginationUpdate) => unknown
) {
  return computed<TablePagination>({
    get: () => toTablePagination(toValue(params), toValue(total) ?? 0),
    set: (value) => {
      const update = fromTablePagination(value)
      if (update.limit !== undefined && update.limit !== toValue(params).limit) update.page = 1
      void setPagination(update)
    },
  })
}
