import { describe, expect, it } from 'vitest'

import { profileInitials, trimNames } from '../src/ui/profile'

describe('profileInitials', () => {
  it('takes the first letter of each name, in capitals', () => {
    expect(profileInitials('Μαρία', 'παπαδοπούλου')).toBe('ΜΠ')
    expect(profileInitials('  anna ', ' Smith')).toBe('AS')
  })

  it('works with one name or none', () => {
    expect(profileInitials('Anna', '')).toBe('A')
    expect(profileInitials('', ' ')).toBe('?')
  })
})

describe('trimNames', () => {
  it('removes the spaces around the names only', () => {
    expect(trimNames({ first_name: ' Anna Maria ', last_name: 'Smith  ' })).toEqual({
      first_name: 'Anna Maria',
      last_name: 'Smith',
    })
  })
})
