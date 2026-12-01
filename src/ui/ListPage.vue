<template>
  <div class="sig-list-page" :class="{ 'sig-list-page--fill': fill }">
    <div class="sig-list-header row items-center q-gutter-x-md q-gutter-y-sm">
      <h1 v-if="title" class="sig-page-title">{{ title }}</h1>
      <span v-if="count !== undefined" class="sig-list-count">
        {{ labels.list.results(count) }}
      </span>
      <q-space />
      <slot name="actions" />
    </div>

    <slot name="views" />

    <div class="sig-list-toolbar row items-center q-gutter-sm">
      <slot name="toolbar" />
      <div class="sig-list-toolbar__end"><slot name="toolbar-end" /></div>
    </div>

    <div class="sig-list-page__body"><slot /></div>

    <!-- The preview: a card of its own beside the card of the list (it slides in from the
         right); in a tab of a record or on a narrow screen, over the page -->
    <Teleport v-if="fill" defer to="#sig-side-panel">
      <Transition name="sig-slide">
        <aside v-if="previewOpen" class="sig-side-panel"><slot name="preview" /></aside>
      </Transition>
    </Teleport>

    <q-dialog
      v-else
      :model-value="!!previewOpen"
      position="right"
      full-height
      :maximized="$q.screen.lt.sm"
      no-route-dismiss
      @update:model-value="(open) => !open && emit('close-preview')"
    >
      <div class="sig-preview-dialog"><slot name="preview" /></div>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar'
import { computed } from 'vue'

import { useUiLabels } from './labels'

// The frame of a list page: title and count, the main action, the saved views (tabs),
// the toolbar (search and filter chips; the column settings at its end) and the table.
// No title inside a tab of a record (the record names it). A list page (with a title)
// from 1024px fills the height of the screen: its table scrolls inside, with the header
// and the pagination in view. `previewOpen` + slot `preview`: the preview of a row, a
// card beside the card of the list there, over the page anywhere else.
const props = defineProps<{
  title?: string | undefined
  count?: number | undefined
  previewOpen?: boolean | undefined
}>()
const emit = defineEmits<{ 'close-preview': [] }>()

const $q = useQuasar()
const labels = useUiLabels()
const fill = computed(() => !!props.title && $q.screen.width >= 1024)
</script>
