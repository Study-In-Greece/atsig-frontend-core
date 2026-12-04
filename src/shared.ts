// @atsig/frontend-core/shared: what needs no framework and no other package, so an app
// that is not Vue (the admin, in React) can use it too. The main entry exports all of
// it, with the API client, its errors and the TanStack Query defaults of Vue on top.
export * from './auth'
export * from './redirect'
export * from './enums'
export * from './enumLabels'
export type * from './apiRead'
export * from './programme'
export * from './academicYear'
export * from './pagination'
export * from './upload'
export * from './links'
export * from './applicantProfile'
