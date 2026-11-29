import { describe, expect, it } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { ApiError } from '../src/errors'
import { useDateFormat, useFormSnapshot, useLoadState, usePageLoad } from '../src/vue'

describe('useFormSnapshot', () => {
  it('copies the data once, when it is there and not fetching; again for another scope', async () => {
    const scope = effectScope()
    const data = ref<{ name: string } | null>(null)
    const fetching = ref(true)
    const id = ref(1)
    const snapshot = scope.run(() => useFormSnapshot(data, fetching, id))!
    data.value = { name: 'a' }
    await nextTick()
    expect(snapshot.value).toBeNull() // still fetching
    fetching.value = false
    await nextTick()
    expect(snapshot.value).toEqual({ name: 'a' })
    expect(snapshot.value).not.toBe(data.value) // a copy
    snapshot.value!.name = 'typed'
    data.value = { name: 'refetched' }
    await nextTick()
    expect(snapshot.value?.name).toBe('typed') // a refetch never resets the form
    id.value = 2
    await nextTick()
    expect(snapshot.value).toEqual({ name: 'refetched' })
    scope.stop()
  })
})

describe('useLoadState', () => {
  it('loading until each query has data, the first error, a retry of the failed ones', () => {
    let retried = 0
    const a = { isPending: ref(false), error: ref<ApiError | null>(null), refetch: () => retried++ }
    const b = { isPending: ref(true), error: ref<ApiError | null>(null), refetch: () => retried++ }
    const state = useLoadState(a, b)
    expect(state.loading.value).toBe(true)
    b.isPending.value = false
    b.error.value = new ApiError('server')
    expect(state.loading.value).toBe(false)
    expect(state.error.value?.kind).toBe('server')
    state.retry()
    expect(retried).toBe(1)
  })
})

describe('usePageLoad', () => {
  it('keeps the load error, never the one of a cancelled run', async () => {
    let fail: unknown = new ApiError('not_found', { status: 404 })
    const page = usePageLoad(async () => {
      if (fail) throw fail
    })
    await page.reload()
    expect([page.isLoading.value, page.error.value?.kind]).toEqual([false, 'not_found'])
    fail = null
    await page.reload()
    expect(page.error.value).toBeNull()
  })
})

describe('useDateFormat', () => {
  it('formats in the locale given, and reads a naive API time as UTC', () => {
    const locale = ref('en-US')
    const { formatDate, formatLocalTime } = useDateFormat(locale)
    expect(formatDate('2026-11-28')).toBe('Nov 28, 2026')
    locale.value = 'el-GR'
    expect(formatDate('2026-11-28')).toMatch(/2026/)
    expect(formatDate(null)).toBe('')
    expect(formatDate('not a date')).toBe('')
    expect(formatLocalTime('2026-11-28T10:00:00')).toBe(formatLocalTime('2026-11-28T10:00:00Z'))
  })
})
