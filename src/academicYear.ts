// The academic year of a call, as the API stores it: `2025-2026`.

export interface AcademicYearsOptions {
  /** Years before the current one (default 1) */
  before?: number
  /** Years after the current one (default 1) */
  after?: number
  /** Default: now */
  now?: Date
}

/**
 * The academic years a call can have, oldest first. The current one starts in the
 * calendar year of `now`: in 2026, `['2025-2026', '2026-2027', '2027-2028']`.
 */
export function academicYears(options: AcademicYearsOptions = {}): string[] {
  const { before = 1, after = 1, now = new Date() } = options
  const current = now.getFullYear()
  const years: string[] = []
  for (let year = current - before; year <= current + after; year++) {
    years.push(`${year}-${year + 1}`)
  }
  return years
}

/** `value` is an academic year (`2025-2026`: two consecutive years) */
export function isAcademicYear(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(\d{4})$/.exec(value)
  return !!match && Number(match[2]) === Number(match[1]) + 1
}
