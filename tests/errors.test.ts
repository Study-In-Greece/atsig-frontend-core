import { AxiosError, AxiosHeaders, CanceledError, type InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it } from 'vitest'
import {
  ApiError,
  apiErrorMessage,
  fromErrorState,
  requestConfig,
  toApiError,
  toErrorState,
} from '../src/errors'

const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig
const httpError = (status: number, data: unknown) =>
  new AxiosError('failed', 'ERR_BAD_RESPONSE', config, null, {
    status,
    statusText: '',
    data,
    headers: {},
    config,
  })

describe('toApiError', () => {
  it.each([
    [400, 'bad_request'],
    [401, 'unauthorized'],
    [403, 'forbidden'],
    [404, 'not_found'],
    [409, 'conflict'],
    [413, 'too_large'],
    [422, 'validation'],
    [429, 'rate_limited'],
    [500, 'server'],
    [502, 'unavailable'],
    [503, 'unavailable'],
    [504, 'unavailable'],
    [418, 'bad_request'],
  ])('status %i is %s', async (status, kind) => {
    const error = await toApiError(httpError(status, {}))
    expect(error.kind).toBe(kind)
    expect(error.status).toBe(status)
  })

  it('keeps the detail of the API, or the message of Kong', async () => {
    expect((await toApiError(httpError(409, { detail: 'Already applied' }))).detail).toBe(
      'Already applied'
    )
    expect((await toApiError(httpError(429, { message: 'API rate limit' }))).detail).toBe(
      'API rate limit'
    )
  })

  it('keeps the issues of a 422 (and only valid ones)', async () => {
    const issue = { type: 'missing', loc: ['body', 'email'], msg: 'Field required' }
    const error = await toApiError(httpError(422, { detail: [issue, { nope: 1 }] }))
    expect(error.issues).toEqual([issue])
    expect(error.detail).toBeNull()
  })

  it('reads the error body of a download (a Blob)', async () => {
    const blob = new Blob([JSON.stringify({ detail: 'No file' })], { type: 'application/json' })
    expect((await toApiError(httpError(404, blob))).detail).toBe('No file')
  })

  it('tells timeout, network, cancelled and unknown apart', async () => {
    expect((await toApiError(new AxiosError('t', 'ECONNABORTED', config))).kind).toBe('timeout')
    expect((await toApiError(new AxiosError('n', 'ERR_NETWORK', config))).kind).toBe('network')
    expect((await toApiError(new CanceledError())).kind).toBe('cancelled')
    expect((await toApiError(new TypeError('bug'))).kind).toBe('unknown')
  })

  it('passes an ApiError through and marks what is worth a retry', async () => {
    const error = new ApiError('server', { status: 500 })
    expect(await toApiError(error)).toBe(error)
    expect(error.retryable).toBe(true)
    expect(new ApiError('bad_request').retryable).toBe(false)
  })
})

describe('requestConfig', () => {
  it('maps silent and signal', () => {
    const signal = new AbortController().signal
    expect(requestConfig()).toEqual({})
    expect(requestConfig({ silent: true, signal })).toEqual({ skipErrorHandling: true, signal })
  })
})

describe('error state and message', () => {
  it('round-trips an ApiError as plain data', () => {
    const state = toErrorState(new ApiError('not_found', { status: 404, detail: 'Gone' }))
    expect(JSON.parse(JSON.stringify(state))).toEqual(state)
    const back = fromErrorState(state)
    expect(back).toBeInstanceOf(ApiError)
    expect([back?.kind, back?.status, back?.detail]).toEqual(['not_found', 404, 'Gone'])
    expect(fromErrorState(null)).toBeNull()
  })

  it('shows the detail of the API for a request error, a translated text otherwise', () => {
    const t = (key: string) => `[${key}]`
    expect(apiErrorMessage(new ApiError('conflict', { detail: 'Already applied' }), t)).toBe(
      'Already applied'
    )
    expect(apiErrorMessage(new ApiError('server', { detail: 'Traceback' }), t)).toBe(
      '[common.errors.server]'
    )
    expect(apiErrorMessage(new ApiError('network'), t)).toBe('[common.errors.network]')
  })
})
