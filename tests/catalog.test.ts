import { describe, expect, it } from 'vitest'
import * as core from '../src'
import {
  academicYears,
  currentAcademicYear,
  fromTablePagination,
  isAcademicYear,
  isOneOf,
  isProgrammeRouteType,
  PROGRAMME_API_TYPES,
  PROGRAMME_ROUTE_TYPES,
  SECRETARY_STATUSES,
  toApiType,
  toRouteType,
  toTablePagination,
  type SameValues,
  type SecretaryStatus,
} from '../src'

const lists = Object.entries(core as Record<string, unknown>).filter(
  (entry): entry is [string, readonly string[]] =>
    /^[A-Z][A-Z_]+S$/.test(entry[0]) && Array.isArray(entry[1])
)

describe('enums', () => {
  it('has no duplicate values', () => {
    expect(lists.length).toBeGreaterThan(20)
    for (const [name, values] of lists) {
      expect(new Set(values).size, name).toBe(values.length)
    }
  })

  // A change of a list is a change of the API contract: update the snapshot on purpose
  it('keeps the values of the backend', () => {
    expect(Object.fromEntries(lists)).toMatchSnapshot()
  })

  it('isOneOf checks a raw value', () => {
    expect(isOneOf(SECRETARY_STATUSES, 'Runner up')).toBe(true)
    expect(isOneOf(SECRETARY_STATUSES, 'runner up')).toBe(false)
    expect(isOneOf(SECRETARY_STATUSES, undefined)).toBe(false)
  })

  it('SameValues compares two unions', () => {
    const same: SameValues<SecretaryStatus, (typeof SECRETARY_STATUSES)[number]> = true
    const fewer: SameValues<'Pending', SecretaryStatus> = false
    const more: SameValues<SecretaryStatus | 'Other', SecretaryStatus> = false
    expect([same, fewer, more]).toEqual([true, false, false])
  })
})

describe('programme types', () => {
  it('maps the route types to the API types and back', () => {
    for (const type of PROGRAMME_ROUTE_TYPES) expect(toRouteType(toApiType(type))).toBe(type)
    for (const type of PROGRAMME_API_TYPES) expect(toApiType(toRouteType(type))).toBe(type)
    expect(toApiType('short')).toBe('Short Term')
  })

  it('accepts only a route type', () => {
    expect(isProgrammeRouteType('msc')).toBe(true)
    expect(isProgrammeRouteType('Master')).toBe(false)
    expect(isProgrammeRouteType(['msc'])).toBe(false)
  })
})

describe('academic years', () => {
  const now = new Date(2026, 4, 15)

  it('starts the academic year in September', () => {
    expect(currentAcademicYear(new Date(2026, 0, 1))).toBe('2025-2026')
    expect(currentAcademicYear(now)).toBe('2025-2026')
    expect(currentAcademicYear(new Date(2026, 7, 31, 23, 59))).toBe('2025-2026')
    expect(currentAcademicYear(new Date(2026, 8, 1))).toBe('2026-2027')
    expect(currentAcademicYear(new Date(2026, 11, 31))).toBe('2026-2027')
  })

  it('gives the previous, the current and the next year by default', () => {
    expect(academicYears({ now })).toEqual(['2024-2025', '2025-2026', '2026-2027'])
    expect(academicYears({ now: new Date(2026, 10, 30) })).toEqual([
      '2025-2026',
      '2026-2027',
      '2027-2028',
    ])
  })

  it('is around the current academic year', () => {
    for (const date of [new Date(2026, 7, 31), new Date(2026, 8, 1)]) {
      expect(academicYears({ now: date, before: 0, after: 0 })).toEqual([currentAcademicYear(date)])
    }
  })

  it('takes how many years before and after', () => {
    expect(academicYears({ now, before: 0, after: 2 })).toEqual([
      '2025-2026',
      '2026-2027',
      '2027-2028',
    ])
    expect(academicYears({ now, before: 2, after: 0 })).toEqual([
      '2023-2024',
      '2024-2025',
      '2025-2026',
    ])
  })

  it('checks the format of a year', () => {
    expect(isAcademicYear('2025-2026')).toBe(true)
    expect(isAcademicYear('2025-2027')).toBe(false)
    expect(isAcademicYear('2025/2026')).toBe(false)
    expect(isAcademicYear(' 2025-2026')).toBe(false)
    expect(isAcademicYear(2025)).toBe(false)
  })
})

describe('table pagination', () => {
  it('shows the request pagination in the table', () => {
    expect(toTablePagination({ page: 2, limit: 25, sort: 'name', order: 'asc' }, 70)).toEqual({
      page: 2,
      rowsPerPage: 25,
      sortBy: 'name',
      descending: false,
      rowsNumber: 70,
    })
    expect(toTablePagination({ page: 1, limit: 10 }, 0).sortBy).toBeNull()
  })

  it('turns what the table asks into a change of the pagination', () => {
    expect(
      fromTablePagination({ page: 3, rowsPerPage: 50, sortBy: 'id', descending: true })
    ).toEqual({ page: 3, limit: 50, sort: 'id', order: 'desc' })
    // The sort removed in the table: the default sort of the page applies again
    const cleared = fromTablePagination({ page: 1, rowsPerPage: 10, sortBy: null })
    expect(cleared).toEqual({ page: 1, limit: 10, sort: undefined, order: undefined })
    expect('sort' in cleared).toBe(true)
  })
})
