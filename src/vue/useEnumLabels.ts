import { ENUM_VALUES, messageKey, type EnumName, type EnumValue } from '../enumLabels'

/** What the composable needs of vue-i18n (`useI18n()` of the app): the core does not depend on it */
export interface EnumLabelsI18n {
  t: (key: string) => string
  te: (key: string) => boolean
}

export interface EnumOption<N extends EnumName> {
  label: string
  value: EnumValue<N>
}

export interface EnumLabelsOptions {
  /** Where the labels are in the messages of the app (default `enums`) */
  prefix?: string
}

/**
 * The label of a value of an API enum, and the options of a select. The label is the
 * message `<prefix>.<name>.<messageKey(value)>` of the app ("Short Term" ->
 * `enums.programme_type.short_term`); a value without a label is shown as it is.
 *
 *   const { label, options } = useEnumLabels(useI18n())
 */
export function useEnumLabels(i18n: EnumLabelsI18n, settings: EnumLabelsOptions = {}) {
  const prefix = settings.prefix ?? 'enums'

  function label(name: EnumName, value: string | null | undefined): string {
    if (!value) return ''
    const key = `${prefix}.${name}.${messageKey(value)}`
    return i18n.te(key) ? i18n.t(key) : value
  }

  function labels(name: EnumName, values: readonly string[] | null | undefined): string[] {
    return (values ?? []).map((value) => label(name, value))
  }

  /** The options of a select, in the order of the API; `exclude`: values the app does not offer */
  function options<N extends EnumName>(
    name: N,
    { exclude = [] }: { exclude?: readonly EnumValue<N>[] } = {}
  ): EnumOption<N>[] {
    const values = ENUM_VALUES[name] as readonly EnumValue<N>[]
    return values
      .filter((value) => !exclude.includes(value))
      .map((value) => ({ value, label: label(name, value) }))
  }

  return { label, labels, options }
}
