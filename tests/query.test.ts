import { describe, expect, it } from 'vitest'
import { ApiError } from '../src/errors'
import { createQueryClient, keepWithinScope, shouldRetry, STALE } from '../src/query'

describe('retry rule', () => {
  it('retries a network or server error at most twice', () => {
    expect(shouldRetry(0, new ApiError('network'))).toBe(true)
    expect(shouldRetry(1, new ApiError('unavailable', { status: 503 }))).toBe(true)
    expect(shouldRetry(2, new ApiError('server', { status: 500 }))).toBe(false)
  })

  it('never retries an answer about the request, nor a non-API error', () => {
    for (const kind of ['bad_request', 'not_found', 'validation', 'rate_limited'] as const) {
      expect(shouldRetry(0, new ApiError(kind))).toBe(false)
    }
    expect(shouldRetry(0, new Error('bug'))).toBe(false)
  })

  it('a server client never retries', () => {
    const server = createQueryClient({ server: true }).getDefaultOptions().queries
    const browser = createQueryClient().getDefaultOptions().queries
    expect(server?.retry).toBe(false)
    expect(browser?.retry).toBe(shouldRetry)
    expect(browser?.staleTime).toBe(STALE.default)
    expect(browser?.refetchOnWindowFocus).toBe(false)
  })
})

describe('keepWithinScope', () => {
  it('keeps the rows of the same list only', () => {
    const keep = keepWithinScope('university-3')
    const rows = [1, 2]
    expect(keep(rows, { queryKey: ['programmes', 'list', 'university-3', { page: 2 }] })).toBe(rows)
    expect(keep(rows, { queryKey: ['programmes', 'list', 'landing-x', {}] })).toBeUndefined()
    expect(keep(rows, undefined)).toBeUndefined()
  })
})
