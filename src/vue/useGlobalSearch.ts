import { computed, ref, shallowRef, toValue, watch, type MaybeRefOrGetter } from 'vue'

/** What the search needs of a group: where its items come from */
export interface SearchSource {
  key: string
  search: (term: string) => Promise<readonly unknown[]>
}

export interface UseGlobalSearchOptions {
  /** The shortest term that searches (default 2) */
  minLength?: number
}

/**
 * The state of the search of the bar: the term, the menu of the results, and what each
 * group found. Each group searches on its own; only the answers of the LATEST term are
 * kept (a slower, older one is dropped), what one group found is shown even when another
 * failed, and `failed` is true only when every group did.
 *
 * The field itself debounces (`q-input :debounce`).
 */
export function useGlobalSearch<G extends SearchSource>(
  groups: MaybeRefOrGetter<readonly G[]>,
  options: UseGlobalSearchOptions = {}
) {
  const minLength = options.minLength ?? 2

  // `q-input clearable` gives null when it is cleared
  const term = ref<string | null>('')
  const open = ref(false)
  const loading = ref(false)
  const failed = ref(false)
  const results = shallowRef<Record<string, readonly unknown[]>>({})
  const hasResults = computed(() => Object.values(results.value).some((items) => items.length > 0))

  // The results of a term already typed, when the field is clicked or focused again
  function openIfTerm() {
    open.value = (term.value ?? '').trim().length >= minLength
  }

  let ticket = 0

  watch(term, async (value) => {
    const q = (value ?? '').trim()
    if (q.length < minLength) {
      ticket++
      open.value = false
      return
    }
    const mine = ++ticket
    open.value = true
    loading.value = true
    failed.value = false
    const searched = [...toValue(groups)]
    const found = await Promise.allSettled(searched.map((group) => group.search(q)))
    if (mine !== ticket) return
    loading.value = false
    const next: Record<string, readonly unknown[]> = {}
    searched.forEach((group, index) => {
      const answer = found[index]
      next[group.key] = answer?.status === 'fulfilled' ? answer.value : []
    })
    results.value = next
    failed.value = found.length > 0 && found.every((answer) => answer.status === 'rejected')
  })

  return { term, open, loading, failed, results, hasResults, openIfTerm }
}
