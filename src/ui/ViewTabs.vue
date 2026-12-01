<template>
  <q-tabs
    :model-value="modelValue"
    dense
    no-caps
    align="left"
    :breakpoint="0"
    inline-label
    active-color="primary"
    indicator-color="primary"
    class="sig-tabs"
    @update:model-value="(key: string) => emit('update:modelValue', key)"
  >
    <q-tab v-for="view in views" :key="view.key" :name="view.key" :label="view.label" />
  </q-tabs>
</template>

<script setup lang="ts">
// The saved views of a list: each one a set of filters (the page applies them to the
// URL, so a link opens the same view). `modelValue`: the view the filters match.
export interface ListView {
  key: string
  label: string
}

defineProps<{ views: ListView[]; modelValue: string | undefined }>()
const emit = defineEmits<{ 'update:modelValue': [key: string] }>()
</script>
