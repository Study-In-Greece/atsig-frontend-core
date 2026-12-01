import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/**
 * The row of a list open in its preview, kept in the URL (`?preview=<id>`): the back
 * button closes it and the link can be shared. Opening the same row again closes it.
 * The list declares `preview` in the parsers of its URL (and never sends it to the API).
 */
export function usePreview(param = 'preview') {
  const route = useRoute()
  const router = useRouter()

  const id = computed(() => {
    const value = Number(route.query[param])
    return Number.isInteger(value) && value > 0 ? value : null
  })

  function open(value: number, extra: Record<string, string> = {}) {
    if (id.value === value) return close(Object.keys(extra))
    void router.push({ query: { ...route.query, ...extra, [param]: String(value) } })
  }

  function close(extra: string[] = []) {
    const query = { ...route.query, [param]: undefined }
    for (const key of extra) query[key] = undefined
    void router.replace({ query })
  }

  return { id, open, close }
}
