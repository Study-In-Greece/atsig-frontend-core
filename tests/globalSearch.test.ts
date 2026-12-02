import { nextTick } from 'vue'
import { describe, expect, it } from 'vitest'

import { useGlobalSearch } from '../src/vue'

// A search the test answers (or fails) when it wants
function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}
const settle = async () => {
  await nextTick()
  await new Promise((done) => setTimeout(done, 0))
}

describe('useGlobalSearch', () => {
  it('does not search below the shortest term, and closes the menu', async () => {
    const asked: string[] = []
    const search = useGlobalSearch([
      { key: 'a', search: (q: string) => (asked.push(q), Promise.resolve([1])) },
    ])
    search.term.value = 'x'
    await settle()
    expect(asked).toEqual([])
    expect(search.open.value).toBe(false)

    search.term.value = 'xy'
    await settle()
    expect(asked).toEqual(['xy'])
    expect(search.open.value).toBe(true)
    expect(search.results.value).toEqual({ a: [1] })
    expect(search.hasResults.value).toBe(true)
    expect(search.loading.value).toBe(false)

    search.term.value = null // the field was cleared
    await settle()
    expect(search.open.value).toBe(false)
  })

  it('keeps only the answer of the latest term', async () => {
    const first = deferred<string[]>()
    const second = deferred<string[]>()
    const search = useGlobalSearch([
      { key: 'a', search: (q: string) => (q === 'old' ? first.promise : second.promise) },
    ])
    search.term.value = 'old'
    await nextTick()
    search.term.value = 'new'
    await nextTick()
    second.resolve(['new result'])
    await settle()
    first.resolve(['old result']) // slower, and older
    await settle()
    expect(search.results.value).toEqual({ a: ['new result'] })
    expect(search.loading.value).toBe(false)
  })

  it('shows what a group found when another failed, and fails only when all do', async () => {
    const some = useGlobalSearch([
      { key: 'a', search: () => Promise.resolve([1, 2]) },
      { key: 'b', search: () => Promise.reject(new Error('down')) },
    ])
    some.term.value = 'ab'
    await settle()
    expect(some.results.value).toEqual({ a: [1, 2], b: [] })
    expect(some.failed.value).toBe(false)

    const none = useGlobalSearch([
      { key: 'a', search: () => Promise.reject(new Error('down')) },
      { key: 'b', search: () => Promise.reject(new Error('down')) },
    ])
    none.term.value = 'ab'
    await settle()
    expect(none.failed.value).toBe(true)
    expect(none.hasResults.value).toBe(false)
  })

  it('opens the menu again for a term already typed, only when it is long enough', async () => {
    const search = useGlobalSearch([{ key: 'a', search: () => Promise.resolve([]) }], {
      minLength: 3,
    })
    search.term.value = 'abc'
    await settle()
    search.open.value = false
    search.openIfTerm()
    expect(search.open.value).toBe(true)
    search.term.value = 'ab'
    search.openIfTerm()
    expect(search.open.value).toBe(false)
  })
})
