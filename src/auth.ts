/**
 * The Keycloak group paths: `GroupEnum` of atsig-common, the same values the APIs check.
 * A user may be in several groups: their rights add up (never decide by the first match).
 */
export const GROUPS = {
  applicant: '/Applicants',
  agent: '/Agents',
  parentAgent: '/Agents/Parent',
  childAgent: '/Agents/Child',
  secretary: '/Secretary',
  departmentSecretary: '/Secretary/Department',
  programSecretary: '/Secretary/Program',
  evaluator: '/Evaluators',
  admin: '/Administrators',
} as const

export type GroupPath = (typeof GROUPS)[keyof typeof GROUPS]

/**
 * The group itself or one of its children, like `has_group` of atsig-common (never a
 * substring: `/Secretary/Programme` is not `/Secretary/Program`).
 */
export function hasGroup(groups: readonly string[] | undefined, group: string): boolean {
  return (groups ?? []).some((g) => g === group || g.startsWith(`${group}/`))
}

/** One of the groups (the union of the roles of a page or a route). */
export function hasAnyGroup(groups: readonly string[] | undefined, wanted: readonly string[]) {
  return wanted.some((group) => hasGroup(groups, group))
}
