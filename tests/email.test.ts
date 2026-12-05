import { describe, expect, it } from 'vitest'

import { splitEmail } from '../src/ui/email'

describe('splitEmail', () => {
  it('splits before the "@"', () => {
    expect(splitEmail('someone.long123@example.com')).toEqual(['someone.long123', '@example.com'])
  })

  it('splits before the last "@"', () => {
    expect(splitEmail('"a@b"@example.com')).toEqual(['"a@b"', '@example.com'])
  })

  it('keeps whole what has no name before an "@"', () => {
    expect(splitEmail('not an email')).toEqual(['not an email', ''])
    expect(splitEmail('@example.com')).toEqual(['@example.com', ''])
    expect(splitEmail('')).toEqual(['', ''])
  })
})
