import type { ApplicantStatus, ApplicationStatus, SecretaryStatus } from '../enums'
import { useEnumLabels, type EnumLabelsI18n } from './useEnumLabels'

/** A status as the label and the colour of a badge (`color="status-<name>"` of Quasar) */
export interface StatusBadge {
  label: string
  color: string
}

// The colour of each status: its value is in $status-colors (scss/variables.scss)
const SECRETARY_COLORS: Record<SecretaryStatus, string> = {
  Pending: 'status-pending',
  Valid: 'status-valid',
  Accepted: 'status-accepted',
  Rejected: 'status-rejected',
  'Runner up': 'status-runner-up',
  Canceled: 'status-canceled',
  Registered: 'status-registered',
}
const APPLICATION_COLORS: Record<ApplicationStatus, string> = {
  Draft: 'status-draft',
  Finalized: 'status-finalized',
}
const APPLICANT_COLORS: Record<ApplicantStatus, string> = {
  Pending: 'status-pending',
  Accepted: 'status-accepted',
  Rejected: 'status-rejected',
}

/**
 * The three statuses of an application as a badge (label from the `enums` messages of
 * the app, see `useEnumLabels`; the colour from the palette of the core).
 *
 *   const { applicationStatus, secretaryStatus, applicantStatus } = useApplicationStatus(useI18n())
 */
export function useApplicationStatus(i18n: EnumLabelsI18n) {
  const enumLabels = useEnumLabels(i18n)

  const applicationStatus = (value: ApplicationStatus): StatusBadge => ({
    label: enumLabels.label('application_status', value),
    color: APPLICATION_COLORS[value] ?? 'status-draft',
  })
  const secretaryStatus = (value: SecretaryStatus): StatusBadge => ({
    label: enumLabels.label('secretary_status', value),
    color: SECRETARY_COLORS[value] ?? 'status-pending',
  })
  const applicantStatus = (value: ApplicantStatus): StatusBadge => ({
    label: enumLabels.label('applicant_status', value),
    color: APPLICANT_COLORS[value] ?? 'status-pending',
  })

  return { applicationStatus, secretaryStatus, applicantStatus }
}

/** What a call must say about itself to have a status */
export interface CallFlags {
  is_open: boolean
  is_archived: boolean
  /** Its programme is archived (a list for the secretariat; the others do not send it) */
  is_hidden?: boolean | undefined
}

/**
 * The status of a call as one badge: archived, hidden (its programme is archived), open,
 * or closed. The texts are the messages `<prefix>.status_archived|hidden|open|closed` of
 * the app (`prefix`: `calls` by default).
 */
export function useCallStatus(i18n: Pick<EnumLabelsI18n, 't'>, settings: { prefix?: string } = {}) {
  const prefix = settings.prefix ?? 'calls'

  function callStatus(call: CallFlags): StatusBadge {
    if (call.is_archived) {
      return { label: i18n.t(`${prefix}.status_archived`), color: 'status-archived' }
    }
    if (call.is_hidden) {
      return { label: i18n.t(`${prefix}.status_hidden`), color: 'status-hidden' }
    }
    if (call.is_open) return { label: i18n.t(`${prefix}.status_open`), color: 'status-open' }
    return { label: i18n.t(`${prefix}.status_closed`), color: 'status-closed' }
  }

  return { callStatus }
}
