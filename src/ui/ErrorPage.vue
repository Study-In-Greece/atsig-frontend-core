<template>
  <div class="fullscreen bg-primary text-white text-center q-pa-md flex flex-center">
    <div>
      <div class="sig-error-status">{{ page.status }}</div>

      <div class="text-h4 sig-error-message">{{ labels[page.kind] }}</div>

      <q-btn
        class="q-mt-xl"
        color="white"
        text-color="primary"
        unelevated
        no-caps
        to="/"
        :label="labels.home"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { resolveErrorPage } from '@atsig/frontend-core/router'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { useUiLabelGroup } from './labels'

// The page of a route that does not exist, of a page that could not load its data
// (`useErrorPage`) or of a role the user does not have (`?reason=forbidden`).
const labels = useUiLabelGroup('errorPage')
const route = useRoute()
const page = computed(() => resolveErrorPage(route.query))
</script>
