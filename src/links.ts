/**
 * A link typed by someone else (an applicant's profile, a credential) as a web address:
 * only http/https with a host, so a value like `javascript:` never becomes a link.
 */
export function webUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined
  try {
    const url = new URL(value)
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname
      ? url.href
      : undefined
  } catch {
    return undefined
  }
}
