import { computed, toValue, type MaybeRefOrGetter } from 'vue'

type DateInput = string | number | Date | null | undefined

/**
 * Dates in the language of the page. `locale`: a BCP 47 tag (`el-GR`, `en-US`) or a
 * ref/getter of it (an app with a language switch passes its store's locale).
 */
export function useDateFormat(locale: MaybeRefOrGetter<string> = 'el-GR') {
  const current = computed(() => toValue(locale))

  const formatDate = (
    date: DateInput,
    options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  ): string => {
    if (!date) return ''

    const d = date instanceof Date ? date : new Date(date)
    if (isNaN(d.getTime())) return ''

    return d.toLocaleString(current.value, options)
  }
  const formatDateTime = (date: DateInput) =>
    formatDate(date, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  // A naive date-time of the API is UTC: '2024-05-03T10:00:00' -> '2024-05-03T10:00:00Z'
  const formatLocalTime = (dateStr: string) => {
    if (!dateStr) return ''
    const utcString = dateStr.endsWith('Z') ? dateStr : `${dateStr}Z`
    return formatDateTime(new Date(utcString))
  }

  return { formatDate, formatDateTime, formatLocalTime }
}
