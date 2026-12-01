import { afterEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, ref, type App } from 'vue'
import { createMemoryHistory, createRouter, type LocationQuery, type Router } from 'vue-router'
import {
  parseApiQuery,
  parseQueryParam,
  useApiQuery,
  usePreview,
  useTablePagination,
  type QueryParser,
} from '../src/router'

describe('parsers', () => {
  it('parses the usual values', () => {
    expect(parseQueryParam.string(['a', 'b'])).toBe('a')
    expect(parseQueryParam.number('12')).toBe(12)
    expect(parseQueryParam.number('x')).toBeUndefined()
    expect(parseQueryParam.number('')).toBeUndefined()
    expect(parseQueryParam.boolean('true')).toBe(true)
    expect(parseQueryParam.boolean('1')).toBe(false)
    expect(parseQueryParam.array('a')).toEqual(['a'])
    expect(parseQueryParam.numberArray(['1', 'x', '3'])).toEqual([1, 3])
  })

  it('keeps only the filters of the parsers that have a value', () => {
    interface Filters {
      q?: string | undefined
      ids?: number[]
      open?: boolean
    }
    const parsers: QueryParser<Filters> = {
      q: parseQueryParam.string,
      ids: parseQueryParam.numberArray,
      open: parseQueryParam.boolean,
    }
    const query: LocationQuery = { q: '', ids: ['1', '2'], other: 'x', open: null }
    expect(parseApiQuery(query, parsers)).toEqual({
      filters: { ids: [1, 2] },
      pagination: { page: 1, limit: 10, sort: 'id', order: 'desc' },
    })
  })

  it('takes the defaults of the page when the URL has no pagination', () => {
    const { pagination } = parseApiQuery({ page: '3' }, {}, { limit: 25, sort: 'name' })
    expect(pagination).toEqual({ page: 3, limit: 25, sort: 'name', order: 'desc' })
  })
})

interface Filters {
  q?: string | undefined
  topics?: string[]
}
const parsers: QueryParser<Filters> = {
  q: parseQueryParam.string,
  topics: parseQueryParam.array,
}

let app: App | undefined

async function setup(path: string, options: Parameters<typeof useApiQuery>[2] = {}) {
  const Page = defineComponent({ render: () => null })
  const router: Router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/search', component: Page },
      { path: '/landing', component: Page },
    ],
  })
  app = createApp(Page).use(router)
  await router.push(path)
  const api = app.runWithContext(() => useApiQuery(parsers, { limit: 20 }, options))
  return { router, api, query: () => router.currentRoute.value.query }
}

afterEach(() => {
  app = undefined
})

describe('useApiQuery', () => {
  it('reads the filters and the pagination of the URL', async () => {
    const { api } = await setup('/search?q=law&topics=Arts&topics=Health&page=2')
    expect(api.params.value.filters).toEqual({ q: 'law', topics: ['Arts', 'Health'] })
    expect(api.params.value.pagination).toMatchObject({ page: 2, limit: 20 })
    expect(api.hasActiveFilters.value).toBe(true)
  })

  it('a filter goes back to the first page and empty values leave the URL', async () => {
    const { api, query } = await setup('/search?q=law&page=4')
    await api.setFilter('topics', ['Arts'])
    expect(query()).toEqual({ q: 'law', topics: ['Arts'], page: '1' })
    await api.setFilter('q', '')
    expect(query()).toEqual({ topics: ['Arts'], page: '1' })
  })

  it('removes one value of an array filter, and the filter when it empties', async () => {
    const { api, query } = await setup('/search?topics=Arts&topics=Health')
    await api.removeArrayItem('topics', 'Arts')
    expect(query()).toEqual({ topics: ['Health'], page: '1' })
    await api.removeArrayItem('topics', 'Health')
    expect(query()).toEqual({ page: '1' })
  })

  it('the pagination keeps the filters; clearing removes everything', async () => {
    const { api, query } = await setup('/search?q=law')
    await api.setPagination({ page: 3, sort: 'name', order: 'asc' })
    expect(query()).toEqual({ q: 'law', page: '3', sort: 'name', order: 'asc' })
    await api.setPagination({ sort: undefined, order: undefined })
    expect(query()).toEqual({ q: 'law', page: '3' })
    await api.setLimit(50)
    expect(query()).toEqual({ q: 'law', page: '1', limit: '50' })
    await api.clearAllFilters()
    expect(query()).toEqual({})
    expect(api.hasActiveFilters.value).toBe(false)
  })

  it('a landing page keeps its page here and opens the search for a filter', async () => {
    const options = { base: () => ({ topics: 'Law Sciences' }), leaveTo: () => '/search' }
    const { api, router, query } = await setup('/landing', options)
    expect(api.params.value.filters).toEqual({ topics: ['Law Sciences'] })
    await api.setPage(2)
    expect(router.currentRoute.value.path).toBe('/landing')
    expect(query()).toEqual({ page: '2' })
    await api.setFilter('q', 'tax')
    expect(router.currentRoute.value.path).toBe('/search')
    expect(query()).toEqual({ topics: 'Law Sciences', q: 'tax', page: '1' })
  })
})

