import { Notify } from 'quasar'

import { apiErrorMessage, type ApiError } from '../errors'

/**
 * The `onError` of `createApiClient`: the error of a request as a toast, once, and the
 * page stays where it is. A query that shows its error itself asks for
 * `requestConfig({ silent: true })`. `t`: the translate function of the app (see
 * `apiErrorMessage` for the messages it needs).
 */
export function notifyApiError(t: (key: string) => string) {
  return (error: ApiError) => {
    Notify.create({ type: 'negative', message: apiErrorMessage(error, t), timeout: 4000 })
  }
}
