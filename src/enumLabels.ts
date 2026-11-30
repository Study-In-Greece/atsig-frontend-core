// The labels of the API enums: the app keeps them in its i18n, under `enums.<name>.<key>`
// (`enums.programme_type.short_term`); these are the values and the keys.
import {
  ADMISSION_TYPES,
  AGE_GROUPS,
  APPLICANT_STATUSES,
  APPLICATION_STATUSES,
  ATTENDANCE_MODES,
  BACHELOR_TYPES,
  CONTACT_TYPES,
  DEGREE_TYPES,
  GENDERS,
  LANGUAGES,
  MASTER_TYPES,
  PROGRAMME_API_TYPES,
  REFERENCE_STATUSES,
  RESTRICTION_MODES,
  SECRETARY_STATUSES,
  SHORT_TERM_TYPES,
  STUDENT_ORIGINS,
  STUDY_MODES,
  TOPICS,
  TUITION_FEE_PERIODS,
  TUITION_FEE_STUDY_MODES,
} from './enums'

/** The values of each enum, by the name of its labels in the i18n (`enums.<name>`) */
export const ENUM_VALUES = {
  programme_type: PROGRAMME_API_TYPES,
  master_type: MASTER_TYPES,
  bachelor_type: BACHELOR_TYPES,
  short_term_type: SHORT_TERM_TYPES,
  admission_type: ADMISSION_TYPES,
  study_mode: STUDY_MODES,
  topic: TOPICS,
  language: LANGUAGES,
  attendance_mode: ATTENDANCE_MODES,
  restriction_mode: RESTRICTION_MODES,
  application_status: APPLICATION_STATUSES,
  secretary_status: SECRETARY_STATUSES,
  applicant_status: APPLICANT_STATUSES,
  reference_status: REFERENCE_STATUSES,
  gender: GENDERS,
  age_group: AGE_GROUPS,
  degree_type: DEGREE_TYPES,
  contact_type: CONTACT_TYPES,
  fee_study_mode: TUITION_FEE_STUDY_MODES,
  fee_origin: STUDENT_ORIGINS,
  fee_period: TUITION_FEE_PERIODS,
} as const

export type EnumName = keyof typeof ENUM_VALUES
export type EnumValue<N extends EnumName> = (typeof ENUM_VALUES)[N][number]

/**
 * The key of a message for a value of the API: the keys are snake_case, the values are
 * not ("Runner up" -> `runner_up`, "Short Term" -> `short_term`, "PhD" -> `ph_d`).
 */
export const messageKey = (value: string): string =>
  value
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
