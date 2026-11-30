// The enums of the AtSiG APIs as lists of values (the options of a select) and their
// types. The values are those of the backend (`enums.py`, the OpenAPI schema of the
// same name), in the same order: the backend is the source of truth. The labels are
// the app's (i18n); here are only the values the API sends and accepts.
//
// An app checks them against its generated types (see `SameValues`), so a change of an
// enum in the backend fails its type check after `npm run gen:types`.

/**
 * `true` when the two unions have exactly the same members, `false` otherwise. In an
 * app: `const check: SameValues<SecretaryStatus, components['schemas']['SecretaryStatus']> = true`.
 */
export type SameValues<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false

// --- applications-api ---

/** `ApplicationStatus` */
export const APPLICATION_STATUSES = ['Draft', 'Finalized'] as const
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

/** `SecretaryStatus` (the decision of the secretariat) */
export const SECRETARY_STATUSES = [
  'Pending',
  'Valid',
  'Rejected',
  'Accepted',
  'Runner up',
  'Canceled',
  'Registered',
] as const
export type SecretaryStatus = (typeof SECRETARY_STATUSES)[number]

/** `ApplicantStatus` (the answer of the applicant to an offer) */
export const APPLICANT_STATUSES = ['Pending', 'Rejected', 'Accepted'] as const
export type ApplicantStatus = (typeof APPLICANT_STATUSES)[number]

/** `ReferenceStatus` (a recommendation letter) */
export const REFERENCE_STATUSES = ['Pending', 'Rejected', 'Accepted'] as const
export type ReferenceStatus = (typeof REFERENCE_STATUSES)[number]

/** `ExtraFieldDataType` */
export const EXTRA_FIELD_DATA_TYPES = ['text', 'number', 'date', 'boolean', 'select'] as const
export type ExtraFieldDataType = (typeof EXTRA_FIELD_DATA_TYPES)[number]

/** `ExtraFieldPreset` (the ready-made patterns of a text extra field) */
export const EXTRA_FIELD_PRESETS = ['greek_only', 'latin_only', 'digits'] as const
export type ExtraFieldPreset = (typeof EXTRA_FIELD_PRESETS)[number]

/** `DocumentSource` (a document of an application: uploaded or from the profile) */
export const DOCUMENT_SOURCES = ['upload', 'profile'] as const
export type DocumentSource = (typeof DOCUMENT_SOURCES)[number]

/** `DocumentUploadContext` */
export const DOCUMENT_UPLOAD_CONTEXTS = [
  'call_requirement',
  'secretary_request',
  'voluntary',
] as const
export type DocumentUploadContext = (typeof DOCUMENT_UPLOAD_CONTEXTS)[number]

/** `DocumentTypeCategory` */
export const DOCUMENT_TYPE_CATEGORIES = ['academic', 'professional', 'language', 'general'] as const
export type DocumentTypeCategory = (typeof DOCUMENT_TYPE_CATEGORIES)[number]

/** `DegreeType` (an education degree of the profile) */
export const DEGREE_TYPES = ['High School', 'BSc', 'MSc', 'PhD'] as const
export type DegreeType = (typeof DEGREE_TYPES)[number]

/** `Gender` */
export const GENDERS = ['Male', 'Female', 'Other', 'Not given'] as const
export type Gender = (typeof GENDERS)[number]

/** `AgentType` */
export const AGENT_TYPES = ['parent', 'child'] as const
export type AgentType = (typeof AGENT_TYPES)[number]

// --- programmes-api (and the snapshots of applications-api) ---

/** `RestrictionMode` (the nationalities a call accepts) */
export const RESTRICTION_MODES = ['none', 'deny_list', 'allow_list'] as const
export type RestrictionMode = (typeof RESTRICTION_MODES)[number]

/** `ProgrammeType` of the API (the route types are in `PROGRAMME_ROUTE_TYPES`) */
export const PROGRAMME_API_TYPES = ['Master', 'Bachelor', 'Short Term'] as const
export type ProgrammeApiType = (typeof PROGRAMME_API_TYPES)[number]

/** `MasterType` */
export const MASTER_TYPES = ['msc', 'ma', 'mba', 'llm', 'med', 'other'] as const
export type MasterType = (typeof MASTER_TYPES)[number]

/** `BachelorType` */
export const BACHELOR_TYPES = [
  'bsc',
  'ba',
  'bba',
  'llb',
  'bed',
  'beng',
  'integrated_master',
  'other',
] as const
export type BachelorType = (typeof BACHELOR_TYPES)[number]

/** `ShortTermType` */
export const SHORT_TERM_TYPES = ['Summer', 'Winter'] as const
export type ShortTermType = (typeof SHORT_TERM_TYPES)[number]

/** `AdmissionType` (only `internal` takes applications through AtSiG) */
export const ADMISSION_TYPES = ['internal', 'panhellenic', 'external'] as const
export type AdmissionType = (typeof ADMISSION_TYPES)[number]

/** `StudyModes` */
export const STUDY_MODES = ['In Person', 'Remotely'] as const
export type StudyMode = (typeof STUDY_MODES)[number]

/** `AttendanceMode` (of a call) */
export const ATTENDANCE_MODES = ['full_time', 'part_time', 'undetermined'] as const
export type AttendanceMode = (typeof ATTENDANCE_MODES)[number]

/** `Topics` */
export const TOPICS = [
  'Agriculture',
  'Arts',
  'Economics Management',
  'Education Sciences',
  'Environmental Sciences',
  'Foreign Languages',
  'Health',
  'Humanities',
  'Law Sciences',
  'Literature and Classics',
  'Politics',
  'Psychopedagogy',
  'Science and Engineering',
  'Social Sciences',
  'Sports',
  'Technology',
  'Tourism Studies',
] as const
export type Topic = (typeof TOPICS)[number]

/** `Languages` (the teaching languages of a programme) */
export const LANGUAGES = [
  'Greek',
  'English',
  'French',
  'German',
  'Italian',
  'Russian',
  'Turkish',
  'Spanish',
] as const
export type Language = (typeof LANGUAGES)[number]

/** `StudentOrigin` (whom a tuition fee is for) */
export const STUDENT_ORIGINS = ['all', 'eu', 'non_eu'] as const
export type StudentOrigin = (typeof STUDENT_ORIGINS)[number]

/** `TuitionFeePeriod` */
export const TUITION_FEE_PERIODS = ['total', 'per_semester', 'per_year'] as const
export type TuitionFeePeriod = (typeof TUITION_FEE_PERIODS)[number]

/** `TuitionFeeStudyMode` */
export const TUITION_FEE_STUDY_MODES = ['full_time', 'part_time'] as const
export type TuitionFeeStudyMode = (typeof TUITION_FEE_STUDY_MODES)[number]

/** `AgeGroup` (the survey of foreign students) */
export const AGE_GROUPS = ['up_to_25', 'over_25'] as const
export type AgeGroup = (typeof AGE_GROUPS)[number]

/** `ContactType` (the address of an applicant) */
export const CONTACT_TYPES = ['Primary', 'Secondary'] as const
export type ContactType = (typeof CONTACT_TYPES)[number]

/** `value` is one of `values` (e.g. a value of the URL before it reaches a filter) */
export function isOneOf<const T extends readonly string[]>(
  values: T,
  value: unknown
): value is T[number] {
  return typeof value === 'string' && (values as readonly string[]).includes(value)
}
