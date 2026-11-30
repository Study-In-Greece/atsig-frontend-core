// The academic year of a call, as the API stores it: `2025-2026`.

/** The month an academic year starts in (0-based: September) */
const START_MONTH = 8

export interface AcademicYearsOptions {
  /** Years before the current one (default 1) */
  before?: number
  /** Years after the current one (default 1) */
  after?: number
  /** Default: now */
  now?: Date
}

/** The calendar year the current academic year started in (it starts in September) */
function startYear(now: Date): number {
  return now.getMonth() >= START_MONTH ? now.getFullYear() : now.getFullYear() - 1
}

/**
 * The current academic year. It starts in September (local time): in May 2026
 * `2025-2026`, in November 2026 `2026-2027`.
 */
export function currentAcademicYear(now: Date = new Date()): string {
  const year = startYear(now)
  return `${year}-${year + 1}`
}

/**
 * The academic years a call can have, oldest first, around the current one (see
 * `currentAcademicYear`): in November 2026 `['2025-2026', '2026-2027', '2027-2028']`,
 * in May 2026 `['2024-2025', '2025-2026', '2026-2027']`.
 */
export function academicYears(options: AcademicYearsOptions = {}): string[] {
  const { before = 1, after = 1, now = new Date() } = options
  const current = startYear(now)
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