describe('useTablePagination', () => {
  it('shows the URL pagination and writes what the table asks', async () => {
    const { api, query } = await setup('/search?page=2&sort=name&order=asc')
    const total = ref(95)
    const pagination = useTablePagination(
      () => api.params.value.pagination,
      total,
      (update) => api.setPagination(update)
    )
    expect(pagination.value).toEqual({
      page: 2,
      rowsPerPage: 20,
      sortBy: 'name',
      descending: false,
      rowsNumber: 95,
    })
    pagination.value = { ...pagination.value, sortBy: 'id', descending: true }
    await new Promise((resolve) => setTimeout(resolve))
    expect(query()).toEqual({ page: '2', limit: '20', sort: 'id', order: 'desc' })
    // A new page size goes back to the first page
    pagination.value = { ...pagination.value, rowsPerPage: 50 }
    await new Promise((resolve) => setTimeout(resolve))
    expect(query()).toMatchObject({ page: '1', limit: '50' })
  })
})

describe('usePreview', () => {
  async function preview(path: string) {
    const Page = defineComponent({ render: () => null })
    const router: Router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/list', component: Page }],
    })
    const host = createApp(Page).use(router)
    await router.push(path)
    const api = host.runWithContext(() => usePreview())
    return { router, ...api }
  }

  it('reads the row open from the URL, only a whole positive number', async () => {
    expect((await preview('/list?preview=7')).id.value).toBe(7)
    expect((await preview('/list')).id.value).toBeNull()
    expect((await preview('/list?preview=abc')).id.value).toBeNull()
    expect((await preview('/list?preview=0')).id.value).toBeNull()
    expect((await preview('/list?preview=1.5')).id.value).toBeNull()
  })

  it('opens a row in a new entry, keeping the filters', async () => {
    const { router, open, id } = await preview('/list?q=abc')
    open(5)
    await router.isReady()
    await new Promise((resolve) => setTimeout(resolve))
    expect(router.currentRoute.value.query).toEqual({ q: 'abc', preview: '5' })
    expect(id.value).toBe(5)
  })

  it('opening the same row again closes it, and closing keeps the filters', async () => {
    const { router, open, id } = await preview('/list?q=abc&preview=5')
    open(5)
    await new Promise((resolve) => setTimeout(resolve))
    expect(id.value).toBeNull()
    expect(router.currentRoute.value.query).toEqual({ q: 'abc' })
  })

  it('also closes the extra keys of the row (e.g. its type)', async () => {
    const { router, open } = await preview('/list?preview=5&preview_type=msc')
    open(5, { preview_type: 'msc' })
    await new Promise((resolve) => setTimeout(resolve))
    expect(router.currentRoute.value.query).toEqual({})
  })
})
