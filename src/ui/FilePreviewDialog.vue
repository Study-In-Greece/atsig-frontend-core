<template>
  <q-dialog v-model="model">
    <q-card
      class="column sig-file-preview"
      :class="isImage ? 'sig-file-preview--image' : 'sig-file-preview--document'"
    >
      <q-toolbar>
        <q-toolbar-title>{{ title || labels.title }}</q-toolbar-title>
        <q-btn v-close-popup dense flat round icon="close" :aria-label="labels.close" />
      </q-toolbar>

      <q-card-section class="q-pa-none col">
        <img
          v-if="iframeUrl && isImage"
          :src="iframeUrl"
          :alt="title || labels.title"
          class="sig-file-preview__image"
        />
        <iframe v-else-if="iframeUrl" :src="iframeUrl" class="sig-file-preview__frame" />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { useUiLabelGroup } from './labels'
import { isImageUrl } from './previewKind'

// A file in a dialog: `iframeUrl` and `v-model` come from `useFilePreview` of
// `@atsig/frontend-core/quasar`. A document (a PDF) fills the dialog, which is almost the
// whole screen; an image keeps its proportions, as large as it is, up to the screen.
const model = defineModel<boolean>({ default: false })
const props = defineProps<{
  title?: string
  iframeUrl: string | null
}>()

const labels = useUiLabelGroup('filePreview')
const isImage = computed(() => isImageUrl(props.iframeUrl))
</script>
