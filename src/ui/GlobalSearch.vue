<template>
  <div class="sig-global-search">
    <q-input
      v-model="term"
      dense
      outlined
      clearable
      :debounce="300"
      :placeholder="placeholder || labels.placeholder"
      @focus="openIfTerm"
      @click="openIfTerm"
      @keydown.esc="open = false"
    >
      <template #prepend><q-icon name="search" size="20px" /></template>
    </q-input>

    <!-- Opened and closed only by the field (no-parent-event): a click on the field
         would also toggle it, and close the menu its focus has just opened -->
    <q-menu
      v-model="open"
      no-parent-event
      no-focus
      no-refocus
      fit
      anchor="bottom left"
      self="top left"
      :offset="[0, 4]"
      class="sig-global-search__menu"
    >
      <q-list class="sig-menu-list">
        <q-item v-if="loading">
          <q-item-section avatar><q-spinner size="18px" color="primary" /></q-item-section>
          <q-item-section class="text-muted">{{ labels.loading }}</q-item-section>
        </q-item>
        <q-item v-else-if="failed">
          <q-item-section avatar><q-icon name="error_outline" color="negative" /></q-item-section>
          <q-item-section>{{ labels.failed }}</q-item-section>
        </q-item>
        <q-item v-else-if="!hasResults">
          <q-item-section class="text-muted">{{ labels.empty }}</q-item-section>
        </q-item>
        <template v-else>
          <template v-for="group in groups" :key="group.key">
            <template v-if="items(group).length">
              <q-item-label header>{{ group.title }}</q-item-label>
              <q-item
                v-for="(item, index) in items(group)"
                :key="`${group.key}${group.itemKey ? group.itemKey(item) : index}`"
                v-close-popup
                clickable
                :to="group.to(item)"
              >
                <q-item-section avatar><q-icon :name="group.icon" size="18px" /></q-item-section>
                <q-item-section>
                  <q-item-label>{{ group.label(item) }}</q-item-label>
                  <q-item-label v-if="group.caption?.(item)" caption>
                    {{ group.caption(item) }}
                  </q-item-label>
                </q-item-section>
              </q-item>
            </template>
          </template>
        </template>
      </q-list>
    </q-menu>
  </div>
</template>

<script setup lang="ts">
import { useGlobalSearch } from '@atsig/frontend-core/vue'

import { useUiLabelGroup } from './labels'
import type { SearchGroup } from './searchGroup'

// The search of the bar (slot `search` of AppShell): one field, and the results of each
// group of the app in a menu under it. See `useGlobalSearch` for how it searches.
const props = defineProps<{
  groups: SearchGroup[]
  /** Instead of the text of the labels (what this app searches) */
  placeholder?: string
}>()

const labels = useUiLabelGroup('search')
const { term, open, loading, failed, results, hasResults, openIfTerm } = useGlobalSearch(
  () => props.groups
)

const items = (group: SearchGroup) => results.value[group.key] ?? []
</script>
