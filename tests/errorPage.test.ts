import { describe, expect, it } from 'vitest'

import { resolveErrorPage } from '../src/router'

describe('resolveErrorPage', () => {
  it('is a 404 for an address that does not exist', () => {
    expect(resolveErrorPage({})).toEqual({ status: 404, kind: 'nothingHere' })
  })

  it('is a 403 for a page of a role the user does not have', () => {
    expect(resolveErrorPage({ reason: 'forbidden' })).toEqual({ status: 403, kind: 'forbidden' })
    expect(resolveErrorPage({ reason: 'other' })).toEqual({ status: 404, kind: 'nothingHere' })
  })

  it('takes the status of a page that could not load its data', () => {
    expect(resolveErrorPage({ status: '403' })).toEqual({ status: 403, kind: 'forbidden' })
    expect(resolveErrorPage({ status: '404' })).toEqual({ status: 404, kind: 'notFound' })
    expect(resolveErrorPage({ status: '500' })).toEqual({ status: 500, kind: 'server' })
    expect(resolveErrorPage({ status: '503' })).toEqual({ status: 503, kind: 'server' })
    expect(resolveErrorPage({ status: '409' })).toEqual({ status: 409, kind: 'unknown' })
  })

  it('takes the first of a repeated parameter, and ignores what is not a status', () => {
    expect(resolveErrorPage({ status: ['500', '404'] })).toEqual({ status: 500, kind: 'server' })
    expect(resolveErrorPage({ status: 'abc' })).toEqual({ status: 404, kind: 'nothingHere' })
    // a failure without a status (the network): the status 0 of the API client
    expect(resolveErrorPage({ status: '0' })).toEqual({ status: 404, kind: 'nothingHere' })
  })
})
