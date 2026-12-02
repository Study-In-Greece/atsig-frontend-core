import type { RouteLocationRaw } from 'vue-router'

/** A group of the results of the search of the bar (`GlobalSearch`) */
export interface SearchGroup<T = unknown> {
  key: string
  /** The heading of the group */
  title: string
  /** The icon of each item */
  icon: string
  /** The items for a term (the app caps them, e.g. 5) */
  search: (term: string) => Promise<readonly T[]>
  /** The page an item opens */
  to: (item: T) => RouteLocationRaw
  label: (item: T) => string
  caption?: (item: T) => string | undefined
  /** A key of an item (default: its position) */
  itemKey?: (item: T) => string | number
}

/** Types one group by its items; the list of the groups of the app is `SearchGroup[]` */
export function defineSearchGroup<T>(group: SearchGroup<T>): SearchGroup {
  return group as unknown as SearchGroup
}
