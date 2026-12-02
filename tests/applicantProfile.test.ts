import { describe, expect, it } from 'vitest'

import { applicantProfileLinks, phoneDigits } from '../src'

describe('applicantProfileLinks', () => {
  it('lists the profiles that are web addresses, in a fixed order', () => {
    expect(
      applicantProfileLinks({
        scopus_profile: 'https://www.scopus.com/authid/detail.uri?authorId=1',
        linkedin_profile: 'https://www.linkedin.com/in/someone',
        scholar_profile: null,
      })
    ).toEqual([
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/someone' },
      { label: 'Scopus', href: 'https://www.scopus.com/authid/detail.uri?authorId=1' },
    ])
  })

  it('never makes a link of something that is not a web address', () => {
    expect(
      applicantProfileLinks({
        linkedin_profile: 'javascript:alert(1)',
        scholar_profile: 'not a link',
        scopus_profile: undefined,
      })
    ).toEqual([])
  })
})

describe('phoneDigits', () => {
  it('keeps the digits, for a WhatsApp or Viber link', () => {
    expect(phoneDigits('+30 691 234 5678')).toBe('306912345678')
    expect(phoneDigits('(+30) 21-0123')).toBe('30210123')
    expect(phoneDigits('')).toBe('')
    expect(phoneDigits(null)).toBe('')
  })
})
