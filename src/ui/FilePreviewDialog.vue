<template>
  <q-dialog v-model="model">
    <q-card class="column fit sig-file-preview">
      <q-toolbar>
        <q-toolbar-title>{{ title || labels.title }}</q-toolbar-title>
        <q-btn v-close-popup dense flat round icon="close" :aria-label="labels.close" />
      </q-toolbar>

      <q-card-section class="q-pa-none col">
        <iframe v-if="iframeUrl" :src="iframeUrl" class="sig-file-preview__frame" />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { useUiLabelGroup } from './labels'

// A file in a dialog (an iframe): `iframeUrl` and `v-model` come from `useFilePreview`
// of `@atsig/frontend-core/quasar`.
const model = defineModel<boolean>({ default: false })
defineProps<{
  title?: string
  iframeUrl: string | null
}>()

const labels = useUiLabelGroup('filePreview')
</script>
