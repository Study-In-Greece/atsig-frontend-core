const MAX_PATH_LENGTH = 2048
// Never contacted: it only gives `new URL` a base so relative paths can be parsed
const BASE = 'http://placeholder.invalid'

/**
 * Returns `raw` if it is a path inside this app (`/en/programmes?page=2#top`),
 * otherwise `fallback`. Rejects absolute URLs, protocol-relative URLs (`//host`),
 * backslash tricks (`/\host`), control characters and whitespace.
 *
 * Use it for every value that comes from a cookie or a query string and is then
 * passed to the router (`next`, `redirect_after_login`).
 */
export function toSafeInternalPath(raw: unknown, fallback = '/'): string {
  const value: unknown = Array.isArray(raw) ? raw[0] : raw
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_PATH_LENGTH) {
    return fallback
  }
  // eslint-disable-next-line no-control-regex
  if (/[\u0000- \u007f\\]/.test(value)) return fallback
  if (!value.startsWith('/') || value.startsWith('//')) return fallback

  try {
    const url = new URL(value, BASE)
    if (url.origin !== BASE) return fallback
    return url.pathname + url.search + url.hash
  } catch {
    return fallback
  }
}
