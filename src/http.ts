import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import { toApiError, type ApiError } from './errors'

declare module 'axios' {
  interface AxiosRequestConfig {
    /**
     * The caller handles the error itself (a query shows it in place of its data):
     * the client calls no `onError` for it.
     */
    skipErrorHandling?: boolean
  }
}

// Marks the one retry after a refreshed session (never more than one). A string key,
// as `skipErrorHandling`: axios (1.15) copies only the string keys of a config when it
// sends a request again, so a Symbol would be lost and every 401 retried for ever.
const RETRIED = '_atsigRetried'
type RetryConfig = InternalAxiosRequestConfig & { [RETRIED]?: boolean }

/** No answer within this time: a `timeout` ApiError */
export const TIMEOUT_MS = 30_000
/** Uploads and file downloads (a ZIP folder can take a while to build) */
export const FILE_TIMEOUT_MS = 5 * 60_000

export interface ApiClientOptions {
  baseURL: string
  /**
   * The bearer token of the request, or nothing (no Authorization header). Called
   * before every request. Throwing (e.g. the session can no longer be refreshed)
   * fails the request: an ApiError is passed on as it is (`unauthorized` opens the
   * login), anything else becomes one.
   */
  getToken?: () => string | null | undefined | Promise<string | null | undefined>
  /**
   * Renews the session after a 401. When it resolves `true` the request is sent once
   * more (with the token of `getToken`); a second 401, or `false`, ends in
   * `onUnauthorized`. Without it a 401 goes to `onUnauthorized` at once.
   */
  refreshToken?: () => Promise<boolean>
  /** The session is over (401): e.g. open the login */
  onUnauthorized?: (error: ApiError) => void
  /** Any other error, unless the request has `skipErrorHandling`: e.g. one toast */
  onError?: (error: ApiError) => void
}

/**
 * An axios instance for one API. Every call rejects with an ApiError, and errors are
 * handled in one place: `onUnauthorized` for a 401, `onError` for the others (never
 * for a cancelled request).
 */
export function createApiClient(options: ApiClientOptions): AxiosInstance {
  const instance = axios.create({
    baseURL: options.baseURL,
    paramsSerializer: { indexes: null },
  })

  instance.interceptors.request.use(async (config) => {
    if (!config.timeout) {
      const isFile =
        (typeof FormData !== 'undefined' && config.data instanceof FormData) ||
        config.responseType === 'blob'
      config.timeout = isFile ? FILE_TIMEOUT_MS : TIMEOUT_MS
    }
    if (options.getToken) {
      const token = await options.getToken()
      if (token) config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  instance.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      const apiError = await toApiError(error)
      if (apiError.kind === 'cancelled') return Promise.reject(apiError)

      const config = (error as { config?: RetryConfig } | null)?.config
      if (apiError.kind === 'unauthorized') {
        if (options.refreshToken && config && !config[RETRIED]) {
          config[RETRIED] = true
          let renewed: boolean
          try {
            renewed = await options.refreshToken()
          } catch {
            renewed = false
          }
          // The retry goes through this interceptor again: its own failure is
          // handled there (and is not retried a second time)
          if (renewed) return instance.request(config)
        }
        options.onUnauthorized?.(apiError)
      } else if (!config?.skipErrorHandling) {
        options.onError?.(apiError)
      }
      return Promise.reject(apiError)
    }
  )
  return instance
}
