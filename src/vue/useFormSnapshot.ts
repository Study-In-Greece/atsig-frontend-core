import { ref, watch, watchEffect, type Ref, type WatchSource } from 'vue'

/**
 * The data a form starts from, taken once: a later refetch of the query (another
 * page invalidated it, the network came back) never resets what the user typed.
 *
 * Taken when the query has data and is not fetching: data from the cache that is
 * being checked again waits for the answer, so the form starts from the latest data.
 * `scope` (the applicant, the id of the entry): another one takes a new snapshot.
 */
export function useFormSnapshot<T>(
  data: Ref<T | null | undefined>,
  isFetching: Ref<boolean>,
  scope: WatchSource<unknown>
): Ref<T | null> {
  const snapshot = ref(null) as Ref<T | null>
  watch(scope, () => {
    snapshot.value = null
  })
  watchEffect(() => {
    if (snapshot.value === null && data.value && !isFetching.value) {
      snapshot.value = JSON.parse(JSON.stringify(data.value)) as T
    }
  })
  return snapshot
}
