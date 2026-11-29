import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../src/errors'
import { createApiClient, FILE_TIMEOUT_MS, TIMEOUT_MS } from '../src/http'

type Answer = { status: number; data?: unknown }

// An adapter that answers from a list and records what it was sent
function fakeAdapter(answers: Answer[]) {
  const seen: InternalAxiosRequestConfig[] = []
  const adapter: AxiosAdapter = async (config) => {
    seen.push(config)
    const answer = answers.shift() ?? { status: 200, data: {} }
    const response = {
      status: answer.status,
      statusText: '',
      data: answer.data,
      headers: {},
      config,
    }
    if (answer.status >= 400) {
      throw new AxiosError('failed', 'ERR_BAD_RESPONSE', config, null, response)
    }
    return response
  }
  return { adapter, seen }
}

function client(answers: Answer[], options: Partial<Parameters<typeof createApiClient>[0]> = {}) {
  const fake = fakeAdapter(answers)
  const api = createApiClient({ baseURL: 'http://api.test', ...options })
  api.defaults.adapter = fake.adapter
  return { api, seen: fake.seen }
}

describe('createApiClient', () => {
  it('sets the timeout by the kind of request and the token of getToken', async () => {
    const { api, seen } = client([], { getToken: () => 'abc' })
    await api.get('/x')
    await api.post('/upload', new FormData())
    await api.get('/zip', { responseType: 'blob' })
    expect(seen.map((c) => c.timeout)).toEqual([TIMEOUT_MS, FILE_TIMEOUT_MS, FILE_TIMEOUT_MS])
    expect(seen[0]?.headers.Authorization).toBe('Bearer abc')
  })

  it('sends no Authorization without a token', async () => {
    const { api, seen } = client([], { getToken: () => null })
    await api.get('/x')
    expect(seen[0]?.headers.Authorization).toBeUndefined()
  })

  it('rejects with an ApiError and calls onError once, never for a silent request', async () => {
    const onError = vi.fn()
    const { api } = client([{ status: 409, data: { detail: 'Taken' } }, { status: 500 }], {
      onError,
    })
    await expect(api.get('/x')).rejects.toMatchObject({ kind: 'conflict', detail: 'Taken' })
    await expect(api.get('/y', { skipErrorHandling: true })).rejects.toBeInstanceOf(ApiError)
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('a 401 without refreshToken: onUnauthorized at once, also for a silent request', async () => {
    const onUnauthorized = vi.fn()
    const onError = vi.fn()
    const { api, seen } = client([{ status: 401 }], { onUnauthorized, onError })
    await expect(api.get('/x', { skipErrorHandling: true })).rejects.toMatchObject({
      kind: 'unauthorized',
    })
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
    expect(onError).not.toHaveBeenCalled()
    expect(seen).toHaveLength(1)
  })

  it('a 401 with refreshToken: one retry with the new token', async () => {
    let token = 'old'
    const refreshToken = vi.fn(async () => {
      token = 'new'
      return true
    })
    const onUnauthorized = vi.fn()
    const { api, seen } = client([{ status: 401 }, { status: 200, data: { ok: 1 } }], {
      getToken: () => token,
      refreshToken,
      onUnauthorized,
    })
    await expect(api.get('/x')).resolves.toMatchObject({ data: { ok: 1 } })
    expect(seen.map((c) => c.headers.Authorization)).toEqual(['Bearer old', 'Bearer new'])
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('a second 401, or a refresh that fails: onUnauthorized once, no more retries', async () => {
    const onUnauthorized = vi.fn()
    const twice = client([{ status: 401 }, { status: 401 }], {
      refreshToken: async () => true,
      onUnauthorized,
    })
    await expect(twice.api.get('/x')).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(twice.seen).toHaveLength(2)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)

    const failed = client([{ status: 401 }], {
      refreshToken: async () => {
        throw new Error('session over')
      },
      onUnauthorized,
    })
    await expect(failed.api.get('/x')).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(failed.seen).toHaveLength(1)
    expect(onUnauthorized).toHaveBeenCalledTimes(2)
  })

  it('retries once even when the config is copied with its string keys only', async () => {
    // What axios 1.15 does when it sends a request again (mergeConfig): the marker of
    // the retry must survive it, or every 401 would be retried for ever
    const onUnauthorized = vi.fn()
    const refreshToken = vi.fn(async () => true)
    const { api, seen } = client([{ status: 401 }, { status: 401 }, { status: 200 }], {
      refreshToken,
      onUnauthorized,
    })
    api.interceptors.request.use((config) => {
      const source = config as unknown as Record<string, unknown>
      const copy: Record<string, unknown> = {}
      for (const key of Object.keys(source)) copy[key] = source[key]
      return copy as unknown as InternalAxiosRequestConfig
    })
    await expect(api.get('/x')).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(seen).toHaveLength(2)
    expect(refreshToken).toHaveBeenCalledTimes(1)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('a token that cannot be had fails the request as it was thrown', async () => {
    const onUnauthorized = vi.fn()
    const { api, seen } = client([], {
      getToken: () => {
        throw new ApiError('unauthorized')
      },
      onUnauthorized,
    })
    await expect(api.get('/x')).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(seen).toHaveLength(0)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('a cancelled request calls no hook', async () => {
    const onError = vi.fn()
    const onUnauthorized = vi.fn()
    const { api } = client([], { onError, onUnauthorized })
    const controller = new AbortController()
    controller.abort()
    await expect(api.get('/x', { signal: controller.signal })).rejects.toMatchObject({
      kind: 'cancelled',
    })
    expect(onError).not.toHaveBeenCalled()
    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})
