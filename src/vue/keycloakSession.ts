import { reactive } from 'vue'

import { ApiError } from '../errors'

/**
 * What the session needs of a `Keycloak` of `keycloak-js` (the app creates it, with its
 * url, realm and client): the core does not depend on that package.
 */
export interface KeycloakLike {
  init(options: {
    onLoad: 'check-sso'
    silentCheckSsoRedirectUri: string
    checkLoginIframe: boolean
  }): Promise<boolean>
  login(options: { redirectUri: string }): Promise<void>
  logout(options: { redirectUri: string }): Promise<void>
  updateToken(minValidity: number): Promise<boolean>
  authenticated?: boolean | undefined
  token?: string | undefined
  tokenParsed?: object | undefined
  onTokenExpired?: (() => void) | undefined
}

/** The state of the session that the app reads: the token and who it is of */
export interface KeycloakState<K extends KeycloakLike> {
  token: string
  tokenParsed: NonNullable<K['tokenParsed']>
  authenticated: boolean
}

export interface KeycloakSessionOptions {
  /**
   * The page the silent check looks for a session on, in a hidden iframe (a refresh with
   * a session stays on the page: no trip to Keycloak and back). Usually
   * `${window.location.origin}${import.meta.env.BASE_URL}silent-check-sso.html`.
   */
  silentCheckSsoRedirectUri: string
  /** Where the login and the logout come back to (default: the whole URL of the page) */
  redirectUri?: () => string
}

/**
 * The session of a single-page app with Keycloak: the first login, the renewal of the
 * token, and the hooks of `createApiClient` so every request carries a valid token.
 *
 *   const session = createKeycloakSession(keycloak, { silentCheckSsoRedirectUri })
 *   await session.init()                               // in a boot file
 *   createApiClient({ baseURL, ...session.apiHooks, onError })
 */
export function createKeycloakSession<K extends KeycloakLike>(
  keycloak: K,
  options: KeycloakSessionOptions
) {
  const here = options.redirectUri ?? (() => window.location.href)

  /** The state the app reads (the user of the token) */
  const kc = reactive({
    token: '',
    tokenParsed: {},
    authenticated: false,
  }) as unknown as KeycloakState<K>

  function copyToken() {
    kc.token = keycloak.token ?? ''
    kc.tokenParsed = keycloak.tokenParsed ?? {}
  }

  /**
   * Renews the token when it expires within `minValidity` seconds (-1: always).
   * `false` when the session can no longer be renewed: the next request opens the
   * login (API client), so nothing the user typed is lost by a logout here.
   */
  async function refreshToken(minValidity = 70): Promise<boolean> {
    try {
      if (await keycloak.updateToken(minValidity)) copyToken()
      return true
    } catch {
      console.warn('Token refresh failed')
      return false
    }
  }

  /**
   * Looks for a session; without one, the login of Keycloak (and back to the whole URL,
   * its query included): the app never starts meanwhile. A failure is thrown to the boot,
   * which logs it.
   */
  async function init(): Promise<void> {
    const authenticated = await keycloak.init({
      onLoad: 'check-sso',
      silentCheckSsoRedirectUri: options.silentCheckSsoRedirectUri,
      checkLoginIframe: false,
    })
    if (!authenticated) {
      await keycloak.login({ redirectUri: here() })
      await new Promise<never>(() => undefined)
    }
    kc.authenticated = authenticated
    copyToken()
    keycloak.onTokenExpired = () => {
      void refreshToken()
    }
  }

  // Several requests can fail with 401 together: one logout
  let loggingOut = false

  const apiHooks = {
    /** The token of a request, renewed when it expires soon */
    async getToken(): Promise<string | undefined> {
      if (!keycloak.authenticated) return undefined
      // The session can no longer be renewed: the request fails as a 401 (the login)
      if (!(await refreshToken(70))) throw new ApiError('unauthorized')
      return keycloak.token
    },
    /** A 401 although the token looked valid (e.g. after a sleep): renew it, retry once */
    refreshToken: () => refreshToken(-1),
    /**
     * A 401 even after a renewed session: the API refuses this session. A logout (not a
     * login) ends the Keycloak session too, so the login form shows instead of an
     * endless login → 401 → login loop; then the user comes back to this page.
     */
    onUnauthorized(): void {
      if (loggingOut) return
      loggingOut = true
      void keycloak.logout({ redirectUri: here() })
    },
  }

  return { keycloak, kc, init, refreshToken, apiHooks }
}
