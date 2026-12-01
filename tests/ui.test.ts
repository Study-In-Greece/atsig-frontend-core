import { describe, expect, it } from 'vitest'
import { createApp, defineComponent } from 'vue'

import { ApiError } from '../src'
import { AtsigUi, useUiLabels, type UiLabels } from '../src/ui/labels'

const labels: UiLabels = {
  errorText: (error) => `error: ${error.kind}`,
  retry: 'Try again',
  pageLoad: {
    failedTitle: 'Failed',
    notFoundTitle: 'Not found',
    notFoundText: 'It does not exist.',
    forbiddenTitle: 'No access',
    forbiddenText: 'You may not see it.',
    home: 'Home',
  },
  list: {
    results: (count) => `${count} ${count === 1 ? 'result' : 'results'}`,
    preview: 'Preview',
    closePreview: 'Close the preview',
    viewRecord: 'View',
    selectRow: 'Select the row',
    loadError: 'The list could not load.',
    empty: 'Nothing found',
    search: 'Search',
    clear: 'Clear',
  },
  shell: {
    menuOpen: 'Menu',
    menuExpand: 'Open the menu',
    menuCollapse: 'Close the menu',
    login: 'Sign in',
  },
}

describe('AtsigUi', () => {
  const Page = defineComponent({ render: () => null })

  it('gives the texts of the app to the components', () => {
    const app = createApp(Page).use(AtsigUi, { labels })
    const given = app.runWithContext(() => useUiLabels())
    expect(given).toBe(labels)
    // the plural and the message of an error are the app's own functions
    expect(given.list.results(1)).toBe('1 result')
    expect(given.list.results(3)).toBe('3 results')
    expect(given.errorText(new ApiError('not_found'))).toBe('error: not_found')
  })

  it('fails with a clear message when the app forgot to install it', () => {
    const app = createApp(Page)
    expect(() => app.runWithContext(() => useUiLabels())).toThrow(/AtsigUi, \{ labels \}/)
  })
})
