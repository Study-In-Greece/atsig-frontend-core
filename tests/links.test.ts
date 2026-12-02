import { describe, expect, it } from 'vitest'

import { webUrl } from '../src'

describe('webUrl', () => {
  it('keeps a web address and normalizes it', () => {
    expect(webUrl('https://www.linkedin.com/in/someone')).toBe(
      'https://www.linkedin.com/in/someone'
    )
    expect(webUrl('http://example.gr')).toBe('http://example.gr/')
  })

  it('refuses what is not a web address with a host', () => {
    expect(webUrl('javascript:alert(1)')).toBeUndefined()
    expect(webUrl('data:text/html,<b>x</b>')).toBeUndefined()
    expect(webUrl('ftp://example.gr')).toBeUndefined()
    expect(webUrl('www.example.gr')).toBeUndefined()
    expect(webUrl('')).toBeUndefined()
    expect(webUrl(null)).toBeUndefined()
    expect(webUrl(undefined)).toBeUndefined()
  })
})
