import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '../src'
import { createKeycloakSession, type KeycloakLike } from '../src/vue'

// The Notify of Quasar, for notifyApiError
const create = vi.fn()
vi.mock('quasar', () => ({ Notify: { create: (options: unknown) => create(options) } }))
const { notifyApiError } = await import('../src/quasar')

// A Keycloak of keycloak-js that the test drives
function fakeKeycloak(state: Partial<KeycloakLike> & { sessions?: boolean } = {}) {
  const keycloak = {
    authenticated: state.sessions ?? true,
    token: 'token-1',
    tokenParsed: { email: 'a@x.gr', groups: ['/Evaluators'] },
    init: vi.fn(() => Promise.resolve(state.sessions ?? true)),
    login: vi.fn(() => Promise.resolve()),
    logout: vi.fn(() => Promise.resolve()),
    updateToken: vi.fn<(minValidity: number) => Promise<boolean>>(() => Promise.resolve(false)),
    onTokenExpired: undefined as (() => void) | undefined,
  }
  return keycloak
}
const options = {
  silentCheckSsoRedirectUri: 'https://app/evaluator/silent.html',
  redirectUri: () => 'https://app/evaluator/calls?x=1',
}

describe('createKeycloakSession', () => {
  it('looks for a session without a login page, and keeps the user of the token', async () => {
    const keycloak = fakeKeycloak()
    const session = createKeycloakSession(keycloak, options)
    await session.init()
    expect(keycloak.init).toHaveBeenCalledWith({
      onLoad: 'check-sso',
      silentCheckSsoRedirectUri: 'https://app/evaluator/silent.html',
      checkLoginIframe: false,
    })
    expect(session.kc.authenticated).toBe(true)
    expect(session.kc.token).toBe('token-1')
    expect(session.kc.tokenParsed).toEqual({ email: 'a@x.gr', groups: ['/Evaluators'] })
    // an expired token renews itself
    keycloak.token = 'token-2'
    keycloak.updateToken.mockResolvedValueOnce(true)
    keycloak.onTokenExpired?.()
    await vi.waitFor(() => expect(session.kc.token).toBe('token-2'))
  })

  it('goes to the login of Keycloak, back to the whole URL, when there is no session', async () => {
    const keycloak = fakeKeycloak({ sessions: false })
    const session = createKeycloakSession(keycloak, options)
    void session.init() // never ends: the app does not start meanwhile
    await vi.waitFor(() =>
      expect(keycloak.login).toHaveBeenCalledWith({
        redirectUri: 'https://app/evaluator/calls?x=1',
      })
    )
    expect(session.kc.authenticated).toBe(false)
  })

  it('gives a request the token, renewed when it expires soon', async () => {
    const keycloak = fakeKeycloak()
    const session = createKeycloakSession(keycloak, options)
    expect(await session.apiHooks.getToken()).toBe('token-1')
    expect(keycloak.updateToken).toHaveBeenCalledWith(70)

    const anonymous = createKeycloakSession(fakeKeycloak({ sessions: false }), options)
    expect(await anonymous.apiHooks.getToken()).toBeUndefined()
  })

  it('fails the request as a 401 when the session can no longer be renewed', async () => {
    const keycloak = fakeKeycloak()
    keycloak.updateToken.mockRejectedValue(new Error('expired'))
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const session = createKeycloakSession(keycloak, options)
    await expect(session.apiHooks.getToken()).rejects.toMatchObject({ kind: 'unauthorized' })
    await expect(session.apiHooks.getToken()).rejects.toBeInstanceOf(ApiError)
    expect(await session.refreshToken()).toBe(false)
    warn.mockRestore()
  })

  it('renews the session at once for the retry of a 401', async () => {
    const keycloak = fakeKeycloak()
    const session = createKeycloakSession(keycloak, options)
    expect(await session.apiHooks.refreshToken()).toBe(true)
    expect(keycloak.updateToken).toHaveBeenLastCalledWith(-1)
  })

  it('logs out once for several 401 together (a logout, not a login loop)', () => {
    const keycloak = fakeKeycloak()
    const session = createKeycloakSession(keycloak, options)
    session.apiHooks.onUnauthorized()
    session.apiHooks.onUnauthorized()
    expect(keycloak.logout).toHaveBeenCalledTimes(1)
    expect(keycloak.logout).toHaveBeenCalledWith({ redirectUri: 'https://app/evaluator/calls?x=1' })
  })
})

describe('notifyApiError', () => {
  it('shows the message of the error as a toast', () => {
    notifyApiError((key) => `t:${key}`)(new ApiError('not_found', { status: 404 }))
    expect(create).toHaveBeenCalledWith({
      type: 'negative',
      message: 't:common.errors.not_found',
      timeout: 4000,
    })
  })
})
