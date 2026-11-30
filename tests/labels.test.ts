import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTACT_TYPES, ENUM_VALUES, messageKey, type ApiRead } from '../src'
import { useEnumLabels } from '../src/vue'

// The useQuasar of a phone or a desktop, for useFilePreview
const platform = { is: { mobile: false } }
vi.mock('quasar', () => ({ useQuasar: () => ({ platform }) }))
const { useFilePreview } = await import('../src/quasar')

describe('messageKey', () => {
  it('turns a value of the API into the key of its message', () => {
    expect(messageKey('Runner up')).toBe('runner_up')
    expect(messageKey('Short Term')).toBe('short_term')
    expect(messageKey('PhD')).toBe('ph_d')
    expect(messageKey('MSc')).toBe('msc')
    expect(messageKey('non_eu')).toBe('non_eu')
    expect(messageKey('In Person')).toBe('in_person')
  })
})

describe('useEnumLabels', () => {
  const messages: Record<string, string> = {
    'enums.programme_type.short_term': 'Short course',
    'enums.contact_type.primary': 'Κύρια',
    'labels.gender.male': 'Άνδρας',
  }
  const i18n = { t: (key: string) => messages[key] ?? key, te: (key: string) => key in messages }

  it('gives the label of a value, or the value when it has none', () => {
    const { label, labels } = useEnumLabels(i18n)
    expect(label('programme_type', 'Short Term')).toBe('Short course')
    expect(label('programme_type', 'Master')).toBe('Master')
    expect(label('programme_type', null)).toBe('')
    expect(labels('contact_type', ['Primary', 'Secondary'])).toEqual(['Κύρια', 'Secondary'])
    expect(labels('contact_type', undefined)).toEqual([])
  })

  it('lists the options in the order of the API, without the excluded ones', () => {
    const { options } = useEnumLabels(i18n)
    expect(options('contact_type')).toEqual([
      { value: 'Primary', label: 'Κύρια' },
      { value: 'Secondary', label: 'Secondary' },
    ])
    const languages = options('language', { exclude: ['Russian'] }).map((o) => o.value)
    expect(languages).toEqual(ENUM_VALUES.language.filter((value) => value !== 'Russian'))
  })

  it('reads the labels under another prefix', () => {
    const { label } = useEnumLabels(i18n, { prefix: 'labels' })
    expect(label('gender', 'Male')).toBe('Άνδρας')
  })

  it('knows the contact types of the API', () => {
    expect(ENUM_VALUES.contact_type).toBe(CONTACT_TYPES)
  })
})

describe('ApiRead', () => {
  it('makes every field of a response present, at every depth', () => {
    type Schema = { id: number; tags?: string[]; nested?: { note?: string | null }[] }
    type Expected = { id: number; tags: string[]; nested: { note: string | null }[] }
    const value: ApiRead<Schema> = { id: 1, tags: [], nested: [{ note: null }] }
    const same: ApiRead<Schema> extends Expected
      ? Expected extends ApiRead<Schema>
        ? true
        : false
      : false = true
    expect([value.id, same]).toEqual([1, true])
  })
})

describe('useFilePreview', () => {
  const open = vi.fn()
  vi.stubGlobal('window', { open })
  afterEach(() => {
    open.mockReset()
    platform.is.mobile = false
  })

  it('shows a URL in the dialog on a desktop', () => {
    const preview = useFilePreview()
    preview.openFile('https://files/x.pdf')
    expect(preview.previewDialog.value).toBe(true)
    expect(preview.iframeUrl.value).toBe('https://files/x.pdf')
    preview.closePreview()
    expect([preview.previewDialog.value, preview.iframeUrl.value]).toEqual([false, null])
  })

  it('opens a URL in a new tab on a phone, without access to the page', () => {
    platform.is.mobile = true
    const preview = useFilePreview()
    preview.openFile('https://files/x.pdf')
    expect(open).toHaveBeenCalledWith('https://files/x.pdf', '_blank', 'noopener')
    expect(preview.previewDialog.value).toBe(false)
  })
})
