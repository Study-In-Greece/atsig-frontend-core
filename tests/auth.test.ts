import { describe, expect, it } from 'vitest'
import { GROUPS, hasAnyGroup, hasGroup } from '../src/auth'
import { toSafeInternalPath } from '../src/redirect'

describe('hasGroup', () => {
  it('matches the group and its children, never a substring', () => {
    expect(hasGroup(['/Secretary/Program'], GROUPS.secretary)).toBe(true)
    expect(hasGroup(['/Secretary/Program'], GROUPS.programSecretary)).toBe(true)
    expect(hasGroup(['/Secretary/Programme'], GROUPS.programSecretary)).toBe(false)
    expect(hasGroup(['/SecretaryX'], GROUPS.secretary)).toBe(false)
    expect(hasGroup(['/Administrators'], GROUPS.admin)).toBe(true)
    expect(hasGroup(undefined, GROUPS.admin)).toBe(false)
  })

  it('adds up the roles', () => {
    const groups = ['/Applicants', '/Secretary/Department']
    expect(hasAnyGroup(groups, [GROUPS.admin, GROUPS.departmentSecretary])).toBe(true)
    expect(hasAnyGroup(groups, [GROUPS.admin, GROUPS.evaluator])).toBe(false)
  })
})

describe('toSafeInternalPath', () => {
  it('keeps a path of the app', () => {
    expect(toSafeInternalPath('/en/programmes?page=2#top')).toBe('/en/programmes?page=2#top')
    expect(toSafeInternalPath(['/calls/1', '/x'])).toBe('/calls/1')
  })

  it.each([
    ['//evil.com/x'],
    ['/\\evil.com'],
    ['https://evil.com'],
    ['javascript:alert(1)'],
    ['programmes'],
    ['/a b'],
    ['/a\u0000b'],
    [''],
    [42],
    [undefined],
    ['/' + 'a'.repeat(2048)],
  ])('refuses %j', (raw) => {
    expect(toSafeInternalPath(raw, '/home')).toBe('/home')
  })
})
