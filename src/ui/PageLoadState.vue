<template>
  <div v-if="loading" class="sig-load-state__loading">
    <slot name="loading">
      <q-skeleton type="text" width="40%" height="32px" />
      <q-skeleton type="text" width="60%" />
      <q-skeleton class="q-mt-md" height="160px" />
    </slot>
  </div>
  <div v-else-if="error" class="row justify-center">
    <div class="sig-load-state column items-center text-center q-gutter-y-md">
      <q-icon :name="icon" size="4em" color="primary" />
      <div class="text-h6">{{ title }}</div>
      <div class="text-muted">{{ text }}</div>
      <q-btn
        v-if="error.retryable"
        unelevated
        color="secondary"
        icon="refresh"
        :label="labels.retry"
        @click="emit('retry')"
      />
      <q-btn v-else outline color="secondary" icon="home" :label="labels.pageLoad.home" to="/" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import type { ApiError } from '@atsig/frontend-core'
import { useUiLabels } from './labels'

// The main content of a page while it loads, and its load error in the same place:
// a page that fails to load keeps the shell and says why (with "Try again" when it
// may help). A failed action shows a toast instead (the API client).
const props = withDefaults(defineProps<{ loading: boolean; error?: ApiError | null }>(), {
  error: null,
})
const emit = defineEmits<{ retry: [] }>()

const labels = useUiLabels()

const icon = computed(() => {
  switch (props.error?.kind) {
    case 'not_found':
      return 'search_off'
    case 'forbidden':
      return 'lock'
    case 'network':
    case 'timeout':
      return 'cloud_off'
    default:
      return 'error_outline'
  }
})

const title = computed(() => {
  if (props.error?.kind === 'not_found') return labels.pageLoad.notFoundTitle
  if (props.error?.kind === 'forbidden') return labels.pageLoad.forbiddenTitle
  return labels.pageLoad.failedTitle
})

const text = computed(() => {
  if (!props.error) return ''
  if (props.error.kind === 'not_found') return labels.pageLoad.notFoundText
  if (props.error.kind === 'forbidden') return labels.pageLoad.forbiddenText
  return labels.errorText(props.error)
})
</script>

<style lang="scss">
.sig-load-state {
  max-width: 480px;
  padding: 64px 16px;
}

.sig-load-state__loading {
  padding: 8px 0;
}
</style>
