import { apiErrorMessage } from '@atsig/frontend-core'
import { useEnumLabels } from '@atsig/frontend-core/vue'

import type { UiLabels } from './labels'

/**
 * What `createUiLabels` needs of vue-i18n (`i18n.global` of the app): the core does not
 * depend on it. Method signatures, so the overloads of `t` of vue-i18n fit.
 */
export interface UiLabelsI18n {
  t(key: string, ...args: unknown[]): string
  te(key: string): boolean
}

/**
 * Every text of the components of `@atsig/frontend-core/ui`, read from the messages of
 * the app (Greek only: read once, in a boot file):
 *
 *   app.use(AtsigUi, { labels: createUiLabels(i18n.global) })
 *
 * The keys it reads (the README has them with their texts): `common.retry`,
 * `common.page_load.*`, `common.list.*`, `common.menu.*`, `common.search.*`,
 * `common.file_preview`, `common.profile.*`, `common.error_page.*`, `common.errors.*` (also for the messages
 * of the API errors), `applicant.*` and `enums.*` (see `useEnumLabels`).
 */
export function createUiLabels(i18n: UiLabelsI18n): UiLabels {
  const t = (key: string) => i18n.t(key)
  const named = (key: string, values: Record<string, unknown>) => i18n.t(key, values)
  const enumLabels = useEnumLabels({ t, te: (key) => i18n.te(key) })

  return {
    errorText: (error) => apiErrorMessage(error, t),
    retry: t('common.retry'),
    pageLoad: {
      failedTitle: t('common.page_load.failed_title'),
      notFoundTitle: t('common.page_load.not_found_title'),
      notFoundText: t('common.page_load.not_found_text'),
      forbiddenTitle: t('common.page_load.forbidden_title'),
      forbiddenText: t('common.page_load.forbidden_text'),
      home: t('common.menu.dashboard'),
    },
    list: {
      results: (count) => i18n.t('common.list.results', { count }, count),
      preview: t('common.list.preview'),
      closePreview: t('common.list.close_preview'),
      viewRecord: t('common.list.view_record'),
      selectRow: t('common.list.select_row'),
      loadError: t('common.list.load_error'),
      empty: t('common.list.empty'),
      search: t('common.list.search'),
      clear: t('common.list.clear'),
    },
    shell: {
      menuOpen: t('common.menu.open'),
      menuExpand: t('common.menu.expand'),
      menuCollapse: t('common.menu.collapse'),
      login: t('common.menu.login'),
    },
    filePreview: { title: t('common.file_preview'), close: t('common.list.close_preview') },
    search: {
      placeholder: t('common.search.placeholder'),
      loading: t('common.search.loading'),
      failed: t('common.search.failed'),
      empty: t('common.list.empty'),
    },
    errorPage: {
      nothingHere: t('common.error_page.nothing_here'),
      forbidden: t('common.errors.forbidden'),
      notFound: t('common.errors.not_found'),
      server: t('common.errors.server'),
      unknown: t('common.errors.unknown'),
      home: t('common.error_page.home'),
    },
    applicantProfile: {
      photo: t('applicant.photo'),
      cv: t('applicant.cv'),
      folder: t('applicant.folder'),
      details: t('applicant.details'),
      email: t('applicant.email'),
      phone: t('applicant.phone'),
      birth: t('applicant.birth'),
      gender: t('applicant.gender'),
      nationalities: t('applicant.nationalities'),
      idNumber: t('applicant.id_number'),
      sections: {
        contact: t('applicant.sections.contact'),
        education: t('applicant.sections.education'),
        languages: t('applicant.sections.languages'),
        work: t('applicant.sections.work'),
        certifications: t('applicant.sections.certifications'),
        other: t('applicant.sections.other'),
      },
      none: t('applicant.none'),
      grade: (grade) => named('applicant.grade', { grade }),
      dissertation: t('applicant.dissertation'),
      dissertationFile: t('applicant.dissertation_file'),
      file: t('applicant.file'),
      score: (score) => named('applicant.score', { score }),
      now: t('applicant.now'),
      expires: (date) => named('applicant.expires', { date }),
      noExpiry: t('applicant.no_expiry'),
      credential: t('applicant.credential'),
    },
    profile: {
      title: t('common.profile.personal'),
      firstName: t('common.profile.first_name'),
      lastName: t('common.profile.last_name'),
      email: t('common.profile.email'),
      emailReadonly: t('common.profile.email_readonly'),
      nameRequired: t('common.profile.name_required'),
      updated: t('common.profile.updated'),
      edit: t('common.profile.edit'),
      cancel: t('common.profile.cancel'),
      save: t('common.profile.save'),
    },
    enumLabel: (name, value) => enumLabels.label(name, value),
  }
}
