<template>
  <section class="sig-preview">
    <header class="sig-preview__header row items-center no-wrap">
      <div class="col sig-section-title ellipsis">{{ title }}</div>
      <q-btn
        flat
        round
        dense
        icon="close"
        :aria-label="labels.list.closePreview"
        @click="emit('close')"
      />
    </header>

    <div class="sig-preview__body">
      <PageLoadState
        v-if="loading || error"
        :loading="loading"
        :error="error ?? null"
        @retry="emit('retry')"
      />
      <slot v-else />
    </div>

    <footer v-if="to" class="sig-preview__footer">
      <q-btn
        unelevated
        no-caps
        color="secondary"
        class="full-width"
        :label="labels.list.viewRecord"
        :to="to"
      />
    </footer>
  </section>
</template>

<script setup lang="ts">
import type { ApiError } from '@atsig/frontend-core'
import type { RouteLocationRaw } from 'vue-router'

import PageLoadState from './PageLoadState.vue'
import { useUiLabels } from './labels'

// The preview of a row of a list: its title and the close button on top, the summary of
// the row (its own query) in a body that scrolls, the link to its whole page at the bottom
defineProps<{
  title?: string | undefined
  to?: RouteLocationRaw | undefined
  loading: boolean
  error?: ApiError | null
}>()
const emit = defineEmits<{ close: []; retry: [] }>()
const labels = useUiLabels()
</script>
