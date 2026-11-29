import type { ProgrammeApiType } from './enums'

/** The programme types of the URLs (`/msc/...`); the API has `PROGRAMME_API_TYPES` */
export const PROGRAMME_ROUTE_TYPES = ['msc', 'bsc', 'short'] as const
export type ProgrammeRouteType = (typeof PROGRAMME_ROUTE_TYPES)[number]

export const routeTypeToApiType: Readonly<Record<ProgrammeRouteType, ProgrammeApiType>> = {
  msc: 'Master',
  bsc: 'Bachelor',
  short: 'Short Term',
}

export const apiTypeToRouteType: Readonly<Record<ProgrammeApiType, ProgrammeRouteType>> = {
  Master: 'msc',
  Bachelor: 'bsc',
  'Short Term': 'short',
}

export function toApiType(type: ProgrammeRouteType): ProgrammeApiType {
  return routeTypeToApiType[type]
}

export function toRouteType(type: ProgrammeApiType): ProgrammeRouteType {
  return apiTypeToRouteType[type]
}

/** A route parameter is a programme type (anything else: a 404 of the app) */
export function isProgrammeRouteType(value: unknown): value is ProgrammeRouteType {
  return typeof value === 'string' && (PROGRAMME_ROUTE_TYPES as readonly string[]).includes(value)
}
