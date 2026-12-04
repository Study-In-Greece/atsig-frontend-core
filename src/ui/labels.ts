import { inject, type App, type InjectionKey } from 'vue'

import type { ApiError, EnumName } from '@atsig/frontend-core'

/**
 * Every text the components of `@atsig/frontend-core/ui` show. The core knows no
 * language: the app gives them once, with `app.use(AtsigUi, { labels })`.
 */
export interface UiLabels {
  /** The message of an error of the API (e.g. `apiErrorMessage(error, t)`) */
  errorText: (error: ApiError) => string
  /** The button that loads again what failed */
  retry: string
  /** A page (or a preview) that loads, or fails to */
  pageLoad: {
    failedTitle: string
    notFoundTitle: string
    notFoundText: string
    forbiddenTitle: string
    forbiddenText: string
    /** The button of an error that trying again cannot fix (a link to the home page) */
    home: string
  }
  /** The lists: the page, the table, the filters, the preview */
  list: {
    /** "3 results" (with the plural of the language) */
    results: (count: number) => string
    preview: string
    closePreview: string
    /** The link to the whole page of a row, at the bottom of its preview */
    viewRecord: string
    selectRow: string
    loadError: string
    empty: string
    search: string
    /** The × of a filter that is set */
    clear: string
  }
  /** The frame of the app */
  shell: {
    menuOpen: string
    menuExpand: string
    menuCollapse: string
    login: string
  }
  /**
   * The groups below are only for the components that need them (a component without
   * its group fails with a message that says so). `createUiLabels` gives all of them.
   */
  /** The dialog of a file (FilePreviewDialog) */
  filePreview?: { title: string; close: string }
  /** The search of the bar (GlobalSearch) */
  search?: { placeholder: string; loading: string; failed: string; empty: string }
  /** The page of an error (ErrorPage) */
  errorPage?: {
    nothingHere: string
    forbidden: string
    notFound: string
    server: string
    unknown: string
    home: string
  }
  /** The profile of an applicant (ApplicantProfileView) */
  applicantProfile?: ApplicantProfileLabels
  /** The details of the signed-in user (ProfileNamesCard) */
  profile?: {
    title: string
    firstName: string
    lastName: string
    email: string
    emailReadonly: string
    nameRequired: string
    updated: string
    edit: string
    cancel: string
    save: string
  }
  /** The label of a value of an API enum (see `useEnumLabels`) */
  enumLabel?: (name: EnumName, value: string | null | undefined) => string
}

/** The texts of the profile of an applicant */
export interface ApplicantProfileLabels {
  photo: string
  cv: string
  /** The button that downloads every file of the applicant */
  folder: string
  details: string
  email: string
  phone: string
  birth: string
  gender: string
  nationalities: string
  idNumber: string
  sections: {
    contact: string
    education: string
    languages: string
    work: string
    certifications: string
    other: string
  }
  /** A section without records */
  none: string
  grade: (grade: string | number) => string
  dissertation: string
  dissertationFile: string
  /** The button of a file of a record */
  file: string
  score: (score: string | number) => string
  /** The end of a job that has none */
  now: string
  expires: (date: string) => string
  noExpiry: string
  credential: string
}

export const UI_LABELS: InjectionKey<UiLabels> = Symbol('atsig-ui-labels')

/** Gives the texts of the components to the app: `app.use(AtsigUi, { labels })` */
export const AtsigUi = {
  install(app: App, options: { labels: UiLabels }) {
    app.provide(UI_LABELS, options.labels)
  },
}

/** The texts of the components (a component calls it in its setup) */
export function useUiLabels(): UiLabels {
  const labels = inject(UI_LABELS, null)
  if (!labels) throw new Error('@atsig/frontend-core/ui: app.use(AtsigUi, { labels }) is missing')
  return labels
}

type LabelGroup =
  'filePreview' | 'search' | 'errorPage' | 'applicantProfile' | 'profile' | 'enumLabel'

/** One of the optional groups of the texts (a component calls it in its setup) */
export function useUiLabelGroup<K extends LabelGroup>(group: K): NonNullable<UiLabels[K]> {
  const given = useUiLabels()[group]
  if (!given) {
    throw new Error(
      `@atsig/frontend-core/ui: labels.${group} is missing (createUiLabels(i18n) gives it)`
    )
  }
  return given
}
