<template>
  <q-btn
    outline
    no-caps
    dense
    class="sig-filter-chip"
    :class="{ 'sig-filter-chip--active': active }"
    :color="active ? 'secondary' : 'grey-7'"
  >
    <span>
      {{ label }}<template v-if="active">: {{ activeLabel }}</template>
    </span>
    <q-icon
      v-if="active"
      name="close"
      size="16px"
      class="q-ml-xs"
      :aria-label="labels.list.clear"
      @click.stop="emit('update:modelValue', undefined)"
    />
    <q-icon v-else name="arrow_drop_down" size="20px" />
    <q-menu anchor="bottom left" self="top left" :offset="[0, 4]" @hide="term = ''">
      <div v-if="searchable" class="sig-menu-search">
        <q-input
          v-model="term"
          dense
          outlined
          autofocus
          clearable
          :placeholder="labels.list.search"
        >
          <template #prepend><q-icon name="search" size="18px" /></template>
        </q-input>
      </div>
      <q-list class="sig-menu-list" :class="{ 'sig-menu-list--scroll': searchable }">
        <q-item v-if="searchable && !shown.length">
          <q-item-section class="text-muted">{{ labels.list.empty }}</q-item-section>
        </q-item>
        <q-item
          v-for="option in shown"
          :key="String(option.value)"
          clickable
          v-close-popup
          :active="option.value === modelValue"
          active-class="text-primary text-weight-bold"
          @click="emit('update:modelValue', option.value)"
        >
          <q-item-section>{{ option.label }}</q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
</template>

<script setup lang="ts" generic="T extends string | number | boolean">
import { computed, ref } from 'vue'

import { useUiLabels } from './labels'

// A filter of a list as a chip: "Label ▾" opens the options, a chosen value shows on
// the chip with an × that clears it (undefined: the filter leaves the URL).
// `searchable`: a search box over the options (a long list, e.g. countries).
const props = defineProps<{
  label: string
  options: { label: string; value: T }[]
  modelValue: T | undefined
  searchable?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [value: T | undefined] }>()
const labels = useUiLabels()

const active = computed(() => props.modelValue !== undefined)

const term = ref<string | null>('')
const shown = computed(() => {
  const needle = (term.value ?? '').trim().toLowerCase()
  return needle
    ? props.options.filter((option) => option.label.toLowerCase().includes(needle))
    : props.options
})
const activeLabel = computed(
  () => props.options.find((option) => option.value === props.modelValue)?.label ?? ''
)
</script>
