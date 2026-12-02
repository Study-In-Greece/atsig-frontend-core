import { describe, expect, it } from 'vitest'

import { useApplicationStatus, useCallStatus } from '../src/vue'

const messages: Record<string, string> = {
  'enums.application_status.draft': 'Πρόχειρη',
  'enums.secretary_status.runner_up': 'Επιλαχών',
  'enums.applicant_status.accepted': 'Αποδοχή',
  'calls.status_archived': 'Αρχειοθετημένη',
  'calls.status_hidden': 'Κρυφή',
  'calls.status_open': 'Ανοιχτή',
  'calls.status_closed': 'Κλειστή',
  'other.status_open': 'Open',
}
const i18n = { t: (key: string) => messages[key] ?? key, te: (key: string) => key in messages }

describe('useApplicationStatus', () => {
  it('gives the label of the app and the colour of the core', () => {
    const { applicationStatus, secretaryStatus, applicantStatus } = useApplicationStatus(i18n)
    expect(applicationStatus('Draft')).toEqual({ label: 'Πρόχειρη', color: 'status-draft' })
    expect(secretaryStatus('Runner up')).toEqual({ label: 'Επιλαχών', color: 'status-runner-up' })
    expect(applicantStatus('Accepted')).toEqual({ label: 'Αποδοχή', color: 'status-accepted' })
  })

  it('shows a value without a label as it is, with a neutral colour for an unknown one', () => {
    const { applicationStatus, secretaryStatus } = useApplicationStatus(i18n)
    expect(applicationStatus('Finalized').label).toBe('Finalized')
    expect(secretaryStatus('Unknown' as never)).toEqual({
      label: 'Unknown',
      color: 'status-pending',
    })
  })
})

describe('useCallStatus', () => {
  const { callStatus } = useCallStatus(i18n)

  it('says archived first, then hidden, open and closed', () => {
    expect(callStatus({ is_open: true, is_archived: true, is_hidden: true }).color).toBe(
      'status-archived'
    )
    expect(callStatus({ is_open: true, is_archived: false, is_hidden: true })).toEqual({
      label: 'Κρυφή',
      color: 'status-hidden',
    })
    expect(callStatus({ is_open: true, is_archived: false })).toEqual({
      label: 'Ανοιχτή',
      color: 'status-open',
    })
    expect(callStatus({ is_open: false, is_archived: false }).label).toBe('Κλειστή')
  })

  it('reads the messages of another prefix', () => {
    const other = useCallStatus(i18n, { prefix: 'other' })
    expect(other.callStatus({ is_open: true, is_archived: false }).label).toBe('Open')
  })
})
