import { inject, type App, type InjectionKey } from 'vue'

import type { ApiError } from '@atsig/frontend-core'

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
