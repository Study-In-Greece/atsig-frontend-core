/**
 * An email in two parts, so that a long one wraps before its "@" instead of in the middle
 * of a word. Without a name before the "@" there is nothing to split.
 */
export function splitEmail(email: string): [local: string, domain: string] {
  const at = email.lastIndexOf('@')
  return at > 0 ? [email.slice(0, at), email.slice(at)] : [email, '']
}
