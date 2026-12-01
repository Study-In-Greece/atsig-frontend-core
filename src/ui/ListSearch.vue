<template>
  <q-input
    :model-value="modelValue ?? ''"
    dense
    outlined
    clearable
    :debounce="300"
    :placeholder="placeholder ?? labels.list.search"
    class="sig-search"
    @update:model-value="(value) => emit('update:modelValue', value ? String(value) : undefined)"
  >
    <template #prepend><q-icon name="search" size="20px" /></template>
  </q-input>
</template>

<script setup lang="ts">
import { useUiLabels } from './labels'

// The search box of a list (the term goes to the URL after a short pause)
defineProps<{ modelValue: string | undefined; placeholder?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string | undefined] }>()
const labels = useUiLabels()
</script>
