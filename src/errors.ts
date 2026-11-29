import { isAxiosError, isCancel } from 'axios'

/** One item of a 422 body: the FastAPI shape without `input` (atsig-common). */
export interface ApiValidationIssue {
  type: string
  loc: (string | number)[]
  msg: string
}

/**
 * Error body of our APIs. The atsig-common exception handlers answer every handled
 * error with `{"detail": "message"}` and a 422 with `{"detail": [issues]}`. Kong
 * (gateway errors, rate limit) answers `{"message": "..."}`.
 */
export interface ApiErrorBody {
  detail?: string | ApiValidationIssue[]
  message?: string
}

export type ApiErrorKind =
  | 'bad_request' // 400
  | 'unauthorized' // 401
  | 'forbidden' // 403
  | 'not_found' // 404
  | 'conflict' // 409
  | 'too_large' // 413
  | 'validation' // 422
  | 'rate_limited' // 429
  | 'server' // other 5xx
  | 'unavailable' // 502, 503, 504
  | 'timeout' // no answer within the timeout
  | 'network' // no answer at all (offline, DNS, CORS)
  | 'cancelled' // aborted by the app
  | 'unknown' // not an API error (a bug in the page)

const RETRYABLE: ReadonlySet<ApiErrorKind> = new Set([
  'server',
  'unavailable',
  'timeout',
  'network',
  'rate_limited',
])

/** The error every API call rejects with (the interceptor of createApiClient). */
export class ApiError extends Error {
  readonly kind: ApiErrorKind
  /** HTTP status, null when there was no answer */
  readonly status: number | null
  /** The message of the API (`detail`, or Kong's `message`), when it sent one */
  readonly detail: string | null
  /** The issues of a 422 */
  readonly issues: ApiValidationIssue[]
  /** Trying again may work (server or network problem) */
  readonly retryable: boolean
  override readonly cause: unknown

  constructor(
    kind: ApiErrorKind,
    options: {
      status?: number | null
      detail?: string | null
      issues?: ApiValidationIssue[]
      cause?: unknown
    } = {}
  ) {
    super(options.detail || kind)
    this.name = 'ApiError'
    this.kind = kind
    this.status = options.status ?? null
    this.detail = options.detail ?? null
    this.issues = options.issues ?? []
    this.retryable = RETRYABLE.has(kind)
    this.cause = options.cause
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

function kindFromStatus(status: number): ApiErrorKind {
  if (status === 400) return 'bad_request'
  if (status === 401) return 'unauthorized'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'not_found'
  if (status === 409) return 'conflict'
  if (status === 413) return 'too_large'
  if (status === 422) return 'validation'
  if (status === 429) return 'rate_limited'
  if (status === 502 || status === 503 || status === 504) return 'unavailable'
  if (status >= 500) return 'server'
  return 'bad_request'
}

// A download (responseType 'blob') gets its error body as a Blob
async function readBody(data: unknown): Promise<unknown> {
  if (typeof Blob !== 'undefined' && data instanceof Blob) {
    try {
      return JSON.parse(await data.text())
    } catch {
      return null
    }
  }
  return data
}

function isIssue(value: unknown): value is ApiValidationIssue {
  return (
    !!value &&
    typeof value === 'object' &&
    Array.isArray((value as ApiValidationIssue).loc) &&
    typeof (value as ApiValidationIssue).msg === 'string'
  )
}

/** Turns anything thrown by an API call into an ApiError. */
export async function toApiError(error: unknown): Promise<ApiError> {
  if (isApiError(error)) return error
  if (isCancel(error)) return new ApiError('cancelled', { cause: error })
  if (!isAxiosError(error)) return new ApiError('unknown', { cause: error })

  if (!error.response) {
    const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
    return new ApiError(timedOut ? 'timeout' : 'network', { cause: error })
  }

  const { status } = error.response
  const body = (await readBody(error.response.data)) as ApiErrorBody | null
  const detail = body?.detail
  return new ApiError(kindFromStatus(status), {
    status,
    detail:
      typeof detail === 'string' ? detail : typeof body?.message === 'string' ? body.message : null,
    issues: Array.isArray(detail) ? detail.filter(isIssue) : [],
    cause: error,
  })
}

/** Options of a service call. */
export interface RequestOptions {
  /** The caller shows the error itself (e.g. a page load): no toast */
  silent?: boolean
  /** Cancels the request (a query whose key changed or that is no longer used) */
  signal?: AbortSignal | undefined
}

/** Axios config for RequestOptions. */
export function requestConfig(options?: RequestOptions) {
  return {
    ...(options?.silent ? { skipErrorHandling: true } : {}),
    ...(options?.signal ? { signal: options.signal } : {}),
  }
}

/** An ApiError as plain data (e.g. the error of a query that the server sends to the browser). */
export interface ApiErrorState {
  kind: ApiErrorKind
  status: number | null
  detail: string | null
}

export function toErrorState(error: ApiError): ApiErrorState {
  return { kind: error.kind, status: error.status, detail: error.detail }
}

export function fromErrorState(state: ApiErrorState | null): ApiError | null {
  return state ? new ApiError(state.kind, { status: state.status, detail: state.detail }) : null
}

// Message of the toast. For these kinds the API message says more than a generic
// text (e.g. "You already have an application for this call.").
const USE_API_DETAIL: ReadonlySet<ApiErrorKind> = new Set([
  'bad_request',
  'forbidden',
  'not_found',
  'conflict',
  'too_large',
])

/**
 * The message to show for an API error. `t`: the translate function of the caller; the
 * app has the keys `common.errors.<kind>` (bad_request, unauthorized, forbidden,
 * not_found, conflict, too_large, validation, rate_limited, server, unavailable,
 * timeout, network, unknown).
 */
export function apiErrorMessage(error: ApiError, t: (key: string) => string): string {
  if (error.detail && USE_API_DETAIL.has(error.kind)) return error.detail
  switch (error.kind) {
    case 'bad_request':
      return t('common.errors.bad_request')
    case 'unauthorized':
      return t('common.errors.unauthorized')
    case 'forbidden':
      return t('common.errors.forbidden')
    case 'not_found':
      return t('common.errors.not_found')
    case 'conflict':
      return t('common.errors.conflict')
    case 'too_large':
      return t('common.errors.too_large')
    case 'validation':
      return t('common.errors.validation')
    case 'rate_limited':
      return t('common.errors.rate_limited')
    case 'server':
      return t('common.errors.server')
    case 'unavailable':
      return t('common.errors.unavailable')
    case 'timeout':
      return t('common.errors.timeout')
    case 'network':
      return t('common.errors.network')
    default:
      return t('common.errors.unknown')
  }
}
