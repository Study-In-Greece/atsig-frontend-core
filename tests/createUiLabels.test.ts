import { describe, expect, it } from 'vitest'

import { ApiError } from '../src'
import { createUiLabels } from '../src/ui/createUiLabels'
import { useUiLabelGroup, AtsigUi } from '../src/ui/labels'
import { createApp, defineComponent } from 'vue'

// A vue-i18n of a few messages: a key without one gives the key, `{name}` is replaced
const messages: Record<string, string> = {
  'common.retry': 'Ξανά',
  'common.menu.dashboard': 'Αρχική',
  'common.list.results': '{count} αποτέλεσμα | {count} αποτελέσματα',
  'common.errors.not_found': 'Δεν βρέθηκε',
  'common.file_preview': 'Προεπισκόπηση αρχείου',
  'common.list.close_preview': 'Κλείσιμο',
  'applicant.grade': 'Βαθμός {grade}',
  'applicant.expires': 'Λήγει {date}',
  'enums.gender.male': 'Άνδρας',
}
const calls: unknown[][] = []
const i18n = {
  t(key: string, ...args: unknown[]) {
    calls.push([key, ...args])
    const named = (args[0] ?? {}) as Record<string, unknown>
    const text = messages[key] ?? key
    // the plural of vue-i18n: the second form for a count other than one
    const forms = text.split(' | ')
    const picked =
      typeof args[1] === 'number' && args[1] !== 1 ? (forms[1] ?? text) : (forms[0] ?? text)
    return picked.replace(/\{(\w+)\}/g, (_, name: string) =>
      String((named[name] as string | number | undefined) ?? '')
    )
  },
  te: (key: string) => key in messages,
}

describe('createUiLabels', () => {
  const labels = createUiLabels(i18n)

  it('reads the texts of the app by their keys', () => {
    expect(labels.retry).toBe('Ξανά')
    expect(labels.pageLoad.home).toBe('Αρχική')
    expect(labels.filePreview).toEqual({ title: 'Προεπισκόπηση αρχείου', close: 'Κλείσιμο' })
    // a key without a message gives the key (the app sees what it forgot)
    expect(labels.search?.failed).toBe('common.search.failed')
  })

  it('gives the plural of the language and the values of a text', () => {
    expect(labels.list.results(1)).toBe('1 αποτέλεσμα')
    expect(labels.list.results(3)).toBe('3 αποτελέσματα')
    expect(labels.applicantProfile?.grade(8.5)).toBe('Βαθμός 8.5')
    expect(labels.applicantProfile?.expires('3 Μαρ 2027')).toBe('Λήγει 3 Μαρ 2027')
  })

  it('reads the texts of the profile from common.profile', () => {
    expect(labels.profile?.title).toBe('common.profile.personal')
    expect(labels.profile?.emailReadonly).toBe('common.profile.email_readonly')
    expect(labels.profile?.save).toBe('common.profile.save')
  })

  it('has the message of an API error and the label of an enum value', () => {
    expect(labels.errorText(new ApiError('not_found'))).toBe('Δεν βρέθηκε')
    expect(labels.enumLabel?.('gender', 'Male')).toBe('Άνδρας')
    expect(labels.enumLabel?.('gender', 'Other')).toBe('Other')
  })
})

describe('useUiLabelGroup', () => {
  const Page = defineComponent({ render: () => null })

  it('gives a group, and fails clearly when the app left it out', () => {
    const complete = createApp(Page).use(AtsigUi, { labels: createUiLabels(i18n) })
    expect(complete.runWithContext(() => useUiLabelGroup('filePreview')).close).toBe('Κλείσιμο')

    const withoutIt = createUiLabels(i18n)
    delete withoutIt.filePreview
    const partial = createApp(Page).use(AtsigUi, { labels: withoutIt })
    expect(() => partial.runWithContext(() => useUiLabelGroup('filePreview'))).toThrow(
      /labels\.filePreview is missing/
    )
  })
})
